---
name: reviewer2-kitchen
description: Roast a paper the way peer reviewers do — as a dish of food. Reimagines a paper (local PDF, arXiv ID, or pasted abstract) as a food dish with a flavor profile and three reviews (mean Reviewer 2, sweet Reviewer 3, a very busy Area Chair), then emits a share link that renders the full pixel-art card. Use when the user says "what flavor is my paper", "roast my paper", "reviewer 2 my paper", or points at a PDF and asks for the food-critic treatment.
---

# Reviewer 2's Kitchen (agent edition)

Turn a paper into a dish of food and roast it with fictional-but-familiar peer reviewers.
Runs entirely in the user's own agent session (Claude Code, or any agent supporting the open
Agent Skills format) — the paper never leaves their machine. The web counterpart lives at
https://zhonghaozhan.github.io/reviewer2-kitchen/ (its free version is keyword-based; you,
the agent, actually read the paper — that's the upgrade).

## Install

Copy this directory to `~/.claude/skills/reviewer2-kitchen/` (Claude Code), or wherever your
agent loads skills from.

## The joke

Peer review is like baking a chocolate cake and having a reviewer complain they don't like
chocolate, so you should have made lasagna. The panel judges the *category* and *plating*
of the dish — never the actual science — staying 100% inside the food metaphor.

## Procedure

1. **Get the paper text.** Local PDF path → read it (title + abstract + intro is plenty).
   arXiv ID/URL → fetch the abstract. Pasted title+abstract → use directly.
   Never send the paper anywhere except the current model call.

2. **Pick ONE food** from this fixed menu that best matches the paper's *shape*:

   | id | when it fits |
   |----|----|
   | `ramen` | attention/long-context as the SUBJECT; one deep idea, simmered long |
   | `hotpot` | many modules / losses / multi-modal kitchen-sink |
   | `omakase` | elegant minimal theory, proofs, no substitutions |
   | `toast` | incremental, reliable, +0.3% over prior work |
   | `fruitcake` | a dense survey everyone cites, nobody finishes |
   | `mystery_stew` | opaque methods, emergent behavior, black boxes |
   | `wedding_cake` | over-engineered tour de force, irreproducible |
   | `molecular` | tiny, abstract, "too remote from reality" |
   | `instant_noodles` | LLM/prompt/agent work, three-minutes-to-arXiv |
   | `lasagna` | genuinely layered/deep and rich |
   | `chocolate_cake` | a solid classic contribution |
   | `donut` | cyclic/self-referential; RL loops, feedback |
   | `boba` | embeddings/retrieval — the apparatus exists for a few pearls |
   | `pourover` | filtering, denoising, estimation, wireless/signal |
   | `lemon_tart` | markets, incentives, deceptively simple economics |

3. **The panel** (this exact balance — the user should be teased, not flattened):
   - `reviewer2` — verdict `reject`. Hell's-Kitchen mean: loves the cooking, savages the
     CATEGORY. They wanted a different dish. ("Beautiful cooking. WRONG. DISH.")
   - `reviewer3` — verdict `accept`. The one kind soul: genuinely warm, found real joy,
     one loving suggestion at most.
   - `ac` — verdict any of `reject|major revision|weak accept`. Overworked and perfunctory:
     shorter than the reviewers, em dashes, faint LLM boilerplate, and the text MAY
     contradict its own verdict. ("Good dish — I recommend acceptance." stamped REJECT.)

4. **Emit ONLY this JSON** (no prose, no fences). Write reviews in the user's language
   (中文 users get 机翻体中文 reviews — that's part of the joke):

```json
{
  "engine": "skill",
  "food": "<one id from the menu>",
  "dish_name": "<a punny plated name anchored to the food, e.g. '48-Hour KV-Cache Broth Ramen'>",
  "paper": "<the paper title>",
  "tagline": "<one-line menu description, food metaphor only>",
  "flavor_profile": { "novelty": 0, "rigor": 0, "richness": 0, "digestibility": 0 },
  "reviews": [
    { "reviewer": "reviewer2", "verdict": "reject", "text": "<...>" },
    { "reviewer": "reviewer3", "verdict": "accept", "text": "<...>" },
    { "reviewer": "ac", "verdict": "reject|major revision|weak accept", "text": "<...>" }
  ],
  "meta_decision": "<the final one-line dinner verdict>"
}
```

   Profile values are 0–100; they render as the food-critic meters Seasoning / Doneness /
   Portion / Aftertaste — keep the JSON keys exactly as above.

5. **Render the card.** Base64url-encode the JSON and hand the user a link — it opens the
   full pixel-art card (plated scene, HP meters, stamps) on the static site, zero upload:

```bash
python3 - <<'EOF'
import base64, json
card = { ... }   # the JSON from step 4
b = base64.urlsafe_b64encode(json.dumps(card, ensure_ascii=False).encode()).decode().rstrip('=')
print(f"https://zhonghaozhan.github.io/reviewer2-kitchen/#r={b}")
EOF
```

   Also show the dish name, meters (as text bars), and the three reviews inline in chat.

## Rules

- Stay entirely inside the food metaphor. Never reveal real critiques of the actual work.
- Witty and cutting about the DISH and the PANEL — never about the human who cooked it.
- Each review 1–3 sentences; the AC noticeably shorter.
