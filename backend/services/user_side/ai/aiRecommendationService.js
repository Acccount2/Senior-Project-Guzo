// AI recommendation service for the user side.
// It matches a traveller's stated interests against the live catalog and asks
// Gemini to pick the best matching destinations, tours and packages. The model
// may only choose ids that exist in the catalog, so the results always map back
// to real site documents. When every model is unavailable a deterministic
// keyword fallback keeps the feature working.

import { GoogleGenerativeAI } from '@google/generative-ai';
import fetch from 'node-fetch';
import { buildRecommendationCatalog } from './aiCatalogService.js';

if (!globalThis.fetch) globalThis.fetch = fetch;

const SYSTEM_INSTRUCTION = `You are the Guzo travel recommendation assistant for a website about travel in Ethiopia. You will receive a list of destinations, tours and packages that currently exist on the site, each prefixed with its id. Based on the traveller's interests, select the best matches.`;

// Candidate Gemini models tried in order. Aliases like gemini-flash-latest can be
// temporarily overloaded (HTTP 503) or unavailable for the key (HTTP 404), so we
// keep working fallbacks instead of failing the whole request on the first one.
const GEMINI_MODELS = [
  'gemini-3.5-flash',
  'gemini-flash-lite-latest',
  'gemini-3-flash-preview',
];

// Maximum number of picks returned per category.
const MAX_PICKS_PER_CATEGORY = 3;

// Words ignored when matching interests against the catalog in the fallback.
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'i',
  'want', 'like', 'love', 'would', 'me', 'my', 'we', 'am', 'is', 'are', 'some',
  'looking', 'interested', 'into', 'about', 'see', 'visit', 'go', 'trip', 'trips',
]);

// Lazy Gemini client holder so a missing API key does not crash the server.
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

// Turn free text and selected themes into a de-duplicated list of lowercase tokens.
const tokenize = (interests, tags) => {
  const raw = `${interests || ''} ${(tags || []).join(' ')}`
    .toLowerCase()
    .split(/[^a-z0-9]+/);
  const tokens = new Set();
  for (const token of raw) {
    if (token.length >= 3 && !STOP_WORDS.has(token)) {
      tokens.add(token);
    }
  }
  return Array.from(tokens);
};

// Compose a single lowercase string from the given fields so it can be scored.
const toHaystack = (values) =>
  values
    .flat()
    .filter(Boolean)
    .map((value) => String(value).toLowerCase())
    .join(' ');

// Build the compact catalog listing injected into the prompt. Each line starts
// with the document id so the model can only answer with ids that exist.
const buildPromptCatalog = ({ destinations, tours, packages }) => {
  const lines = [];

  if (destinations.length) {
    lines.push('DESTINATIONS (format: id | name | region | tags | summary):');
    for (const d of destinations) {
      const tags = Array.isArray(d.tags) ? d.tags.join(', ') : '';
      lines.push(`- ${d._id} | ${d.name} | ${d.region || ''} | ${tags} | ${d.shortDescription || ''}`);
    }
    lines.push('');
  }

  if (tours.length) {
    lines.push('TOURS (format: id | title | destination | description):');
    for (const t of tours) {
      const destination = t.destination?.name || '';
      const description = (t.description || '').slice(0, 160);
      lines.push(`- ${t._id} | ${t.title} | ${destination} | ${description}`);
    }
    lines.push('');
  }

  if (packages.length) {
    lines.push('PACKAGES (format: id | name | tour | destination | price | duration | difficulty | highlights):');
    for (const p of packages) {
      const tourTitle = p.tour?.title || '';
      const destination = p.tour?.destination?.name || '';
      const highlights = Array.isArray(p.highlights) ? p.highlights.join(', ') : '';
      lines.push(
        `- ${p._id} | ${p.name} | ${tourTitle} | ${destination} | ${p.price} ETB | ${p.duration || ''} | ${p.difficulty || ''} | ${highlights}`
      );
    }
  }

  return lines.join('\n').trim();
};

// Extract a JSON object from a model response that may be wrapped in prose or
// code fences.
const parseJsonObject = (text) => {
  if (!text) return null;
  const fenced = text.replace(/```(?:json)?/gi, '').trim();
  const start = fenced.indexOf('{');
  const end = fenced.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(fenced.slice(start, end + 1));
  } catch {
    return null;
  }
};

// Score every item by how many interest tokens appear in its searchable text
// and return the top picks. Produces a short human readable reason per pick.
const fallbackPicks = (items, tokens, haystackFor, reasonFor) => {
  const scored = items.map((item) => {
    const haystack = toHaystack(haystackFor(item));
    const matched = tokens.filter((token) => haystack.includes(token));
    return { item, matched, score: matched.length };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_PICKS_PER_CATEGORY)
    .map(({ item, matched }) => ({
      ...item,
      reason: reasonFor(item, matched),
    }));
};

// Deterministic keyword based recommendations used when the AI is unavailable.
const buildFallbackRecommendations = (catalog, tokens) => {
  const destinations = fallbackPicks(
    catalog.destinations,
    tokens,
    (d) => [d.name, d.region, d.shortDescription, d.tags, d.features, d.highlights],
    (_d, matched) => (matched.length ? `Matches your interest in ${matched.slice(0, 3).join(', ')}.` : 'A highlighted destination to start with.')
  );

  const tours = fallbackPicks(
    catalog.tours,
    tokens,
    (t) => [t.title, t.description, t.destination?.name, t.destination?.region],
    (_t, matched) => (matched.length ? `Great for ${matched.slice(0, 3).join(', ')}.` : 'A popular tour to explore.')
  );

  const packages = fallbackPicks(
    catalog.packages,
    tokens,
    (p) => [p.name, p.highlights, p.difficulty, p.tour?.title, p.tour?.destination?.name],
    (_p, matched) => (matched.length ? `Suited to ${matched.slice(0, 3).join(', ')}.` : 'A well-rated package.')
  );

  return { destinations, tours, packages };
};

// Attach the model supplied reason to each catalog document, keeping only ids
// that actually exist and dropping anything else the model may have invented.
const mapPicks = (items, picks, idKey = '_id') => {
  if (!Array.isArray(picks) || items.length === 0) return [];
  const byId = new Map(items.map((item) => [String(item[idKey]), item]));
  const seen = new Set();
  const result = [];

  for (const pick of picks) {
    const id = String(pick?.id ?? pick?._id ?? '').trim();
    if (!id || seen.has(id)) continue;
    const item = byId.get(id);
    if (!item) continue;
    seen.add(id);
    result.push({ ...item, reason: typeof pick.reason === 'string' ? pick.reason.trim() : '' });
    if (result.length >= MAX_PICKS_PER_CATEGORY) break;
  }

  return result;
};

// Ask Gemini to pick the best matching items, then map the choices back to the
// real catalog documents. Falls back to keyword matching when no model works.
export const generateRecommendations = async (interests, tags) => {
  const catalog = await buildRecommendationCatalog();
  const isEmpty =
    !catalog.destinations.length && !catalog.tours.length && !catalog.packages.length;
  if (isEmpty) {
    return { destinations: [], tours: [], packages: [], source: 'empty' };
  }

  const tokens = tokenize(interests, tags);
  const client = getClient();
  if (!client) {
    return { ...buildFallbackRecommendations(catalog, tokens), source: 'fallback' };
  }

  const catalogText = buildPromptCatalog(catalog);
  const userPrompt = `The traveller's interests: "${(interests || '').trim() || 'not specified'}".
Selected themes: ${(tags || []).join(', ') || 'none'}.

Here is the current catalog:
${catalogText}

Choose at most ${MAX_PICKS_PER_CATEGORY} destinations, ${MAX_PICKS_PER_CATEGORY} tours and ${MAX_PICKS_PER_CATEGORY} packages that best match the traveller's interests.
Respond with ONLY a JSON object in this exact shape and no other text:
{"destinations":[{"id":"<id>","reason":"<one short sentence>"}],"tours":[{"id":"<id>","reason":"<one short sentence>"}],"packages":[{"id":"<id>","reason":"<one short sentence>"}]}
Every "id" must be copied exactly from the catalog above. Never invent ids. If nothing matches, return empty arrays.`;

  for (const modelName of GEMINI_MODELS) {
    try {
      const model = client.getGenerativeModel({ model: modelName, systemInstruction: SYSTEM_INSTRUCTION });
      const result = await model.generateContent(userPrompt);
      const response = await result.response;
      const parsed = parseJsonObject(response.text());
      if (!parsed) {
        continue;
      }

      const mapped = {
        destinations: mapPicks(catalog.destinations, parsed.destinations),
        tours: mapPicks(catalog.tours, parsed.tours),
        packages: mapPicks(catalog.packages, parsed.packages),
      };

      const foundNothing =
        !mapped.destinations.length && !mapped.tours.length && !mapped.packages.length;
      if (foundNothing && tokens.length) {
        // The model ran but matched nothing even though interests were given;
        // fall back so the traveller still sees relevant options.
        return { ...buildFallbackRecommendations(catalog, tokens), source: 'fallback' };
      }

      return { ...mapped, source: 'ai' };
    } catch {
      // Try the next candidate model.
    }
  }

  // Every model failed; return deterministic matches rather than an error so the
  // recommendation page stays useful.
  return { ...buildFallbackRecommendations(catalog, tokens), source: 'fallback' };
};
