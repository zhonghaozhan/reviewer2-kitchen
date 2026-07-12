// The House-Blend engine: a fully client-side, deterministic roast generator.
// No AI, no network, no key — keyword extraction + scoring + a template pantry.
// Same output schema as the LLM path, plus { engine: 'house' } so the UI can
// offer the upgrade funnel (agent skill / self-host) afterwards.

import { SPRITES, propsForText } from './sprites.js?v=24';

// ---------- deterministic "randomness" ----------
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const pick = (h, arr, salt = 0) => arr[(h >>> (salt * 3)) % arr.length];
const jit = (h, k) => ((h >>> (k * 4)) & 15) - 8;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));

// ---------- keyword extraction ----------
const STOP = new Set(('a an the of for with and or to in on by via from using towards toward is are was were ' +
  'we our this that these those it its their at as be can may not into over under between through based approach ' +
  'method methods model models paper propose proposed present novel new results learning task tasks data study ' +
  'need needs also only most more than them they when while where which will well without within would could ' +
  'should been does other some such then thus upon very each many both show shows shown demonstrate introduce ' +
  'work works recent existing state art performance effective efficiently significantly').split(/\s+/));
function keywords(title, abstract) {
  const pool = (title + ' ' + title + ' ' + abstract).split(/[^A-Za-z0-9-]+/)
    .filter((w) => w.length > 3 && !STOP.has(w.toLowerCase()) && !/^\d+$/.test(w));
  const seen = new Map();
  for (const w of pool) {
    const k = w.toLowerCase();
    seen.set(k, (seen.get(k) || 0) + 1 + w.length / 10);
  }
  const ranked = [...seen.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const tc = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  return (ranked.length ? ranked : ['mystery']).slice(0, 3).map(tc);
}

// ---------- food matching ----------
const FOOD_RULES = [
  // Calibrated against the modern arXiv corpus: nearly every ML abstract
  // name-drops "transformer"/"attention", so those words alone are worth almost
  // nothing — only attention-as-the-subject earns the ramen bowl.
  [/survey|systematic review|taxonomy|landscape|comprehensive overview/i, 'fruitcake', 5],
  [/we prove|theorem|lemma|regret bound|complexity|convex|closed.?form/i, 'omakase', 4],
  [/kalman|filter|denois|robust estimat|channel estimat|beamforming|wireless|mimo|spectrum/i, 'pourover', 4],
  [/market|auction|pricing|economic|incentive/i, 'lemon_tart', 4],
  [/black.?box|opaque|implicit|emergent/i, 'mystery_stew', 3],
  [/self.?attention|attention mechanism|attention is|long.?context|kv.?cache/i, 'ramen', 3],
  [/multi.?modal|unified|end.?to.?end|framework|pipeline|jointly/i, 'hotpot', 2],
  [/embedding|representation|latent|vector space|contrastive|retriev/i, 'boba', 2],
  [/recurrent|cycle|iterative|self.?consuming|reinforcement|feedback loop/i, 'donut', 2],
  [/diffusion|generative|synthesis|photorealistic/i, 'wedding_cake', 2],
  [/prompt|in.?context|zero.?shot|agent|chain.?of.?thought|instruction.?tun|large language model|llm/i, 'instant_noodles', 2],
  [/simple|minimal|lightweight|surprisingly effective/i, 'toast', 2],
  [/state.?of.?the.?art|outperform|benchmark|improve|gain/i, 'toast', 2],
  [/deep|hierarch|layer|stack/i, 'lasagna', 2],
  [/attention|transformer/i, 'ramen', 1],
];
function matchFood(title, abstract, h) {
  // the title is the paper's identity: hits there count double
  const text = `${title} ${title} ${abstract}`;
  const scores = {};
  for (const [re, food, w] of FOOD_RULES) {
    const m = text.match(new RegExp(re.source, re.flags + 'g'));
    if (m) scores[food] = (scores[food] || 0) + w * Math.min(m.length, 4);
  }
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (ranked.length && ranked[0][1] >= 3) {
    // hash-tiebreak among equal top scorers so rule order adds no systematic bias
    const top = ranked.filter(([, s]) => s === ranked[0][1]).map(([f]) => f);
    return pick(h, top, 5);
  }
  return pick(h, ['chocolate_cake', 'ramen', 'hotpot', 'toast', 'lasagna', 'boba', 'donut'], 2);
}

// ---------- flavor profile ----------
function profile(text, h) {
  const c = (re) => (text.match(re) || []).length;
  return {
    novelty: clamp(40 + 9 * c(/novel|first|paradigm|unlike prior|rethink/gi) + 5 * c(/unified|framework/gi) + jit(h, 0), 18, 96),
    rigor: clamp(38 + 9 * c(/prove|theorem|guarantee|bound/gi) + 5 * c(/experiment|ablation|benchmark|evaluat/gi) + jit(h, 1), 18, 96),
    richness: clamp(28 + Math.min(28, Math.floor(text.length / 70)) + 5 * c(/module|component|stage|loss|objective/gi) + jit(h, 2), 18, 96),
    digestibility: clamp(92 - 6 * c(/[A-Z]{4,}/g) - 7 * c(/-based|-aware|-guided|-driven/gi) - Math.floor(text.length / 200) + jit(h, 3), 18, 96),
  };
}

// ---------- the template pantry ----------
// Dish names are anchored to the matched food, so they read like an actual
// menu item ("48-Hour Trustrag Broth Ramen"), not an abstract art title.
function prettyKw(raw) {
  const words = String(raw || 'Mystery').replace(/-/g, ' ').split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  const full = words.join(' ');
  return full.length > 16 ? words[0] : full;
}
export const FOOD_ZH = {
  ramen: '豚骨拉面', chocolate_cake: '巧克力蛋糕', lasagna: '千层面', toast: '黄油吐司',
  instant_noodles: '杯装泡面', hotpot: '鸳鸯火锅', omakase: '无菜单握寿司', fruitcake: '水果磅蛋糕',
  mystery_stew: '神秘炖菜', wedding_cake: '五层婚礼蛋糕', donut: '釉面甜甜圈', boba: '珍珠奶茶',
  pourover: '手冲咖啡', lemon_tart: '柠檬挞', molecular: '分子料理',
};
const DISH_BY_FOOD = {
  ramen: ['48-Hour {K} Broth Ramen', '{K} Tonkotsu, Extra Firm'],
  lasagna: ['Twelve-Layer {K} Lasagna', '{K} al Forno'],
  hotpot: ['Everything-{K} Hotpot', '{K} Hotpot, Both Broths'],
  toast: ['{K} on Toast', 'Artisanal {K} Toast, Lightly Buttered'],
  omakase: ["Chef's {K} Nigiri", '{K} Omakase, No Substitutions'],
  fruitcake: ['Dense {K} Fruitcake', 'Heritage {K} Loaf, Uncut'],
  mystery_stew: ['Mystery {K} Stew', '{K} Stew, Contents Undisclosed'],
  wedding_cake: ['Five-Tier {K} Gateau', '{K} Wedding Cake, Serves 400'],
  donut: ['Glazed {K} Ring', 'Self-Referential {K} Donut'],
  boba: ['Brown Sugar {K} Boba', '{K} Milk Tea, 30% Sweet'],
  pourover: ['Single-Origin {K} Pour-Over', '{K}, Filtered Twice'],
  lemon_tart: ['{K} Tart, Quality Uncertain', 'Tarte au {K}'],
  molecular: ['Spherified {K}, Three Ways', '{K} Foam on a Warm Plate'],
  instant_noodles: ['Instant {K} Noodles, Just Add Water', 'Cup {K}, Ready in 3 Minutes'],
  chocolate_cake: ['Double-Dark {K} Cake', "{K} Cake, Reviewer's Slice"],
};
// Chinese pantry — deliberately machine-translation-flavored: that IS how most
// reviews read to Chinese students anyway. Keywords stay English (they are).
const DISH_ZH = {
  ramen: ['48小时{K}浓汤拉面', '{K}豚骨拉面(偏硬)'],
  lasagna: ['十二层{K}千层面', '{K}焗千层面'],
  hotpot: ['全都要{K}火锅', '{K}鸳鸯锅,两种汤底'],
  toast: ['{K}吐司', '手作{K}吐司,轻涂黄油'],
  omakase: ['主厨{K}握寿司', '{K}无菜单料理(不可替换)'],
  fruitcake: ['厚重{K}水果蛋糕', '传家{K}磅蛋糕(未切)'],
  mystery_stew: ['神秘{K}炖菜', '{K}炖菜(成分未公开)'],
  wedding_cake: ['五层{K}婚礼蛋糕', '{K}婚礼蛋糕(供400人)'],
  donut: ['釉面{K}甜甜圈', '自引用{K}甜甜圈'],
  boba: ['黑糖{K}珍珠奶茶', '{K}奶茶,三分糖'],
  pourover: ['单一产地{K}手冲', '{K},过滤两遍'],
  lemon_tart: ['{K}柠檬挞,品质存疑', '法式{K}挞'],
  molecular: ['球化{K},三种做法', '{K}泡沫,温盘伺候'],
  instant_noodles: ['{K}泡面,加水即食', '杯装{K},三分钟出餐'],
  chocolate_cake: ['特浓{K}巧克力蛋糕', '{K}蛋糕,评审专属切片'],
};
const TAGLINES_ZH = [
  (k, f) => `一道围绕${k[0].toLowerCase()}构建的${f},以作者唯一会的方式装盘。`,
  (k, f) => `后厨坚称${k[0].toLowerCase()}是承重的。这道${f}安静地表示反对。`,
  (k, f) => `随餐附赠一份${(k[1] || 'baselines').toLowerCase()},不管你点没点。`,
  (k, f) => `主厨声明:这盘子里的一切都是${k[0].toLowerCase()}。一切。`,
];
const R2_ZH = [
  (k, f, alt) => `烹饪很漂亮。菜。不。对。我点的是${alt},你端给我${f}?拒稿。`,
  (k, f, alt) => `终于有像样的${k[0].toLowerCase()}了。可惜本店只供应${alt}。菜单看错了,亲。拒稿。`,
  (k, f, alt) => `有调味,有火候,但这道菜不对。我奶奶挑餐厅都比这准 —— 而且她怕${alt}。拒稿。`,
  (k, f, alt) => `对烹饪本身我没有意见。我的意见是整个菜单类别。应该做${alt}。拒稿。`,
];
const R3_ZH = [
  (k, f) => `摆盘的人显然热爱这门手艺。${k[0].toLowerCase()}入口即化 —— 我全部吃完了,连参考文献都没剩。接收。`,
  (k, f) => `我不管这道菜原本是为哪张桌子做的,好吃就是好吃。本评审季最好的${k[0].toLowerCase()}。接收。`,
  (k, f) => `温暖、诚实的烹饪。${(k[1] || '调味').toLowerCase()}还可以再加一小撮盐 —— 我是带着爱说的。接收。`,
  (k, f) => `让我想起我祖母做的${f},而我祖母厨艺极佳。请永远不要停止烹饪。接收。`,
];
const AC_ZH = [
  () => `好菜 —— 我建议接收。`,
  () => `当然!以下是一份平衡的元评审 —— 这道菜很有潜力,同时这道菜应该被拒。`,
  (k) => `两位评审都提出了有效观点 —— ${(k[1] || '调味').toLowerCase()}既是生的,又恰到好处。请据此修改。`,
  () => `(手机发送)两条意见看起来都对 —— 请逐条回应`,
  (k) => `感谢这份美味的投稿。评审组提出了担忧 —— 我同意,同时也不同意。决定见附件。`,
  (k) => `今晚我还有41份 —— 酱汁是存在的,担忧是有效的,接收是有条件的,条件是一切。`,
];
const FINALS_ZH = [
  (k, f, alt) => `退回,附便条:"试试${alt},好吗?"`,
  (k, f, alt) => `关掉吧。整个品鉴会都关掉吧。(下个周期再投)`,
  (k, f, alt) => `退回原处。有调味,有火候,是道错菜。经典评审组。`,
  (k, f, alt) => `这道${k[0].toLowerCase()}值得一张会看菜单的桌子。这张不是。`,
];
const TAGLINES = [
  (k, f) => `A ${f.toLowerCase()} built around ${k[0].toLowerCase()}, plated the only way the authors know how.`,
  (k, f) => `The kitchen insists the ${k[0].toLowerCase()} is load-bearing. The ${f.toLowerCase()} disagrees quietly.`,
  (k, f) => `Comes with a side of ${(k[1] || 'baselines').toLowerCase()}, whether you ordered it or not.`,
  (k, f) => `Chef's statement: everything on this plate is ${k[0].toLowerCase()}. Everything.`,
];
// Hell's Kitchen energy: shouty, cutting, culinary. The target is always the
// dish and the panel — never the human who cooked it.
const R2 = [
  (k, f, alt) => `Beautiful cooking. WRONG. DISH. I ordered ${alt.toLowerCase()}, and you bring me ${f.toLowerCase()}? Reject.`,
  (k, f, alt) => `Finally, some good ${k[0].toLowerCase()}. Shame this table only serves ${alt.toLowerCase()}. Wrong menu, sweetheart. Reject.`,
  (k, f, alt) => `It's seasoned, it's cooked, it's the wrong dish. My gran could pick a venue better than this — and she's afraid of ${alt.toLowerCase()}. Reject.`,
  (k, f, alt) => `I have no complaints about the cooking. My complaint is the entire menu category. Should have been ${alt.toLowerCase()}. REJECT.`,
];
// Reviewer 3 is the panel's one kind soul: genuinely sweet, finds real joy.
const R3 = [
  (k, f) => `Whoever plated this clearly loves the craft. The ${k[0].toLowerCase()} melts in your mouth — I finished the whole thing, including the references. Accept.`,
  (k, f) => `I don't care which table it was meant for. This is delicious. Best ${k[0].toLowerCase()} I've tasted all cycle. Accept.`,
  (k, f) => `Warm, honest cooking. The ${(k[1] || 'seasoning').toLowerCase()} could use one more pinch of salt — and I say that with love. Accept.`,
  (k, f) => `It reminds me of my grandmother's ${f.toLowerCase()}, and my grandmother was an excellent cook. Please never stop cooking. Accept.`,
];
// The Area Chair is very busy — shorter than the reviewers, faintly perfunctory,
// with the telltale em dashes of a meta-review nobody wrote by hand. The stamp
// and the text do not have to agree; that is the joke.
const AC_BUSY = [
  () => `Good dish — I recommend acceptance.`,
  () => `Certainly! Here is a balanced meta-review — the dish shows promise, and the dish should be rejected.`,
  (k) => `Both reviewers raise valid points — the ${(k[1] || 'seasoning').toLowerCase()} is both raw and perfectly cooked. Please revise accordingly.`,
  () => `(sent from my phone) both reviews seem right — please address`,
  (k) => `Thank you for this delicious submission. The panel raised concerns — I share them, and also I don't. Decision attached.`,
  (k) => `I have 41 more of these tonight — the ${(k[1] || 'sauce').toLowerCase()} is present, the concerns are valid, and the acceptance is conditional on everything.`,
  () => `The reviews cancel out — I have therefore weighed the plating, which is to say, the coin.`,
];
const FINALS = [
  (k, f, alt) => `Sent back with a note: "try the ${alt.toLowerCase()}, yes?"`,
  (k, f, alt) => `Shut it down. Shut the whole tasting down. (Resubmit next cycle.)`,
  (k, f, alt) => `Returned to sender. It's seasoned, it's cooked, it's the wrong dish. Classic panel.`,
  (k, f, alt) => `The ${k[0].toLowerCase()} deserved a table that reads the menu. This was not that table.`,
];

// ---------- the engine ----------
export function houseRoast({ title, abstract }, lang = 'en') {
  const text = `${title || ''} ${abstract || ''}`.trim();
  const h = hashStr(text.toLowerCase());
  const k = keywords(title || '', abstract || '');
  const food = matchFood(title || '', abstract || '', h);
  const zh = lang === 'zh';
  const foodName = zh ? FOOD_ZH[food] : SPRITES[food].name;
  const fp = profile(text, h);
  // Reviewer 2 always demands a different dish (that's the whole joke)
  const others = Object.keys(SPRITES).filter((id) => id !== food);
  const altId = pick(h, others, 4);
  const alt = zh ? FOOD_ZH[altId] : SPRITES[altId].name;
  const P = zh
    ? { dish: DISH_ZH, tag: TAGLINES_ZH, r2: R2_ZH, r3: R3_ZH, ac: AC_ZH, fin: FINALS_ZH }
    : { dish: DISH_BY_FOOD, tag: TAGLINES, r2: R2, r3: R3, ac: AC_BUSY, fin: FINALS };

  return {
    engine: 'house',
    lang,
    food,
    props: propsForText(text),
    dish_name: pick(h, P.dish[food] || P.dish.mystery_stew, 0).replace('{K}', prettyKw(k[0])),
    tagline: pick(h, P.tag, 1)(k, foodName),
    flavor_profile: fp,
    reviews: [
      { reviewer: 'reviewer2', verdict: 'reject', text: pick(h, P.r2, 2)(k, foodName, alt) },
      { reviewer: 'reviewer3', verdict: 'accept', text: pick(h, P.r3, 5)(k, foodName) },
      { reviewer: 'ac', verdict: pick(h, ['reject', 'major revision', 'weak accept'], 9), text: pick(h, P.ac, 6)(k) },
    ],
    meta_decision: pick(h, P.fin, 7)(k, foodName, alt),
  };
}
