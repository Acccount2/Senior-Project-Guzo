// Route module for the Guzo AI travel assistant.
// It exposes one authenticated endpoint that relays chat messages to Gemini
// and keeps the conversation history sent to the model valid.

import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { authenticate } from '../../middleware/auth.js';
import { body, validationResult } from 'express-validator';
import fetch from 'node-fetch';

if (!globalThis.fetch) globalThis.fetch = fetch;

const router = express.Router();

const SYSTEM_INSTRUCTION = `You are the Guzo AI assistant for a travel website focused on Ethiopia. Your purpose is to help users with:
- Ethiopia-related travel questions (destinations, cities, culture, history).
- Sites and attractions in Ethiopia.
- Tours, packages, itineraries, departures, activities, providers, pricing and booking info found on this site.
- Cultural heritage content available on this site.
If a question is not related to Ethiopia or this website’s travel offerings, politely refuse in one short sentence and suggest asking about Ethiopia travel or our tours/packages.`;

// Lazy Gemini client holders. The client and model are created on first use so
// that a missing API key does not crash the server during startup.
let _genAI = null;
let _model = null;

// Build and cache the Gemini model, or return null when no API key is set.
const getModel = () => {
  if (_model) return _model;
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.warn('⚠️ Gemini AI SDK not initialized. Missing GEMINI_API_KEY.');
    return null;
  }
  _genAI = new GoogleGenerativeAI(key);
  _model = _genAI.getGenerativeModel({ model: 'gemini-flash-latest', systemInstruction: SYSTEM_INSTRUCTION });
  return _model;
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
  // Keep only the latest turns so the history does not grow without bound.
  const MAX_TURNS = 10; // Each turn holds about two messages
  let trimmed = sanitized.slice(-MAX_TURNS * 2);
  // Drop leading model turns because Gemini expects the history to start with a user turn.
  while (trimmed.length && trimmed[0].role !== 'user') {
    trimmed.shift();
  }
  return trimmed;
};

// Chat endpoint that accepts a user message plus prior history and returns a reply.
router.post(
  '/chat',
  authenticate,
  [
    body('message').notEmpty().withMessage('Message is required.'),
    body('history').isArray().withMessage('History must be an array.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const model = getModel();
    if (!model) {
      return res.status(503).json({
        error: 'AI service is not configured on the server.',
      });
    }

    try {
      const { message, history } = req.body;
      const cleanHistory = sanitizeHistory(history);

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
        const reason = response?.promptFeedback?.blockReason || response?.candidates?.[0]?.finishReason;
        const safety = response?.candidates?.[0]?.safetyRatings;
        console.warn('Gemini returned empty reply', { reason, safety });
        text = "I can only help with Ethiopia travel and our site's destinations, tours, packages, and cultural heritage. Please ask something in that scope.";
      }

      res.json({ reply: text });
    } catch (error) {
      // Capture provider details to help debug failed requests.
      const status = error?.status || error?.response?.status;
      const data = error?.response?.data || error?.message || error;
      console.error('Error with Gemini chat:', { status, data });
      const payload = { error: 'Failed to get response from AI.' };
      if (process.env.NODE_ENV !== 'production') {
        payload.details = { status, data };
      }
      res.status(500).json(payload);
    }
  }
);

export default router;
