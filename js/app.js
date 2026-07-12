import { SPRITES, INK, drawSprite, drawScene, propsForText, startMixing, preloadAssets, sceneImages, frameImages, bgForText, sceneSeed } from './sprites.js?v=24';
import { REVIEWERS, buildPrompt, parseResult } from './prompt.js?v=24';
import { GALLERY } from './gallery.js?v=24';
import { houseRoast, FOOD_ZH } from './kitchen.js?v=24';
import { runReview, fetchArxiv, normalizeArxivId, saveConfig, loadConfig, clearConfig } from './api.js?v=24';
import { t, applyLang, getLang, setLang } from './i18n.js?v=24';

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

const FEATURED = ['homebrew', 'www', 'word2vec'];   // the front-page classics; the rest fold away
const HIST_KEY = 'r2k_history_v1';
const REPO_URL = 'https://github.com/zhonghaozhan/reviewer2-kitchen'; // TODO: update when the repo goes live
// BYOK is a self-host feature only: a public page asking for API keys reads as
// phishing, so the key UI exists solely when you run this on your own machine.
// Append ?public=1 to preview exactly what public visitors will see.
const LOCAL = ['localhost', '127.0.0.1', ''].includes(location.hostname)
  && !new URLSearchParams(location.search).has('public');
let currentDetail = null;                            // whatever the modal is showing

// ---------- shared bits ----------
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function verdictLabel(v) {
  if (getLang() !== 'zh') return v;
  if (/weak/i.test(v)) return t('v_weak');
  if (/accept/i.test(v)) return t('v_accept');
  if (/major/i.test(v)) return t('v_major');
  return t('v_reject');
}
function verdictClass(v) {
  if (/accept/i.test(v)) return 'v-accept';
  if (/major/i.test(v)) return 'v-major';
  return 'v-reject';
}
function topVerdict(data) {
  const vs = (data.reviews || []).map((r) => String(r.verdict || '').toLowerCase());
  if (vs.filter((v) => v.includes('reject')).length >= 2) return 'reject';
  if (vs.some((v) => v.includes('major'))) return 'major revision';
  return vs.find((v) => v.includes('accept')) || vs[0] || 'reject';
}
function paintAllSprites(root, scale) {
  $$('canvas.sprite', root).forEach((c) => drawSprite(c, c.dataset.food, scale, Number(c.dataset.seed) || 0));
  $$('canvas.scene', root).forEach((c) =>
    drawScene(c, c.dataset.food, (c.dataset.props || '').split(',').filter(Boolean), scale,
      Number(c.dataset.seed) || 0, c.dataset.bg || null, c.dataset.frame || null));
}
function frameForVerdict(data) {
  const v = topVerdict(data);
  return /accept/.test(v) ? 'gold' : /major/.test(v) ? 'silver' : 'red';
}

// ---------- full card (result screen) ----------
// Food-critic dimensions (not paper-review ones). Internal data keys stay
// novelty/rigor/richness/digestibility so old history & share links still work.
const DIMS = [
  ['dim_seasoning', 'novelty'],   // how bold the flavors are
  ['dim_doneness', 'rigor'],      // cooked all the way through?
  ['dim_portion', 'richness'],    // how much food is on the plate
  ['dim_aftertaste', 'digestibility'], // does it linger, or does it repeat on you
];
const SEGS = 16;
function meterRow(label, val, row) {
  const v = Math.max(0, Math.min(100, Number(val) || 0));
  const filled = Math.round((v / 100) * SEGS);
  const tone = v > 50 ? 'on-g' : v > 25 ? 'on-y' : 'on-r';
  let segs = '';
  for (let i = 0; i < SEGS; i++) {
    const on = i < filled;
    const delay = on ? ` style="animation-delay:${260 + row * 130 + i * 30}ms"` : '';
    segs += `<span class="seg${on ? ' ' + tone : ''}"${delay}></span>`;
  }
  return `<div class="meter"><span class="meter-label">${label}</span>
    <span class="meter-track">${segs}</span>
    <span class="meter-val" data-v="${v}" data-row="${row}">${v}</span></div>`;
}

function renderCard(data) {
  const sprite = SPRITES[data.food] || SPRITES.mystery_stew;
  const fp = data.flavor_profile || {};
  const reviewsHtml = (data.reviews || []).map((r) => {
    const who = REVIEWERS[r.reviewer] ? t('rev_' + r.reviewer) : r.reviewer;
    return `<div class="review">
      <div class="review-head">
        <span class="review-name">${escapeHtml(who)}</span>
        <span class="verdict ${verdictClass(r.verdict)}">${escapeHtml(verdictLabel(r.verdict || ''))}</span>
      </div>
      <p class="review-text">${escapeHtml(r.text)}</p>
    </div>`;
  }).join('');

  const storyHtml = data.story ? `
    <div class="truestory">
      <div class="truestory-head">${t('truestory')}</div>
      <p>${escapeHtml(data.story)}</p>
      ${data.source_url ? `<a class="source" href="${data.source_url}" target="_blank" rel="noopener">${escapeHtml(data.source_title || 'source')} ↗</a>` : ''}
    </div>` : '';

  const originHtml = data.paper ? `
    <div class="card-origin">
      <div class="paper-name">${escapeHtml(data.paper)}</div>
      <div>${escapeHtml(data.who || '')}</div>
    </div>` : '';

  const upsellHtml = data.engine === 'house' ? `
    <div class="upsell">
      <div class="upsell-head">${t('upsell_head')}</div>
      <p>${t('upsell_body')}</p>
      <div class="upsell-links">
        <a class="btn small" href="${REPO_URL}" target="_blank" rel="noopener">${t('upsell_skill')}</a>
        <a class="btn ghost small" href="${REPO_URL}#run-locally" target="_blank" rel="noopener">${t('upsell_self')}</a>
      </div>
    </div>` : '';

  const sceneProps = (data.props || propsForText(`${data.paper || ''} ${data.dish_name || ''} ${data.tagline || ''}`)).join(',');
  const seed = sceneSeed(`${data.dish_name || ''}|${data.paper || ''}`);
  const bgHint = bgForText(`${data.paper || ''} ${data.tagline || ''}`) || (data.food === 'hotpot' ? 'chinese' : '');
  return `<article class="win card">
    <div class="banner">${escapeHtml(data.dish_name || sprite.name)}</div>
    <div class="body">
      ${originHtml}
      <div class="scene-wrap">
        <div class="pedestal scene-ped"><canvas class="scene" data-food="${data.food}" data-props="${sceneProps}" data-seed="${seed}" data-bg="${bgHint}"></canvas></div>
        <p class="tagline">${escapeHtml(data.tagline || '')}</p>
        <span class="food-kind">${t('served_as')} ${escapeHtml(getLang() === 'zh' ? (FOOD_ZH[data.food] || sprite.name) : sprite.name)}</span>
      </div>
      <div class="flavor">
        ${DIMS.map(([label, key], row) => meterRow(t(label), fp[key], row)).join('')}
      </div>
      <div class="reviews">${reviewsHtml}</div>
      <div class="decision"><span class="fc">${t('final_call')}</span>${escapeHtml(data.meta_decision || '')}</div>
      ${storyHtml}
      ${upsellHtml}
    </div>
  </article>`;
}

// ---------- compact mini cards ----------
function miniCard(data, key) {
  const sprite = SPRITES[data.food] || SPRITES.mystery_stew;
  const v = topVerdict(data);
  const seed = sceneSeed(`${data.dish_name || ''}|${data.paper || ''}`);
  return `<button class="mini-card" data-key="${key}">
    <canvas class="sprite" data-food="${data.food}" data-seed="${seed}"></canvas>
    <span class="mini-name">${escapeHtml(data.dish_name || sprite.name)}</span>
    <span class="mini-paper">${escapeHtml(data.paper || '')}</span>
    <span class="verdict ${verdictClass(v)}">${escapeHtml(verdictLabel(v))}</span>
  </button>`;
}

const galleryById = Object.fromEntries(GALLERY.map((g) => [g.id, g]));
function galleryDetail(id) {
  const g = galleryById[id];
  return g ? { ...g, story: g.rejection_real } : null;
}

function wireMiniCards(root, resolve) {
  $$('.mini-card', root).forEach((btn) => btn.addEventListener('click', () => {
    const data = resolve(btn.dataset.key);
    if (data) openDetail(data);
  }));
  paintAllSprites(root, 2);
}

function renderClassics() {
  $('#featured-grid').innerHTML = FEATURED
    .map((id) => miniCard(galleryDetail(id), id)).join('');
  wireMiniCards($('#featured-grid'), galleryDetail);
  const rest = GALLERY.filter((g) => !FEATURED.includes(g.id));
  $('#more-grid').innerHTML = rest.map((g) => miniCard(galleryDetail(g.id), g.id)).join('');
  wireMiniCards($('#more-grid'), galleryDetail);
  $('#more-classics > summary').textContent = t('more_classics', rest.length);
}

// ---------- history ----------
function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HIST_KEY)) || []; }
  catch { return []; }
}
function pushHistory(data) {
  // one card per paper: re-cooking replaces the old entry instead of stacking clones
  const h = loadHistory().filter((e) => !e.data.key || e.data.key !== data.key);
  h.unshift({ ts: Date.now(), data });
  localStorage.setItem(HIST_KEY, JSON.stringify(h.slice(0, 24)));
}
function renderHistory() {
  const h = loadHistory();
  const section = $('#history-section');
  section.hidden = h.length === 0;
  if (!h.length) return;
  const resolve = (key) => (loadHistory()[Number(key)] || {}).data;
  // latest 3 up front, the rest fold away like the classics
  $('#history-grid').innerHTML = h.slice(0, 3).map((e, i) => miniCard(e.data, String(i))).join('');
  wireMiniCards($('#history-grid'), resolve);
  const rest = h.slice(3);
  const more = $('#more-roasts');
  more.hidden = rest.length === 0;
  if (rest.length) {
    $('#more-roasts > summary').textContent = t('earlier', rest.length);
    $('#history-more-grid').innerHTML = rest.map((e, i) => miniCard(e.data, String(i + 3))).join('');
    wireMiniCards($('#history-more-grid'), resolve);
  }
}
function clearHistory() {
  localStorage.removeItem(HIST_KEY);
  renderHistory();
  flash(t('hist_cleared'));
}

// ---------- result screen (full-page scene change, not a popup) ----------
function showScreen(id) {
  $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  window.scrollTo(0, 0);
}
function openDetail(data) {
  currentDetail = data;
  const holder = $('#card-holder');
  holder.innerHTML = renderCard(data);
  paintAllSprites(holder, 3);
  showScreen('screen-result');
  runCardFX(holder);
}
function closeDetail() {
  showScreen('screen-home');
}

// ---------- juice: count-ups, stamp impacts, particles, shake ----------
function runCardFX(root) {
  // meter numbers count up in sync with the segment fill
  $$('.meter-val', root).forEach((el) => {
    const target = Number(el.dataset.v) || 0;
    const start = performance.now() + 260 + Number(el.dataset.row) * 130;
    const dur = 30 * SEGS;
    el.textContent = '0';
    const tick = (t) => {
      if (!el.isConnected) return;
      if (t < start) return requestAnimationFrame(tick);
      const p = Math.min(1, (t - start) / dur);
      el.textContent = String(Math.round(target * p));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  // a little burst as each reviewer's stamp slams down
  $$('.review .verdict', root).forEach((v, i) => {
    setTimeout(() => { if (v.isConnected) burstAt(v, 8); }, 350 + i * 450);
  });
  // the final call lands with a screen shake and a bigger burst
  const card = $('.card', root);
  const dec = $('.decision', root);
  setTimeout(() => {
    if (!dec || !dec.isConnected) return;
    card.classList.add('shake');
    burstAt(dec, 16);
    setTimeout(() => card.classList.remove('shake'), 500);
  }, 1550);
}

function burstAt(el, n = 12) {
  const r = el.getBoundingClientRect();
  const colors = ['#f8b830', '#e04838', '#48d068', '#3870c0', '#f8f8f0'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    p.className = 'pxparticle';
    p.style.background = colors[i % colors.length];
    p.style.left = `${r.left + r.width / 2 + scrollX}px`;
    p.style.top = `${r.top + r.height / 2 + scrollY}px`;
    document.body.appendChild(p);
    const ang = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const dist = 26 + Math.random() * 46;
    p.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist - 18}px) scale(0.5)`, opacity: 0 },
      ],
      { duration: 480 + Math.random() * 260, easing: 'steps(6)' },
    ).onfinish = () => p.remove();
  }
}

// ---------- share links ----------
function toB64url(s) {
  return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s) {
  return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
}
async function copyShareLink() {
  if (!currentDetail) return;
  const url = `${location.origin}${location.pathname}#r=${toB64url(JSON.stringify(currentDetail))}`;
  try {
    await navigator.clipboard.writeText(url);
    flash(t('copied'));
  } catch {
    prompt('Copy this link:', url);
  }
}
function maybeOpenFromHash() {
  if (!location.hash.startsWith('#r=')) return;
  try {
    const data = JSON.parse(fromB64url(location.hash.slice(3)));
    if (data && data.food && data.reviews) openDetail(data);
  } catch { /* bad link, ignore */ }
}

// ---------- PNG export (drawn by hand on canvas, AttentionOS trainer-card style) ----------
const C = {
  paper: '#f8f8f0', ink: INK, white: '#ffffff', red: '#e04838', blue: '#3870c0',
  gold: '#f8b830', green: '#48d068', yellow: '#f8d030', panel: '#e8e8e0',
  muted: '#706890', shadow: '#d0d0c8',
};
function wrapText(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const probe = line ? line + ' ' + w : w;
    if (ctx.measureText(probe).width > maxW && line) { lines.push(line); line = w; }
    else line = probe;
  }
  if (line) lines.push(line);
  return lines;
}
function verdictColors(v) {
  if (/accept/i.test(v)) return { bg: C.green, fg: C.ink };
  if (/major/i.test(v)) return { bg: C.gold, fg: C.ink };
  return { bg: C.red, fg: C.white };
}

async function exportPNG(data) {
  await document.fonts.ready;
  const sprite = SPRITES[data.food] || SPRITES.mystery_stew;
  const W = 720, M = 52, inner = W - M * 2;
  const PIX_S = '11px "Press Start 2P", "PingFang SC", sans-serif',
    PIX_M = '15px "Press Start 2P", "PingFang SC", sans-serif',
    BODY = '17px "DotGothic16", "PingFang SC", sans-serif';

  const mc = document.createElement('canvas').getContext('2d');
  mc.font = PIX_M;
  const bannerLines = wrapText(mc, (data.dish_name || sprite.name).toUpperCase(), inner - 28);
  mc.font = BODY;
  const tagLines = wrapText(mc, data.tagline || '', inner - 8);
  const paperLines = data.paper ? wrapText(mc, data.paper, inner - 8).slice(0, 2) : [];
  const reviews = (data.reviews || []).map((r) => {
    mc.font = BODY;
    return { ...r, lines: wrapText(mc, r.text || '', inner - 44) };
  });
  const finalLines = wrapText(mc, data.meta_decision || '', inner - 28);

  // layout math
  let H = M + 58 + 14;                               // masthead
  H += bannerLines.length * 30 + 30;                 // banner
  if (paperLines.length) H += paperLines.length * 27 + 6;
  const sceneH = Math.round(inner * 60 / 78);        // scene aspect = SCENE_H/SCENE_W
  H += sceneH + 16 + 12 + 34 + 14;                   // plated scene + chip/verdict row
  H += tagLines.length * 27 + 12;
  H += 4 * 32 + 14;                                  // meters
  for (const r of reviews) H += 42 + r.lines.length * 27 + 20;
  H += 40 + finalLines.length * 27 + 16;             // final call (label row + text)
  H += 40 + M;                                       // footer

  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.textBaseline = 'top';

  // page + double frame
  x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
  x.fillStyle = C.ink; x.fillRect(16, 16, W - 32, H - 32);
  x.fillStyle = C.paper; x.fillRect(22, 22, W - 44, H - 44);
  x.fillStyle = C.ink; x.fillRect(28, 28, W - 56, H - 56);
  x.fillStyle = C.paper; x.fillRect(32, 32, W - 64, H - 64);

  let y = M;
  // masthead
  x.fillStyle = C.ink; x.fillRect(M, y, inner, 46);
  x.fillStyle = C.white; x.font = PIX_S;
  x.fillText("REVIEWER 2'S KITCHEN", M + 16, y + 17);
  y += 58 + 14;

  // banner
  const bh = bannerLines.length * 30 + 18;
  x.fillStyle = C.red; x.fillRect(M, y - 6, inner, bh);
  x.fillStyle = C.white; x.font = PIX_M;
  bannerLines.forEach((l, i) => x.fillText(l, M + 14, y + 8 + i * 30));
  y += bh + 12;

  if (paperLines.length) {
    x.fillStyle = C.muted; x.font = BODY;
    paperLines.forEach((l, i) => x.fillText(l, M, y + i * 27));
    y += paperLines.length * 27 + 6;
  }

  // plated scene (wood table + sparkles + keyword props), full card width
  const props = data.props || propsForText(`${data.paper || ''} ${data.dish_name || ''} ${data.tagline || ''}`);
  const sc = document.createElement('canvas');
  const seed = sceneSeed(`${data.dish_name || ''}|${data.paper || ''}`);
  drawScene(sc, data.food, props, 8, seed, bgForText(`${data.paper || ''} ${data.tagline || ''}`));
  x.fillStyle = C.panel; x.fillRect(M, y, inner, sceneH + 16);
  x.strokeStyle = C.ink; x.lineWidth = 3; x.strokeRect(M + 1.5, y + 1.5, inner - 3, sceneH + 13);
  x.drawImage(sc, M + 8, y + 8, inner - 16, sceneH);
  y += sceneH + 16 + 12;
  // served-as chip + verdict stamp row
  x.font = PIX_S;
  const chipText = `${t('served_as').toUpperCase()} ${(getLang() === 'zh' ? (FOOD_ZH[data.food] || sprite.name) : sprite.name).toUpperCase()}`;
  const chipW = x.measureText(chipText).width + 24;
  x.fillStyle = C.blue; x.fillRect(M, y, Math.min(chipW, inner), 34);
  x.fillStyle = C.white; x.fillText(chipText, M + 12, y + 11);
  const tv = verdictLabel(topVerdict(data)).toUpperCase();
  const vc = verdictColors(tv);
  const vw = x.measureText(tv).width + 24;
  x.fillStyle = vc.bg; x.fillRect(M + inner - vw, y, vw, 34);
  x.fillStyle = vc.fg; x.fillText(tv, M + inner - vw + 12, y + 11);
  y += 34 + 14;

  // tagline
  x.fillStyle = C.muted; x.font = BODY;
  tagLines.forEach((l, i) => x.fillText(l, M, y + i * 27));
  y += tagLines.length * 27 + 12;

  // meters
  const fp = data.flavor_profile || {};
  const meters = DIMS.map(([label, key]) => [t(label).toUpperCase(), fp[key]]);
  for (const [label, valRaw] of meters) {
    const v = Math.max(0, Math.min(100, Number(valRaw) || 0));
    const filled = Math.round((v / 100) * SEGS);
    const tone = v > 50 ? C.green : v > 25 ? C.yellow : C.red;
    x.fillStyle = C.ink; x.font = PIX_S; x.fillText(label, M, y + 6);
    for (let i = 0; i < SEGS; i++) {
      x.fillStyle = i < filled ? tone : C.panel;
      x.fillRect(M + 150 + i * 19, y + 2, 16, 20);
      x.strokeStyle = C.shadow; x.lineWidth = 1;
      x.strokeRect(M + 150.5 + i * 19, y + 2.5, 16, 20);
    }
    x.fillStyle = C.blue; x.fillText(String(v), M + inner - 34, y + 6);
    y += 32;
  }
  y += 14;

  // reviews
  x.lineWidth = 2;
  for (const r of reviews) {
    const who = (REVIEWERS[r.reviewer] ? t('rev_' + r.reviewer) : r.reviewer).toUpperCase();
    const rh = 42 + r.lines.length * 27;
    x.fillStyle = C.panel; x.fillRect(M, y, inner, rh - 8);
    x.strokeStyle = C.ink; x.strokeRect(M + 1, y + 1, inner - 2, rh - 10);
    x.fillStyle = C.ink; x.font = PIX_S; x.fillText(who, M + 14, y + 12);
    const rv = verdictColors(r.verdict || 'reject');
    const rtx = verdictLabel(String(r.verdict || '')).toUpperCase();
    const rw = x.measureText(rtx).width + 20;
    x.fillStyle = rv.bg; x.fillRect(M + inner - rw - 12, y + 6, rw, 26);
    x.fillStyle = rv.fg; x.fillText(rtx, M + inner - rw - 2, y + 14);
    x.fillStyle = C.ink; x.font = BODY;
    r.lines.forEach((l, i) => x.fillText(l, M + 14, y + 38 + i * 27));
    y += rh + 12;
  }

  // final call: label row, then text lines below it
  const fh = 34 + finalLines.length * 27 + 14;
  x.fillStyle = C.gold; x.fillRect(M, y, inner, fh);
  x.strokeStyle = C.ink; x.strokeRect(M + 1, y + 1, inner - 2, fh - 2);
  x.fillStyle = C.ink; x.font = PIX_S; x.fillText(t('final_call').toUpperCase(), M + 14, y + 12);
  x.font = BODY;
  finalLines.forEach((l, i) => x.fillText(l, M + 14, y + 36 + i * 27));
  y += fh + 14;

  // footer
  x.fillStyle = C.muted; x.font = '9px "Press Start 2P"';
  x.fillText('REVIEWER 2\'S KITCHEN · THE REVIEWERS ARE FICTIONAL', M, y + 8);

  // download
  const slug = (data.dish_name || sprite.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const a = document.createElement('a');
  a.download = `reviewer2-${slug || data.food}.png`;
  a.href = cv.toDataURL('image/png');
  a.click();
  flash(t('png_done'));
}

// ---------- test-your-own flow ----------
// One entry point: arXiv ID is the primary path; manual title+abstract is the
// fold-out fallback (auto-opened when the arXiv lookup fails).
async function handleTest() {
  const id = $('#in-arxiv').value.trim();
  let title = $('#in-title').value.trim();
  let abstract = $('#in-abstract').value.trim();
  const manual = $('#manual-entry');
  const cfg = loadConfig();
  const out = $('#result');
  const btn = $('#btn-test');

  if (!id && !title && !abstract) {
    manual.open = true;
    flash(t('need_input'));
    return;
  }

  setBusy(true);
  btn.innerHTML = t('plating');
  // whisk-and-bowl loading animation (the LLM path can take a while)
  out.innerHTML = `<div class="win"><div class="banner">${t('status')}</div>
    <div class="mixing"><canvas id="mix-canvas"></canvas>
    <div class="mix-label">${t('whisking')}</div></div></div>`;
  const stopMixing = startMixing($('#mix-canvas'), 3);
  out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  try {
    if (id) {
      try {
        const got = await fetchArxiv(id);
        title = got.title;
        abstract = got.abstract;
        $('#in-title').value = title;
        $('#in-abstract').value = abstract;
      } catch (e) {
        if (!title && !abstract) {         // no fallback text yet: open manual entry and bail
          manual.open = true;
          $('#in-title').focus();
          flash(e.message);
          return;
        }                                   // else: roast whatever the user pasted
      }
    }
    let data;
    if (LOCAL && cfg.apiKey) {
      // self-host mode: the user's own key, browser-direct to their provider
      const prompt = buildPrompt({ title, abstract });
      const raw = await runReview({ provider: cfg.provider, apiKey: cfg.apiKey, model: cfg.model, prompt });
      data = parseResult(raw);
      data.props = propsForText(`${title} ${abstract}`);
    } else {
      // house blend: deterministic, client-only, zero-key — works for everyone
      await new Promise((r) => setTimeout(r, 700));   // let the kitchen sizzle a beat
      data = houseRoast({ title, abstract }, getLang());
    }
    data.paper = title || '(untitled paper)';
    data.key = id ? `arxiv:${normalizeArxivId(id)}` : `title:${title.toLowerCase().replace(/\s+/g, ' ').trim()}`;
    data.who = `Roasted ${new Date().toLocaleDateString()}`;
    pushHistory(data);
    renderHistory();
    openDetail(data);
  } catch (e) {
    out.innerHTML = `<div class="win"><div class="banner">${t('fire')}</div>
      <div class="error-body">${t('fire_body')}<br><code>${escapeHtml(e.message)}</code></div></div>`;
  } finally {
    stopMixing();
    if ($('#mix-canvas')) out.innerHTML = '';   // clear the loader unless an error replaced it
    btn.innerHTML = t('send');
    setBusy(false);
  }
}

// ---------- settings ----------
function openSettings(force) {
  const dlg = $('#settings');
  const cfg = loadConfig();
  $('#set-provider').value = cfg.provider || 'anthropic';
  $('#set-key').value = cfg.apiKey || '';
  $('#set-model').value = cfg.model || '';
  syncModelHint();
  if (force || !dlg.open) dlg.showModal();
}
function syncModelHint() {
  const p = $('#set-provider').value;
  $('#set-model').placeholder = p === 'openai' ? 'gpt-4o-mini (default)' : 'claude-sonnet-5 (default)';
}
function saveSettings(e) {
  e.preventDefault();
  saveConfig({
    provider: $('#set-provider').value,
    apiKey: $('#set-key').value.trim(),
    model: $('#set-model').value.trim(),
  });
  $('#settings').close();
  flash(t('key_saved'));
  reflectKeyState();
}
function reflectKeyState() {
  const cfg = loadConfig();
  $('#key-state').textContent = cfg.apiKey ? `key ok · ${cfg.provider || 'anthropic'}` : 'no key';
  $('#key-state').classList.toggle('ok', !!cfg.apiKey);
}

// ---------- misc ----------
let flashTimer;
function flash(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => el.classList.remove('show'), 4200);
}
function setBusy(b) {
  $('#btn-test').disabled = b;
}
function initSamples() {
  $$('.sample').forEach((btn) => btn.addEventListener('click', () => {
    $('#in-arxiv').value = '';
    $('#in-title').value = btn.dataset.title;
    $('#in-abstract').value = btn.dataset.abstract;
    handleTest();                            // straight into the kitchen — no extra click
  }));
}

function boot() {
  applyLang();
  // Key entry is a self-host affordance only — never shown on the public site.
  $('#byok-ui').hidden = !LOCAL;
  // hand-made PNG assets (if any) load async; repaint the grids as they arrive
  preloadAssets();
  let repaintTimer;
  document.addEventListener('r2k-asset', () => {
    clearTimeout(repaintTimer);
    repaintTimer = setTimeout(() => { renderClassics(); renderHistory(); }, 150);
  });
  renderClassics();
  renderHistory();
  if (LOCAL) reflectKeyState();
  initSamples();
  maybeOpenFromHash();
  window.addEventListener('hashchange', maybeOpenFromHash);  // share links pasted while already on the site
  $('#btn-test').addEventListener('click', handleTest);
  $('#in-arxiv').addEventListener('keydown', (e) => { if (e.key === 'Enter') handleTest(); });
  $('#btn-settings').addEventListener('click', () => openSettings(true));
  $('#set-provider').addEventListener('change', syncModelHint);
  $('#settings-form').addEventListener('submit', saveSettings);
  $('#set-clear').addEventListener('click', () => { clearConfig(); openSettings(true); reflectKeyState(); flash('Key cleared.'); });
  $('#btn-clear-history').addEventListener('click', clearHistory);
  $('#btn-export').addEventListener('click', () => currentDetail && exportPNG(currentDetail));
  $('#btn-share').addEventListener('click', copyShareLink);
  $('#btn-back').addEventListener('click', closeDetail);
  $('#btn-back2').addEventListener('click', closeDetail);
  $('#set-cancel').addEventListener('click', () => $('#settings').close());
  $('#link-help').addEventListener('click', (e) => { e.preventDefault(); $('#help-dialog').showModal(); });
  $('#link-privacy').addEventListener('click', (e) => { e.preventDefault(); $('#privacy-dialog').showModal(); });
  $$('.dlg-close').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  $('#btn-lang').addEventListener('click', () => {
    setLang(getLang() === 'en' ? 'zh' : 'en');
    applyLang();
    renderClassics();       // count-bearing summaries re-render in the new language
    renderHistory();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#screen-result').classList.contains('active')) closeDetail();
  });
}

document.addEventListener('DOMContentLoaded', boot);
