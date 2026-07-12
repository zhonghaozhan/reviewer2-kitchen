# Asset spec — hand-made pixel art for Reviewer 2's Kitchen

The site ships with procedural sprites. Any real pixel-art PNG you drop into `assets/`
**overrides** the procedural version everywhere (mini cards, plated scenes, PNG export).
Partial sets are fine — one great ramen is already an upgrade.

## How to install

1. Put files in `assets/dishes/<id>.png` and `assets/props/<id>.png` (ids below).
2. List what exists in `assets/manifest.json`:
   ```json
   { "dishes": ["ramen", "toast"], "props": ["chip"] }
   ```
3. Bump the `?v=` version (in `index.html` **and** the import specifiers in `js/*.js`).

## Global style guide (applies to every sprite)

- **Canvas**: dishes exactly **48×48 px**, props exactly **16×16 px** — or exact integer
  upscales (96, 144, 480…). Anything not integer-aligned goes blurry.
- **Background**: fully transparent (PNG with alpha). No drop shadow, no ground shadow —
  the scene compositor provides the table.
- **Outline**: 1px dark-navy **`#302848`** around the full silhouette (GBC style, closed
  corners). Interior detail lines in the same navy where needed.
- **Palette**: ≤ ~14 colors per sprite, warm GBC-adjacent saturation. House colors to
  harmonize with: red `#e04838`, gold `#f8b830`, blue `#3870c0`, green `#48d068`,
  cream `#f8f8f0`, panel gray `#e8e8e0`. Food colors free, but keep them warm.
- **No anti-aliasing, no gradients** — hard pixel edges only. Light dithering OK for shading.
- **Composition**: subject centered; keep a 2–4 px transparent margin on left/right/top;
  the dish's base should end ~4 px above the bottom edge (it gets seated onto a wooden
  table). Light source top-left. Steam/sparkle accents welcome if they stay inside the canvas.
- **Readability test**: must read instantly at 96×96 on-screen (2× scale).

An image-model prompt skeleton that works well:
> 48x48 pixel art sprite of [DESCRIPTION], Game Boy Color style, chunky 1px dark navy
> (#302848) outline, warm limited palette, hard pixels, no anti-aliasing, transparent
> background, centered, no text, no shadow

If the model outputs large "pixel-style" images, downscale to true 48×48 with
nearest-neighbor and clean up stray pixels.

## Dishes (48×48) — `assets/dishes/<id>.png`

| id | dish | visual notes |
|----|------|--------------|
| `ramen` | Tonkotsu ramen bowl | Deep navy bowl with a white wave band, golden broth, wavy noodles, soft-boiled egg half (gold yolk), nori sheet, chopsticks resting across the rim, 2 steam wisps |
| `chocolate_cake` | Slice of layered chocolate cake | Side view, 2 cream layers between dark sponge, fudge cap with drips, one red cherry with stem on top, on a small plate |
| `lasagna` | Lasagna slab | Side view showing alternating red sauce / gold cheese / pale pasta layers ×3, cheese dripping down the cut face, steam |
| `toast` | Buttered toast slice | Front view, two rounded bumps on top, golden crust border, melting butter pat with two drips, toasted dither at bottom |
| `instant_noodles` | Cup noodles | Tapered white cup, red label band with dashes, noodles peeking over the rim, fork standing in it, steam |
| `hotpot` | Divided (yuanyang) hotpot | Round metal pot from the side, interior split red broth / cream broth with floating bits, ear handles, small burner flame underneath, 3 steam wisps |
| `omakase` | Two nigiri on a slate | Salmon nigiri (orange with pale stripes) + tuna nigiri (deep red), white rice mounds, dark slate board, tiny wasabi dot |
| `fruitcake` | Dense fruitcake loaf | Domed loaf, white icing cap with drips, candied fruit studs (red/green/gold) all over, holly sprig on top, on a plate |
| `mystery_stew` | Bubbling cauldron | Squat dark cauldron on little feet, toxic-green surface with bubbles, one bone sticking out, rising bubbles and a floating golden "?" |
| `wedding_cake` | Three-tier wedding cake | White tiers with pink ribbon bands and scallop dots, heart topper, on a cake stand — ornate, slightly absurd |
| `donut` | Glazed ring donut | 3/4 view, pink glaze with wavy edge over golden dough, colorful sprinkles, visible hole |
| `boba` | Boba milk tea | Tall clear cup, milk-tea gradient (light top), dark pearls at the bottom **plus exactly one golden pearl**, domed lid, fat pink straw |
| `pourover` | Pour-over coffee | V60 cone with zigzag filter edge and red band, single drip falling, glass carafe below with coffee, steam |
| `lemon_tart` | Lemon tart | Side view, fluted golden crust, flat yellow curd top with glossy highlight, one standing lemon wheel garnish, mint sprig, on a plate |
| `molecular` | Molecular gastronomy plate | Wide white plate with inner rim ring, three tiny colored spheres (orange/green/red) with glints, a sauce swoosh, and a white foam cloud **hovering above the plate** |

## Props (16×16) — `assets/props/<id>.png`

Tiny table-dressing items composited beside the dish, chosen by paper keywords.

| id | prop | visual notes |
|----|------|--------------|
| `chip` | Microchip | Green PCB square, gold die in the center, silver legs on all sides |
| `flask` | Erlenmeyer flask | Glass cone, teal liquid lower half, tiny bubbles, short neck |
| `book` | Hardcover book | Blue cover, white page block on the right edge, red bookmark ribbon |
| `magnifier` | Magnifying glass | Blue ring, pale glass with a glint, wooden handle at 45° |
| `pencil` | Pencil | Classic yellow, diagonal, graphite tip lower-left, red eraser upper-right |

## Optional: whisk loading animation (4 frames, 48×48 each)

`assets/mixing/frame1.png` … `frame4.png` (not yet wired — say the word and I'll add the
loader). A balloon whisk (wood handle, silver wires) beating batter in a blue mixing bowl:
frames sway the whisk left / center / right / center, batter swirl rotates, one or two
splash droplets alternate sides.

## QA checklist before shipping an asset

- [ ] Exact 48×48 / 16×16 (or exact integer multiple) — check with `sips -g pixelWidth <f>`
- [ ] Transparent background (no white box)
- [ ] Navy `#302848` outline present and closed
- [ ] Reads clearly at 2× zoom-out
- [ ] Listed in `assets/manifest.json`, `?v=` bumped

## Scene assets (optional, recommended) — `assets/scene/`

These give result cards the "Your Year with ChatGPT" treatment. List in the manifest as
`"scene": ["bg", "frame"]`.

### `bg.png` — kitchen backdrop (aspect 78:60, e.g. 1248×960)

Replaces the procedural wood table AND the empty gray backdrop behind the dish.
- **Hard requirement**: a clean, uncluttered counter/table surface whose **top edge sits at
  exactly 73% of the image height** (the dish and props are composited standing on that line).
- Lower 27%: warm wooden counter, subtle plank texture, nothing on it.
- Upper 73%: cozy kitchen ambience at LOW contrast so the dish pops — e.g. a shelf with jars,
  a window with night sky and stars, hanging utensils. Keep the center third calm (the dish
  covers it). Same GBC palette family; can be fully opaque (no alpha needed).
- A couple of sparkles ✦ welcome.

### `frame.png` — ornate frame for the exported card (aspect ~59:46, e.g. 1180×920)

Drawn OVER the scene block in the PNG export, like the gold frames on ChatGPT's year-in-pixels
cards.
- Ornate gold pixel frame with corner curls/flourishes, border thickness ≈ 6% of width.
- **Center fully transparent** (real alpha) — only the border pixels are opaque.
- Navy #302848 outer keyline to match the house style.

## Variety pack — how the kitchen stops looking like a gacha machine

Perceived uniqueness is multiplicative: **dish variant × garnishes × props × background ×
frame × (built-in seed variance)**. Generate a few of each layer and no two cards match.
Manifest schema for everything below:

```json
{
  "dishes": [...], "props": [...],
  "variants": { "ramen": 3, "toast": 2 },
  "garnishes": ["herb", "chili", "lemon-wedge", "flag-pick", "sauce-dip", "candle"],
  "backgrounds": ["diner", "lab", "library", "workshop"],
  "frames": ["gold", "silver", "red"]
}
```

### Dish variants — `assets/dishes/<id>.2.png`, `<id>.3.png` (500×500 RGBA)

Only worth it for the high-traffic foods (arXiv is LLM-heavy): **ramen, instant_noodles,
boba, toast**. Same dish, meaningfully different plating — e.g. ramen: red lacquer bowl /
black bowl with gold rim; toast: jam instead of butter / stacked two slices. 2–3 total each.

### Garnishes — `assets/garnishes/<id>.png` (256×256 RGBA, reads at 48px)

Small table accents the compositor scatters beside/in front of the dish (up to 2, seed-picked).
Same style rules as props. Suggested set (any 6–10):
herb sprig · red chili · lemon wedge · tiny paper flag pick · soy/sauce dip bowl · lit candle ·
folded napkin · salt shaker · tiny Michelin-ish star badge · fortune cookie · price tag ·
single dumpling side

### Backgrounds — `assets/backgrounds/<id>.png` (1248×960, opaque)

Same rules as `scene/bg.png` (counter top edge at exactly **73% height**, calm center,
low contrast). The compositor picks by the paper's DOMAIN, so the room itself is a joke
that lands:
| id | room | picked for |
|----|------|-----------|
| `diner` | late-night ramen-shop counter, hanging lanterns | LLM / agents / NLP papers |
| `lab` | lab bench backdrop, shelves of glassware | bio / chem / medical papers |
| `library` | wooden shelves, ladder, warm lamps | theory / math / surveys |
| `workshop` | pegboard with tools, server rack glow | systems / hardware papers |

Papers matching none get a seed-picked room — still varied, never cloned.

### Frames — `assets/frames/<id>.png` (1180×920, transparent center)

Drawn over the exported card's scene, **matched to the verdict**:
`gold` (ornate, celebratory) for accepts · `silver` (clean, respectable) for major revision ·
`red` (slightly askew or stamp-cornered) for rejects.
