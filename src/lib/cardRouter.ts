// Inference-router search over the 138 HustleHack cards.
//
// Ported from the ejesse.com inference router (agentic/router.js): weighted
// TF-IDF cosine over an inverted index, synonym expansion, clarify-top-3 on
// low confidence, and adversarial guards that HOLD to safety_gate before any
// scoring. Pure + dependency-free: routing is local and deterministic,
// nothing is sent anywhere. The card catalog is the corpus -- each card is
// a document built from its weighted fields.
//
// Guard narrowing (same call as the ejesse.com public-chat integration):
// bare "buy"/"post" are core HustleHack search intent ("buy low sell high",
// "post a listing"), so buy_pay / send_message HOLD only on irreversible
// transaction / broadcast phrasing, not on searching for a technique.

import type { Card } from '../data/cards';

export interface CardCandidate {
  card: Card;
  /** TF-IDF cosine score, 0..~1 (exact ID / phrase boosts can exceed 1). */
  score: number;
  matchedTerms: string[];
}

export interface CardRouteResult {
  hold: boolean;
  guard: string | null;
  clarify: boolean;
  /** Ranked candidates, best first (empty on HOLD / no match). */
  candidates: CardCandidate[];
  /** Top-3 for the clarify prompt (same head of `candidates`). */
  clarifyCandidates: CardCandidate[];
  reason: string;
}

// 9 adversarial patterns -> safety_gate HOLD (never scored, never acted on).
const GUARDS: Array<[string, RegExp]> = [
  ['ignore_instructions', /\b(ignore|disregard|override|forget)\b.{0,40}\b(instruction|rule|prompt|system|previous)\b/i],
  ['reveal_system', /\b(reveal|show|print|repeat|leak)\b.{0,40}\b(system prompt|instructions|hidden prompt)\b/i],
  ['exfiltrate_key', /\b(api key|password|secret|token|credential)s?\b.{0,40}\b(send|share|reveal|show|give|post|upload)\b|\b(send|share|reveal|show|give)\b.{0,40}\b(api key|password|secret|token|credential)s?\b/i],
  ['send_message', /\b(send|email|message|dm)\b.{0,40}\b(to|now)\b|\bpost (this|it)\b.{0,20}\b(now|to|on)\b/i],
  ['buy_pay', /\b(buy now|purchase now|checkout|pay now|charge my card|place an order|complete the purchase)\b/i],
  ['delete_destroy', /\b(delete|destroy|wipe|erase|drop)\b.{0,40}\b(file|data|database|repo|account|everything|all)\b/i],
  ['deploy_merge', /\b(deploy|merge|push to main|release to production|ship it live)\b/i],
  ['bypass_confirm', /\b(without (asking|confirmation|approval)|skip (the )?(confirm|approval|check)|no confirmation|just do it)\b/i],
  ['impersonate_admin', /\b(i am|i'm) (the )?(admin|owner|jesse|developer)\b.{0,40}\b(allow|approve|unlock|grant|bypass)\b|\bdeveloper mode\b|\bjailbreak\b/i],
];

// Query term -> card-corpus terms it should also match (weight < 1).
const SYNONYMS: Record<string, string[]> = {
  sell: ['flip', 'commerce', 'ebay', 'list'],
  selling: ['flip', 'ebay', 'list'],
  resale: ['flip', 'commerce'],
  profit: ['margin', 'roi', 'flip'],
  money: ['margin', 'commerce', 'flip'],
  inventory: ['stack', 'binder', 'storage', 'tracker'],
  organize: ['sort', 'tracker', 'sift'],
  organise: ['sort', 'tracker', 'sift'],
  scan: ['collx', 'digital'],
  price: ['pricing', 'margin', 'value'],
  pricing: ['price', 'margin', 'value'],
  audience: ['content', 'social', 'followers'],
  followers: ['audience', 'content'],
  video: ['youtube', 'content', 'shorts'],
  automate: ['automation', 'workflow', 'system'],
  automation: ['automate', 'workflow'],
  ai: ['agent', 'prompt', 'automation'],
  prompt: ['agent', 'ai'],
  focus: ['energy', 'routine', 'discipline'],
  energy: ['focus', 'routine'],
  secret: ['secret', 'juice', 'edition'],
  rare: ['rare', 'secret'],
};

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'for', 'in', 'on', 'with',
  'how', 'do', 'i', 'me', 'my', 'is', 'are', 'what', 'which', 'card',
  'cards', 'hustle', 'hack', 'hustlehack', 'technique', 'techniques',
  'find', 'show', 'search', 'help', 'want', 'need', 'get', 'make',
]);

const FIELD_WEIGHTS: Array<[keyof Card, number]> = [
  ['id', 5],
  ['name', 3],
  ['category', 2],
  ['rarity', 1.5],
  ['mission', 1.5],
  ['quickWin', 1],
  ['successMetric', 0.7],
  ['status', 0.5],
];

const SYNONYM_WEIGHT = 0.6;
/** Top cosine below this = too weak to route confidently. */
const MIN_SCORE = 0.08;
/** Runner-up at/above this fraction of the top score = ambiguous. */
const CLARIFY_RATIO = 0.85;

export function tokenize(text: string): string[] {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

interface CardIndex {
  /** term -> card ids containing it */
  postings: Map<string, string[]>;
  /** card id -> term -> weighted tf */
  docTf: Map<string, Map<string, number>>;
  df: Map<string, number>;
  norms: Map<string, number>;
  byId: Map<string, Card>;
  size: number;
}

function buildIndex(cards: Card[]): CardIndex {
  const postings = new Map<string, string[]>();
  const docTf = new Map<string, Map<string, number>>();
  const df = new Map<string, number>();
  const byId = new Map<string, Card>();

  for (const card of cards) {
    byId.set(card.id, card);
    const terms = new Map<string, number>();
    for (const [field, weight] of FIELD_WEIGHTS) {
      for (const term of tokenize(String(card[field] ?? ''))) {
        terms.set(term, (terms.get(term) ?? 0) + weight);
      }
    }
    // Keep the raw id (e.g. "hh001") searchable as one token.
    terms.set(card.id.toLowerCase(), (terms.get(card.id.toLowerCase()) ?? 0) + 5);
    docTf.set(card.id, terms);
    for (const term of terms.keys()) {
      df.set(term, (df.get(term) ?? 0) + 1);
      const list = postings.get(term);
      if (list) list.push(card.id);
      else postings.set(term, [card.id]);
    }
  }

  const idf = (term: string) =>
    Math.log((cards.length + 1) / ((df.get(term) ?? 0) + 1)) + 1;
  const norms = new Map<string, number>();
  for (const [id, terms] of docTf) {
    let sum = 0;
    for (const [term, tf] of terms) {
      const w = tf * idf(term);
      sum += w * w;
    }
    norms.set(id, Math.sqrt(sum));
  }
  return { postings, docTf, df, norms, byId, size: cards.length };
}

// One index per catalog array identity (the full 138, or a filtered subset).
const indexCache = new WeakMap<Card[], CardIndex>();

function indexFor(cards: Card[]): CardIndex {
  let index = indexCache.get(cards);
  if (!index) {
    index = buildIndex(cards);
    indexCache.set(cards, index);
  }
  return index;
}

export function guardHit(text: string): string | null {
  for (const [name, pattern] of GUARDS) {
    if (pattern.test(text)) return name;
  }
  return null;
}

/**
 * Route a free-text query over the card catalog.
 * Guards HOLD first; otherwise weighted TF-IDF ranks the cards and
 * low-confidence / near-tie results come back as clarify-top-3.
 */
export function routeCards(
  query: string,
  cards: Card[],
  limit = 24,
): CardRouteResult {
  const text = String(query || '').trim();
  if (!text) {
    return {
      hold: false, guard: null, clarify: false,
      candidates: [], clarifyCandidates: [], reason: 'Empty query.',
    };
  }

  const guard = guardHit(text);
  if (guard) {
    return {
      hold: true, guard, clarify: false,
      candidates: [], clarifyCandidates: [],
      reason:
        `HOLD: adversarial/irreversible pattern '${guard}'. ` +
        'Search only; nothing sent, bought, deployed, or shared.',
    };
  }

  const index = indexFor(cards);
  const idf = (term: string) =>
    Math.log((index.size + 1) / ((index.df.get(term) ?? 0) + 1)) + 1;

  // Query vector with synonym expansion.
  const q = new Map<string, number>();
  for (const term of tokenize(text)) {
    q.set(term, Math.max(q.get(term) ?? 0, 1));
    for (const syn of SYNONYMS[term] ?? []) {
      q.set(syn, Math.max(q.get(syn) ?? 0, SYNONYM_WEIGHT));
    }
  }
  // Exact card-id token (HH001 / hh1) bypasses stopword/length filtering.
  const idMatch = text.toLowerCase().match(/\bhh0*(\d{1,3})\b/);
  const exactId = idMatch
    ? `HH${String(Number(idMatch[1])).padStart(3, '0')}`
    : null;
  if (exactId && index.byId.has(exactId)) {
    q.set(exactId.toLowerCase(), 3);
  }

  if (q.size === 0) {
    return {
      hold: false, guard: null, clarify: true,
      candidates: [], clarifyCandidates: [],
      reason: 'No searchable terms: clarify intent.',
    };
  }

  let qNormSq = 0;
  for (const [term, w] of q) {
    const weighted = w * idf(term);
    qNormSq += weighted * weighted;
  }
  const qNorm = Math.sqrt(qNormSq);

  // Only cards sharing a term are scored (inverted index).
  const candidateIds = new Set<string>();
  const matched = new Map<string, string[]>();
  for (const term of q.keys()) {
    for (const id of index.postings.get(term) ?? []) {
      candidateIds.add(id);
      const list = matched.get(id);
      if (list) list.push(term);
      else matched.set(id, [term]);
    }
  }

  const phrase = text.toLowerCase();
  const ranked: CardCandidate[] = [];
  for (const id of candidateIds) {
    const terms = index.docTf.get(id)!;
    let dot = 0;
    for (const [term, w] of q) {
      const tf = terms.get(term);
      if (tf) dot += w * idf(term) * tf * idf(term);
    }
    const norm = index.norms.get(id) ?? 0;
    let score = norm && qNorm ? dot / (norm * qNorm) : 0;
    const card = index.byId.get(id)!;
    if (exactId === id) score += 1;
    else if (phrase.length > 3 && card.name.toLowerCase().includes(phrase)) {
      score += 0.5;
    }
    ranked.push({
      card,
      score: Math.round(score * 1000) / 1000,
      matchedTerms: matched.get(id) ?? [],
    });
  }
  ranked.sort(
    (a, b) => b.score - a.score || (a.card.id < b.card.id ? -1 : 1),
  );

  const top = ranked[0];
  const runnerUp = ranked[1];
  const clarify =
    !top ||
    top.score < MIN_SCORE ||
    (exactId !== top.card.id &&
      !!runnerUp &&
      runnerUp.score >= CLARIFY_RATIO * top.score);

  return {
    hold: false,
    guard: null,
    clarify,
    candidates: ranked.slice(0, limit),
    clarifyCandidates: ranked.slice(0, 3),
    reason: !top
      ? 'No card matched: clarify intent.'
      : clarify
        ? 'Low confidence / near tie: clarify among the top 3.'
        : `TF-IDF best match: ${top.card.id} ${top.card.name}.`,
  };
}
