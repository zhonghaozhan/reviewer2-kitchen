# 🍰 Reviewer 2's Kitchen

**Live: https://zhonghaozhan.github.io/reviewer2-kitchen/** · [中文](README.zh.md)

> Peer review is like baking a chocolate cake and having a reviewer tell you they don't like
> chocolate, so you should have made lasagna. This is a toy that reimagines any paper as a
> **dish of food** and lets a panel of mean reviewers roast it — using only food analogies.

<p align="center">
  <img src="docs/screenshots/card-en-export.png" width="560" alt="An exported roast card: ramen in a workshop, three reviews, one busy Area Chair" />
</p>

A single-page, **fully static** site. No backend, no accounts, no database. Two things it does:

1. **The Hall of Rejected Classics** — a pre-generated gallery of real papers/projects that were
   rejected before becoming famous (Homebrew, the World Wide Web, word2vec, Higgs, Akerlof…).
   The mean reviews are invented food satire; **every rejection story is real and linked to a source.**
2. **Taste-test your own paper** — paste a title + abstract (or pull a public paper from arXiv) and
   your own LLM plates it as a dish and roasts it.

## Why there's no server AND no key box (the trust problem, solved by subtraction)

The public site never asks for anything:

- **The roast is cooked in your browser** by the "House-Blend" engine (`js/kitchen.js`):
  keyword extraction + deterministic scoring + a template pantry. No AI call, no network, no
  account, no API key box. A public page asking for API keys reads as phishing — so we simply
  don't have one.
- Nothing you type leaves the page. Pull any **public** paper from arXiv, or paste an abstract;
  either way there is no server on our side to log it.

Want a personalized, actually-read-your-abstract roast? Two self-serve paths, both local:

1. **Agent skill** (`skill/reviewer2-kitchen/`) — an [Agent Skills](https://agentskills.io)-format
   skill: your own agent (Claude Code or any skill-compatible agent) roasts a local PDF and
   emits the same card JSON. No key ever touches a webpage.
2. **Self-host** — run the repo locally (`python3 -m http.server`); on `localhost` an optional
   BYOK panel appears (Anthropic/OpenAI, browser-direct, key in `localStorage` only). This mode
   exists only on your own machine, by design.

## Run locally

```bash
cd reviewer2-kitchen
python3 -m http.server 8731
# open http://localhost:8731
```

That's it — no build step, no dependencies. It's plain HTML/CSS/ES modules.

## Deploy (GitHub Pages)

Push the `reviewer2-kitchen/` contents to a repo and enable Pages (serve from root or `/docs`).
Because everything is static and keys are client-side, there is nothing else to configure.

## Project layout

```
reviewer2-kitchen/
├── index.html         # the whole UI
├── styles.css
├── js/
│   ├── app.js         # wiring, rendering, history, PNG export, share links
│   ├── sprites.js     # 15 procedural 48×48 food sprites + keyword props + scene compositor
│   ├── kitchen.js     # the House-Blend engine: keyless, deterministic, client-only roasts
│   ├── prompt.js      # the LLM prompt + JSON schema + tolerant parser (self-host mode)
│   ├── gallery.js     # the fact-checked "rejected classics" data
│   └── api.js         # BYOK clients (localhost only) + arXiv lookup
└── skill/             # an agent skill (open SKILL.md format) for roasting a local PDF
```

## How the food is drawn

The LLM never generates images. It only returns **structured JSON** — which food from a fixed menu,
a flavor profile, and the reviews. The front-end composes the card from a **48×48 pixel-art sprite
library** (`js/sprites.js`) drawn in a GBC-handheld style: warm paper page, shared dark-navy ink
outline, dialogue-window cards with chunky double borders and hard offset shadows, segmented
HP-style flavor meters, and Press Start 2P / DotGothic16 pixel type. Sprites are authored as small
draw programs (rects/ellipses/dither onto an index grid, then an auto-outline pass) rather than
hand-typed char grids — that keeps 48×48 art symmetric and easy to edit. This keeps it cheap, fast,
and stylistically consistent, and the output is fully controllable (image models tend to mangle
pixel art).

## Honesty policy

The reviewers are fictional. **The rejections are historical**, each with a source link. Where a
popular version of a story is embellished, we use the sober version:

- **Fermi** — the "too remote from reality" rejection is real; we do *not* claim Nature ever
  "apologized," which his biographer disputes.
- **Kalman** — softened to "published in a mechanical-engineering journal amid EE-community
  skepticism"; the vivid "it cannot possibly be true" referee quote is anecdotal.
- **Homebrew** — the "90%" is Max Howell's own rhetorical figure in his tweet, quoted as his words.
- **Google/Excite** — the documented, self-confirmed case (~$1M → $750K, George Bell) — not the
  weaker AltaVista/Yahoo retellings.
- The widely repeated "SIFT was rejected many times" story was **cut** — no primary source supports it.

## Sharing & history

- **⬇ PNG** — every card exports as a self-contained trainer-card image, drawn pixel-by-pixel on a
  canvas (no html2canvas, no server).
- **🔗 Copy link** — the full result is base64url-encoded into the URL hash, so a share link
  reproduces the exact card on any visitor's machine with zero storage.
- **Your roasts** — results are kept in this browser's `localStorage` (last 24) and shown as a
  collection gallery. Clear anytime; nothing ever leaves the machine.

The front page stays sparse on purpose: three featured classics, the rest folded into a dropdown,
and detail views open as game-style dialogue modals.

## Roadmap / next

- A few more sprites + reviewer personas.
- Optional OG-image endpoint-free previews (pre-rendered PNGs for the featured classics).
- i18n (中文 UI toggle, AttentionOS-style).
