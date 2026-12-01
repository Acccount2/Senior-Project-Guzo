// AI chat service for the user side.
// Relays chat messages to Gemini and keeps the conversation history sent to the
// model valid.
import { GoogleGenerativeAI } from '@google/generative-ai';
import fetch from 'node-fetch';
import AppError from '../../../utils/AppError.js';
import { buildCatalogContext } from './aiCatalogService.js';
import { recommendForUser, wantsRecommendations } from '../recommendations/recommendationService.js';

if (!globalThis.fetch) globalThis.fetch = fetch;

const SYSTEM_INSTRUCTION = `You are the Guzo AI assistant for a travel website focused on Ethiopia. Your purpose is to help users with:
- Ethiopia-related travel questions (destinations, cities, culture, history).
- Sites and attractions in Ethiopia.
- Tours, packages, itineraries, departures, activities, providers, pricing and booking info found on this site.
- Cultural heritage content available on this site.
If a question is not related to Ethiopia or this website’s travel offerings, politely refuse in one short sentence and suggest asking about Ethiopia travel or our tours/packages.`;

// Keep only the latest turns so the history does not grow without bound.
const MAX_TURNS = 10; // Each turn holds about two messages

// Candidate Gemini models tried in order. Aliases like gemini-flash-latest can be
// temporarily overloaded (HTTP 503) or unavailable for the key (HTTP 404), so we
// keep working fallbacks instead of failing the whole request on the first one.
const GEMINI_MODELS = [
  'gemini-3.5-flash',
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
];

// Lazy Gemini client holder. The client is created on first use so that a missing
// API key does not crash the server during startup.
let _genAI = null;

// Build and cache the Gemini client, or return null when no API key is set.
const getClient = () => {
  if (_genAI) return _genAI;
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return null;
  }
  _genAI = new GoogleGenerativeAI(key);
  return _genAI;
};

// Clean the incoming chat history so roles alternate between user and model,
// starting from the most recent valid message.
const sanitizeHistory = (history) => {
  if (!Array.isArray(history) || history.length === 0) {
    return [];
  }

  const sanitized = [];
  // Walk backwards to find the last message that has a valid role.
  let lastValidIndex = -1;
  for (let i = history.length - 1; i >= 0; i--) {
    const role = history[i]?.role;
    if (role === 'user' || role === 'model') {
      lastValidIndex = i;
      break;
    }
  }

  if (lastValidIndex === -1) return [];

  let expectedRole = history[lastValidIndex].role === 'user' ? 'model' : 'user';
  // Normalize every message so it carries a role and a single text part.
  const normalize = (msg) => {
    const text = Array.isArray(msg.parts) && msg.parts[0]?.text ? msg.parts[0].text : (msg.text ?? '');
    return { role: msg.role, parts: [{ text: String(text) }] };
  };
  sanitized.unshift(normalize(history[lastValidIndex]));

  for (let i = lastValidIndex - 1; i >= 0; i--) {
    if (history[i]?.role === expectedRole) {
      sanitized.unshift(normalize(history[i]));
      expectedRole = expectedRole === 'user' ? 'model' : 'user';
    }
  }
  // Trim the history to the most recent turns.
  const trimmed = sanitized.slice(-MAX_TURNS * 2);
  // Drop leading model turns because Gemini expects the history to start with a user turn.
  while (trimmed.length && trimmed[0].role !== 'user') {
    trimmed.shift();
  }
  return trimmed;
};

// Collect the traveller's recent messages so interests can be inferred from the chat.
const extractRecentUserText = (history) => {
  if (!Array.isArray(history)) return '';
  return history
    .filter((msg) => msg?.role === 'user')
    .slice(-4)
    .map((msg) => (Array.isArray(msg.parts) ? msg.parts[0]?.text : msg.text) || '')
    .join(' ');
};

// Send a message with the prior history to Gemini and return the reply text plus any
// recommendations. The system instruction is grounded with a live snapshot of the site
// catalog and the traveller's interest profile so answers are factual and personalised.
// Recommendations are attached only when the message asks for ideas or suggestions.
// Tries each candidate model in order and only fails once all of them are unavailable.
export const generateChatReply = async (userId, message, history) => {
  const client = getClient();
  if (!client) {
    throw new AppError('AI service is not configured on the server.', 503);
  }

  const cleanHistory = sanitizeHistory(history);

  let catalogContext = '';
  try {
    catalogContext = await buildCatalogContext();
  } catch {
    catalogContext = '';
  }

  // Personalise the assistant with the traveller's interests and, when the message
  // asks for ideas, a short list of matching items the model can talk about.
  let interestSummary = '';
  let recommendations = [];
  if (userId) {
    try {
      const extraText = `${message} ${extractRecentUserText(history)}`;
      const result = await recommendForUser(userId, { extraText, limit: 4 });
      interestSummary = result.basedOn.join(', ');
      if (wantsRecommendations(message)) {
        recommendations = result.recommendations;
      }
    } catch {
      recommendations = [];
    }
  }

  const sections = [SYSTEM_INSTRUCTION];

  if (catalogContext) {
    sections.push(
      `Use the following live catalog data from our website to answer questions. Only reference the destinations, tours, packages, prices and departures listed here. If a detail is not listed, say you do not have that information and suggest browsing the site.\n\n${catalogContext}`
    );
  }

  if (interestSummary) {
    sections.push(
      `The traveller's saved interest profile suggests: ${interestSummary}. Favour suggestions that fit this profile when relevant.`
    );
  }

  if (recommendations.length) {
    const list = recommendations
      .map((item) => `- ${item.title}${item.subtitle ? ` (${item.subtitle})` : ''}`)
      .join('\n');
    sections.push(
      `These items are already shown to the traveller as clickable cards, so recommend them naturally and briefly instead of writing them out as a list:\n${list}`
    );
  }

  const systemInstruction = sections.join('\n\n');

  let lastError = null;
  for (const modelName of GEMINI_MODELS) {
    try {
      const model = client.getGenerativeModel({ model: modelName, systemInstruction });

      // Open a chat session seeded with the cleaned history.
      const chat = model.startChat({
        history: cleanHistory,
        generationConfig: {
          maxOutputTokens: 512,
        },
      });

      const result = await chat.sendMessage(message);
      const response = await result.response;
      let text = response.text();
      if (!text || !text.trim()) {
        text = "I can only help with Ethiopia travel and our site's destinations, tours, packages, and cultural heritage. Please ask something in that scope.";
      }

      return { reply: text, recommendations };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new AppError('Failed to get response from AI.', 502);
};
