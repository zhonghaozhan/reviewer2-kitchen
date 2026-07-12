---
name: reviewer2-kitchen
description: Roast a paper the way peer reviewers do — as a dish of food. Reimagines a paper (local PDF, arXiv ID, or pasted abstract) as a food dish with a pixel-art-ready flavor profile and three mean food-analogy reviews (Reviewer 2, Reviewer 3, the Area Chair). Use when the user says "what flavor is my paper", "roast my paper", "reviewer 2 my paper", or points at a PDF and asks for the food-critic treatment.
---

# Reviewer 2's Kitchen (local edition)

Turn a paper into a dish of food and roast it with fictional-but-familiar peer reviewers.
This runs entirely on the user's own machine + their own agent session (Claude Code, or any
agent that supports the open Agent Skills format) — nothing is uploaded
anywhere. It's the power-user counterpart to the static website of the same name.

## The joke

Peer review is like baking a chocolate cake and having a reviewer complain they don't like
chocolate, so you should have made lasagna. The reviewers here judge the *category* and *plating*
of your dish, never the actual science — staying 100% inside the food metaphor.

## Procedure

1. **Get the paper text.** In order of preference:
   - If the user gives a **local PDF path**, read it (extract the title + abstract; the intro is
     enough — you do not need the whole paper).
   - If they give an **arXiv ID/URL**, fetch the abstract.
   - If they paste a **title + abstract**, use that directly.
   Never send the paper anywhere except the current model call.

2. **Pick ONE food** from this fixed menu that best matches the paper's *shape*:

   | id | when it fits |
   |----|----|
   | `ramen` | one deep idea, simmered a long time |
   | `hotpot` | many modules / losses / encoders thrown together |
   | `omakase` | elegant minimal theory, no substitutions |
   | `toast` | incremental, reliable, +0.3% over prior work |
   | `fruitcake` | a dense 40-page survey everyone cites, nobody finishes |
   | `mystery_stew` | opaque methods section, unclear what's inside |
   | `wedding_cake` | over-engineered tour de force, irreproducible |
   | `molecular` | tiny, abstract, "too remote from reality" |
   | `instant_noodles` | rushed, three-minutes-to-arXiv |
   | `lasagna` | genuinely layered/gated and rich |
   | `chocolate_cake` | a solid classic contribution |
   | `donut` | a self-referential / cyclic idea |
   | `boba` | the whole apparatus exists to justify a few small outputs |
   | `pourover` | filters noise, keeps signal |
   | `lemon_tart` | deceptively simple; critics call it trivial |

3. **Emit ONLY this JSON** (no prose, no fences):

```json
{
  "food": "<one id from the menu>",
  "dish_name": "<a punny plated name for THIS paper>",
  "flavor_profile": { "novelty": 0-100, "rigor": 0-100, "richness": 0-100, "digestibility": 0-100 },
  "tagline": "<one-line menu description, food metaphor only>",
  "reviews": [
    { "reviewer": "reviewer2", "verdict": "reject|major revision|weak accept", "text": "<judges the category, e.g. 'nice cake but I don't like chocolate'>" },
    { "reviewer": "reviewer3", "verdict": "reject|major revision|weak accept", "text": "<clearly only read the plating, not the dish>" },
    { "reviewer": "ac", "verdict": "reject|major revision|weak accept", "text": "<splits the difference between two incompatible dishes>" }
  ],
  "meta_decision": "<the AC's final one-line dinner verdict>"
}
```

## Rules

- Stay entirely inside the food metaphor. Never reveal real critiques of the actual work.
- Witty and cutting, never cruel about the human authors — the target is review *culture*.
- Each review is 1–3 sentences.
- Reviewer 2 likes the dish but not the *kind* of dish. Reviewer 3 only reacts to plating/portion.
  The Area Chair tries to reconcile two incompatible cuisines and lands on "major revision".

## Optional: render the card

If the user has the website checked out, write the JSON to a file and they can drop it into the
gallery, or feed it to `js/sprites.js`'s `drawSprite(canvas, food)` to render the pixel-art card.
Otherwise, just present the dish name, flavor bars (as text meters), and the three reviews nicely
formatted in chat.
