// Builds the LLM prompt and defines the expected JSON output schema.
import { foodMenuForPrompt } from './sprites.js?v=24';

export const REVIEWERS = {
  reviewer2: {
    name: 'Reviewer 2',
    blurb: 'Likes the dish. Does not like this category of dish. Recommends rejection.',
  },
  reviewer3: {
    name: 'Reviewer 3',
    blurb: 'The one kind soul on the panel. Genuinely loved the dish. Accepts everything.',
  },
  ac: {
    name: 'The Area Chair',
    blurb: 'Very busy. The verdict and the text may disagree — nobody will notice.',
  },
};

export function buildPrompt({ title, abstract }) {
  const menu = foodMenuForPrompt();
  return `You are the snarky-but-fair kitchen critic engine for "Reviewer 2's Kitchen", a humor tool that reimagines an academic paper as a dish of food and roasts it the way peer reviewers roast papers — using ONLY food analogies. The joke is the classic "Reviewer 2" problem: a reviewer judges a perfectly good chocolate cake by complaining it isn't lasagna.

Rules:
- Stay entirely inside the food metaphor. Never reveal real critiques of the actual paper; map everything onto cooking, ingredients, plating, portions, seasoning, menus.
- Be witty and cutting but never cruel about the human authors. The target is peer review culture, not the researcher.
- Keep each review 1-3 sentences.
- Pick the single food that best fits the paper's shape (one deep idea = ramen; sprawling multi-method = hotpot; incremental = toast; elegant theory = omakase; over-engineered = wedding_cake; survey = fruitcake; opaque methods = mystery_stew; etc.).

Choose "food" from EXACTLY this menu (use the id):
${menu}

Here is the paper:
TITLE: ${title}
ABSTRACT: ${abstract}

Respond with ONLY a JSON object (no markdown fences, no prose) matching this schema:
{
  "food": "<one id from the menu>",
  "dish_name": "<a punny plated name for THIS paper's dish, e.g. 'Deconstructed Attention, Three Ways'>",
  "flavor_profile": { "novelty": <0-100>, "rigor": <0-100>, "richness": <0-100>, "digestibility": <0-100> },
  "tagline": "<one-line menu description of the dish, food metaphor only>",
  "reviews": [
    { "reviewer": "reviewer2", "verdict": "reject", "text": "<mean, Hell's-Kitchen-style: loves the cooking, savages the CATEGORY — they wanted a different dish. Food metaphor only.>" },
    { "reviewer": "reviewer3", "verdict": "accept", "text": "<genuinely sweet and warm: found real joy in the dish, one loving suggestion at most>" },
    { "reviewer": "ac", "verdict": "reject|major revision|weak accept", "text": "<overworked and perfunctory: shorter than the reviewers, sprinkled with em dashes and faint LLM boilerplate ('Thank you for this delicious submission — '), and its text MAY contradict its own verdict>" }
  ],
  "meta_decision": "<the AC's final one-line dinner verdict>"
}`;
}

// Tolerant parse: strip fences, grab first {...} block.
export function parseResult(raw) {
  let s = String(raw).trim();
  s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start !== -1 && end !== -1) s = s.slice(start, end + 1);
  const obj = JSON.parse(s);
  if (!obj.food || !Array.isArray(obj.reviews)) throw new Error('Malformed result: missing food/reviews');
  return obj;
}
