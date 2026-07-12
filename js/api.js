// BYOK clients. All calls go browser -> the provider the USER chose, using the
// user's own key from localStorage. No backend, no proxy. Open the Network tab:
// paper text only ever leaves for the endpoint you picked.

const LS_KEY = 'r2k_provider_config_v1';

export function saveConfig(cfg) {
  localStorage.setItem(LS_KEY, JSON.stringify(cfg));
}
export function loadConfig() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; }
  catch { return {}; }
}
export function clearConfig() {
  localStorage.removeItem(LS_KEY);
}

// --- Anthropic (browser-direct) ---
async function callAnthropic({ apiKey, model, prompt }) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: model || 'claude-sonnet-5',
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await safeErr(res)}`);
  const data = await res.json();
  return (data.content || []).map((b) => b.text || '').join('');
}

// --- OpenAI (browser-direct) ---
async function callOpenAI({ apiKey, model, prompt }) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.9,
    }),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${await safeErr(res)}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

async function safeErr(res) {
  try {
    const j = await res.json();
    return j.error?.message || JSON.stringify(j).slice(0, 200);
  } catch { return res.statusText; }
}

export async function runReview({ provider, apiKey, model, prompt }) {
  if (!apiKey) throw new Error('No API key set. Add your key in Settings.');
  if (provider === 'openai') return callOpenAI({ apiKey, model, prompt });
  return callAnthropic({ apiKey, model, prompt });
}

// --- arXiv fetch (public library only; keeps the "I'm not uploading my secret paper" promise) ---
// arXiv's own export API sends no CORS headers, so it can't be called from a browser at all.
// Two CORS-enabled public sources are tried in order, so a pure static page can still pull any
// public paper with no backend:
//   1. Semantic Scholar — best abstracts, accepts "arXiv:<id>" directly, but a shared anonymous
//      rate limit means it intermittently 429s (which a browser surfaces as "Failed to fetch").
//   2. OpenAlex — very generous limits; indexes newer arXiv papers under DOI 10.48550/arXiv.<id>
//      and stores abstracts as an inverted index we reconstruct client-side.
// If both miss, we tell the user to paste the abstract (which needs no network at all).
const NO_ABS = '(No abstract on record — paste one below for a better roast.)';

export function normalizeArxivId(idOrUrl) {
  return String(idOrUrl).trim()
    .replace(/^https?:\/\/arxiv\.org\/(abs|pdf)\//i, '')
    .replace(/\.pdf$/i, '')
    .replace(/v\d+$/i, '');
}

// Cache fetched text per ID: the two lookup sources return DIFFERENT abstract
// text, which would make the deterministic engine give different roasts for the
// same paper across cooks. First successful fetch wins, forever (per browser).
const ARXIV_CACHE_KEY = 'r2k_arxiv_cache_v1';
function cacheGet(id) {
  try { return (JSON.parse(localStorage.getItem(ARXIV_CACHE_KEY)) || {})[id] || null; }
  catch { return null; }
}
function cachePut(id, entry) {
  try {
    const c = JSON.parse(localStorage.getItem(ARXIV_CACHE_KEY)) || {};
    c[id] = entry;
    const keys = Object.keys(c);
    if (keys.length > 50) delete c[keys[0]];
    localStorage.setItem(ARXIV_CACHE_KEY, JSON.stringify(c));
  } catch { /* storage full/blocked: fetch still works, just uncached */ }
}

function reconstructAbstract(inverted) {
  if (!inverted) return '';
  const words = [];
  for (const [word, positions] of Object.entries(inverted)) {
    for (const p of positions) words[p] = word;
  }
  return words.filter((w) => w != null).join(' ').replace(/\s+/g, ' ').trim();
}

async function fromSemanticScholar(id) {
  const url = `https://api.semanticscholar.org/graph/v1/paper/arXiv:${encodeURIComponent(id)}?fields=title,abstract`;
  const res = await fetch(url); // may throw on rate-limited 429 (no CORS headers on error)
  if (!res.ok) return null;
  const j = await res.json();
  if (!j.title) return null;
  return { title: j.title.trim(), abstract: (j.abstract || '').trim() || NO_ABS };
}

async function fromOpenAlex(id) {
  const url = `https://api.openalex.org/works/doi:10.48550/arXiv.${encodeURIComponent(id)}?mailto=reviewer2kitchen@example.com`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const j = await res.json();
  if (!j.title) return null;
  return { title: j.title.trim(), abstract: reconstructAbstract(j.abstract_inverted_index) || NO_ABS };
}

export async function fetchArxiv(idOrUrl) {
  const id = normalizeArxivId(idOrUrl);
  if (!id) throw new Error('Empty arXiv ID.');
  const cached = cacheGet(id);
  if (cached) return cached;
  for (const source of [fromSemanticScholar, fromOpenAlex]) {
    try {
      const hit = await source(id);
      if (hit) { cachePut(id, hit); return hit; }
    } catch (_) { /* try the next source */ }
  }
  throw new Error(
    "Couldn't auto-load that paper — the free lookup services are rate-limited or don't index it yet. " +
    "Paste the title + abstract below instead (that always works, no network needed)."
  );
}
