const fs = require('fs');
const path = require('path');

// Load synonyms once at startup
const synonymsPath = path.join(__dirname, '../../config/semanticSynonyms.json');
let synonymMap = {};
try {
  const raw = fs.readFileSync(synonymsPath, 'utf-8');
  synonymMap = JSON.parse(raw);
} catch (err) {
  console.error('Failed to load semanticSynonyms.json', err);
}

// Simple intent classifier – maps keywords to intents
const intentMap = {
  cheap: 'budget',
  affordable: 'budget',
  budget: 'budget',
  low: 'budget',
  luxury: 'luxury',
  premium: 'luxury',
  executive: 'luxury',
  family: 'family',
  "offroad": 'offroad',
  adventure: 'offroad',
  eco: 'eco',
  electric: 'eco',
  ev: 'eco',
  "long": 'long-trip',
  trip: 'long-trip',
  city: 'city',
  sports: 'sports'
};

function normalize(query) {
  return query.trim().toLowerCase();
}

function tokenize(query) {
  return normalize(query).split(/\s+/).filter(Boolean);
}

function classifyIntent(query) {
  const tokens = tokenize(query);
  for (const token of tokens) {
    if (intentMap[token]) return intentMap[token];
  }
  return 'generic';
}

function expandSynonyms(tokens, maxPerTerm = 5) {
  const expanded = new Set();
  tokens.forEach(t => {
    expanded.add(t);
    if (synonymMap[t]) {
      const syns = synonymMap[t].slice(0, maxPerTerm);
      syns.forEach(s => expanded.add(s));
    }
  });
  return Array.from(expanded);
}

/**
 * Process a raw search query.
 * @param {string} query
 * @returns {{ intent: string, expandedTerms: string[], semanticScoreMap: Object }}
 */
function processQuery(query) {
  const tokens = tokenize(query);
  const intent = classifyIntent(query);
  const expandedTerms = expandSynonyms(tokens);
  // Simple semantic score map – each term gets weight 1 (will be normalized later)
  const semanticScoreMap = {};
  expandedTerms.forEach(t => (semanticScoreMap[t] = 1));
  return { intent, expandedTerms, semanticScoreMap };
}

module.exports = {
  processQuery,
  classifyIntent,
  expandSynonyms,
  normalize,
  tokenize
};
