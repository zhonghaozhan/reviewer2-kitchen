// 48×48 pixel-art food sprites, GBC-handheld style (AttentionOS look):
// shared dark-navy ink outline, warm saturated palettes, drawn procedurally
// into an index grid then rendered on <canvas> with image-rendering: pixelated.
//
// Grid cells hold palette indices; 0 = transparent, and the auto-outline pass
// wraps every silhouette in ink. Each food is a small draw program — this keeps
// 48×48 art symmetric and editable, which hand-typed char grids are not.

const S = 48;
export const INK = '#302848';

// ---------- tiny raster helpers (grids are square, any size) ----------
function blank(n = S) { return Array.from({ length: n }, () => new Array(n).fill(0)); }
function px(g, x, y, c) { const n = g.length; if (x >= 0 && x < n && y >= 0 && y < n) g[y][x] = c; }
function rect(g, x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(g, i, j, c); }
function hrow(g, x1, x2, y, c) { for (let i = x1; i <= x2; i++) px(g, i, y, c); }
function vcol(g, x, y1, y2, c) { for (let j = y1; j <= y2; j++) px(g, x, j, c); }
function ellipse(g, cx, cy, rx, ry, c, yMin = -1e9, yMax = 1e9) {
  for (let dy = -ry; dy <= ry; dy++) {
    const y = cy + dy;
    if (y < yMin || y > yMax) continue;
    const t = 1 - (dy * dy) / (ry * ry);
    if (t < 0) continue;
    const dx = Math.floor(rx * Math.sqrt(t) + 0.5);
    for (let x = cx - dx; x <= cx + dx; x++) px(g, x, y, c);
  }
}
function circle(g, cx, cy, r, c) { ellipse(g, cx, cy, r, r, c); }
function dither(g, x, y, w, h, c, parity = 0) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++)
    if ((i + j) % 2 === parity && g[j][i] !== 0) px(g, i, j, c);
}
// Wrap every silhouette in a 1px ink outline (8-neighbour, so corners close).
function outline(g) {
  const n = g.length;
  const src = g.map((r) => r.slice());
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (src[y][x] !== 0) continue;
    let touch = false;
    for (let dy = -1; dy <= 1 && !touch; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = y + dy, i = x + dx;
      if (i < 0 || i >= n || j < 0 || j >= n) continue;
      if (src[j][i] !== 0 && src[j][i] !== 1) { touch = true; break; }
    }
    if (touch) g[y][x] = 1;
  }
}
function steam(g, cx, top, c) {
  vcol(g, cx, top + 3, top + 4, c);   // two soft offset dashes, not a zigzag bolt
  vcol(g, cx + 1, top, top + 1, c);
}

// ---------- the foods ----------
// Each entry: name, vibe (used in the LLM menu), palette (index → hex; 1 = ink),
// and draw(g, P) where P are palette indices for readability.

const FOODS = {
  toast: {
    name: 'Plain Buttered Toast',
    vibe: 'Incremental. Reliable. +0.3% over the previous slice of bread.',
    palette: [null, INK, '#c88a4a', '#f0d9a8', '#f8d030', '#fff3c4', '#a86a30'],
    draw(g) {
      ellipse(g, 17, 15, 9, 7, 2); ellipse(g, 31, 15, 9, 7, 2);
      rect(g, 8, 14, 32, 26, 2);
      ellipse(g, 17, 15, 6, 4, 3); ellipse(g, 31, 15, 6, 4, 3);
      rect(g, 11, 15, 26, 22, 3);
      dither(g, 11, 32, 26, 5, 6, 0);            // lower crumb shading
      rect(g, 20, 20, 9, 6, 4);                   // butter pat
      vcol(g, 22, 26, 30, 4); vcol(g, 27, 26, 28, 4);
      rect(g, 21, 21, 3, 2, 5);                   // butter shine
      steam(g, 15, 2, 3); steam(g, 33, 3, 3);
    },
  },

  chocolate_cake: {
    name: 'Chocolate Cake',
    vibe: 'A solid, classic contribution. Exactly what was ordered — by everyone except Reviewer 2.',
    palette: [null, INK, '#5a3a28', '#8a5a35', '#f5e0c0', '#e04838', '#3a7a3c', '#d0d0c8', '#7a4a28'],
    draw(g) {
      rect(g, 12, 18, 24, 20, 3);                 // cake body
      hrow(g, 12, 35, 24, 4); hrow(g, 12, 35, 25, 4);
      hrow(g, 12, 35, 31, 4); hrow(g, 12, 35, 32, 4);
      rect(g, 11, 13, 26, 5, 2);                  // frosting cap
      vcol(g, 14, 18, 21, 2); vcol(g, 20, 18, 23, 2);   // drips
      vcol(g, 27, 18, 20, 2); vcol(g, 33, 18, 22, 2);
      dither(g, 12, 33, 24, 5, 8, 1);
      circle(g, 24, 9, 3, 5); px(g, 23, 8, 5); px(g, 22, 8, 4);   // cherry + shine
      px(g, 24, 5, 6); px(g, 25, 4, 6);                            // stem
      hrow(g, 8, 40, 39, 7); hrow(g, 10, 38, 40, 7);               // plate
    },
  },

  lasagna: {
    name: 'Lasagna',
    vibe: 'Layered, gated, rich. What Reviewer 2 always claims to want.',
    palette: [null, INK, '#c1272d', '#f6c445', '#f0e0b8', '#8a4a28', '#d0d0c8', '#a01f24'],
    draw(g) {
      const x = 10, w = 28;
      rect(g, x, 14, w, 4, 2); dither(g, x, 14, w, 2, 7, 0);   // sauce top
      rect(g, x, 18, w, 3, 3);                                  // cheese
      rect(g, x, 21, w, 4, 4);                                  // pasta
      rect(g, x, 25, w, 3, 5);                                  // meat
      rect(g, x, 28, w, 3, 3);
      rect(g, x, 31, w, 4, 4);
      rect(g, x, 35, w, 3, 2); dither(g, x, 35, w, 3, 7, 1);
      vcol(g, x, 18, 20, 3); vcol(g, x + w - 1, 19, 21, 3);     // cheese drips
      vcol(g, x + 4, 18, 21, 3); vcol(g, x + w - 5, 18, 22, 3);
      steam(g, 16, 4, 6); steam(g, 30, 3, 6);
      hrow(g, 6, 42, 39, 6); hrow(g, 8, 40, 40, 6);             // plate
    },
  },

  ramen: {
    name: 'Tonkotsu Ramen',
    vibe: 'One deep idea, simmered for 48 hours. Depth over breadth.',
    palette: [null, INK, '#3b4a72', '#e8b04b', '#f0c060', '#fafafa', '#f8d030', '#2c5530', '#e04838', '#c88a4a', '#5a6a92'],
    draw(g) {
      // chopsticks resting across
      for (let i = 0; i <= 26; i++) { px(g, 10 + i, 9 + Math.floor(i / 9), 9); px(g, 12 + i, 7 + Math.floor(i / 9), 9); }
      ellipse(g, 24, 20, 16, 5, 3);               // broth
      // noodle waves
      for (let i = -12; i <= 12; i += 4) { hrow(g, 24 + i - 1, 24 + i + 1, 20, 4); hrow(g, 24 + i, 24 + i + 2, 22, 4); }
      ellipse(g, 31, 18, 4, 3, 5); ellipse(g, 31, 18, 2, 1, 6); // egg + yolk
      rect(g, 13, 12, 5, 8, 7);                                  // nori
      px(g, 20, 18, 8); px(g, 27, 21, 8); px(g, 22, 21, 7); px(g, 26, 17, 7); // naruto/scallion
      // bowl
      ellipse(g, 24, 27, 16, 9, 2, 23, 36);
      hrow(g, 12, 36, 28, 5); hrow(g, 13, 35, 29, 5);           // white wave band
      px(g, 14, 30, 5); px(g, 18, 30, 5); px(g, 24, 30, 5); px(g, 30, 30, 5); px(g, 34, 30, 5);
      dither(g, 10, 31, 28, 5, 10, 0);
      rect(g, 19, 37, 10, 3, 2); hrow(g, 18, 30, 39, 10);       // foot
      steam(g, 20, 0, 5); steam(g, 28, 1, 5);
    },
  },

  instant_noodles: {
    name: 'Instant Cup Noodles',
    vibe: 'Three minutes from idea to arXiv. Technically food.',
    palette: [null, INK, '#f0ede0', '#e04838', '#f0c060', '#d8d2c4', '#c0c0c8', '#f8f8f0'],
    draw(g) {
      // cup (tapered)
      for (let y = 14; y <= 40; y++) {
        const inset = Math.floor((y - 14) / 7);
        hrow(g, 14 + inset, 34 - inset, y, 2);
      }
      rect(g, 14, 19, 21, 5, 3);                                // red band
      hrow(g, 16, 18, 21, 7); hrow(g, 21, 23, 21, 7); hrow(g, 26, 28, 21, 7); // dashes
      dither(g, 15, 30, 18, 9, 5, 0);
      // noodles peeking
      for (let i = 15; i <= 33; i += 2) px(g, i, 13, 4);
      hrow(g, 15, 33, 12, 4);
      hrow(g, 14, 34, 11, 5);                                   // cup rim lip
      // fork (three tines + handle)
      vcol(g, 18, 2, 5, 6); vcol(g, 20, 2, 5, 6); vcol(g, 22, 2, 5, 6);
      hrow(g, 18, 22, 6, 6); vcol(g, 20, 7, 11, 6);
      steam(g, 25, 2, 5);
    },
  },

  hotpot: {
    name: 'Everything Hotpot',
    vibe: 'Six modules, four losses, two encoders. Just throw it all in the broth.',
    palette: [null, INK, '#c0c0c8', '#d84030', '#f0e0c0', '#fafafa', '#3a7a3c', '#f8b830', '#8a8a94', '#e04838'],
    draw(g) {
      rect(g, 9, 20, 30, 3, 8);                                 // rim
      ellipse(g, 24, 29, 14, 8, 2, 23, 37);                     // rounded pot belly
      // broth windows, clipped to the belly silhouette
      for (let y = 23; y <= 29; y++) for (let x = 10; x <= 38; x++)
        if (g[y][x] === 2) g[y][x] = x < 24 ? 3 : 4;
      vcol(g, 23, 22, 29, 1); vcol(g, 24, 22, 29, 1);           // divider (yuanyang)
      px(g, 15, 24, 5); px(g, 19, 26, 7); px(g, 14, 27, 7);     // tofu / corn (red side)
      px(g, 27, 25, 9); px(g, 31, 24, 6); px(g, 33, 27, 9);     // goji / greens (white side)
      rect(g, 7, 25, 4, 3, 2); rect(g, 37, 25, 4, 3, 2);        // ear handles on the belly
      rect(g, 17, 38, 14, 2, 8);                                // burner stand
      px(g, 24, 41, 7); hrow(g, 23, 25, 42, 7); hrow(g, 21, 27, 43, 9); // clean flame
      steam(g, 16, 12, 5); steam(g, 24, 10, 5); steam(g, 32, 13, 5);
    },
  },

  omakase: {
    name: 'Omakase Nigiri',
    vibe: 'Minimal, precise, no substitutions. A theory paper. Trust the chef.',
    palette: [null, INK, '#3a3a44', '#fafafa', '#f08050', '#f8b090', '#e04838', '#a01f24', '#55555f', '#3a7a3c', '#e0e0e8'],
    draw(g) {
      rect(g, 6, 32, 36, 6, 2); hrow(g, 6, 41, 32, 8);          // slate board
      // salmon nigiri
      ellipse(g, 16, 29, 7, 4, 3); dither(g, 10, 29, 13, 4, 10, 0);
      rect(g, 8, 22, 16, 5, 4);
      hrow(g, 10, 14, 23, 5); hrow(g, 15, 19, 25, 5); hrow(g, 18, 22, 24, 5);
      px(g, 8, 27, 4); px(g, 23, 27, 4);                        // drape
      // tuna nigiri
      ellipse(g, 33, 29, 7, 4, 3); dither(g, 27, 29, 13, 4, 10, 1);
      rect(g, 25, 22, 16, 5, 6);
      hrow(g, 28, 33, 24, 7); hrow(g, 34, 38, 23, 7);
      px(g, 25, 27, 6); px(g, 40, 27, 6);
      px(g, 23, 35, 9); px(g, 24, 34, 9);                       // wasabi
    },
  },

  fruitcake: {
    name: 'Dense Fruitcake',
    vibe: 'A 47-page survey. Everyone cites it, nobody finishes it.',
    palette: [null, INK, '#7a4a28', '#fafafa', '#e04838', '#3a7a3c', '#f8b830', '#5a3a20', '#d0d0c8'],
    draw(g) {
      ellipse(g, 24, 22, 14, 6, 2);                             // dome
      rect(g, 10, 22, 28, 16, 2);
      ellipse(g, 24, 21, 13, 5, 3, 14, 20);                     // icing cap
      vcol(g, 13, 20, 24, 3); vcol(g, 19, 21, 26, 3);           // icing drips
      vcol(g, 27, 21, 25, 3); vcol(g, 34, 20, 23, 3);
      // candied fruit studs
      const bits = [[14, 28, 4], [19, 31, 5], [24, 27, 6], [29, 32, 4], [33, 28, 5], [16, 34, 6], [26, 35, 4], [31, 25, 6], [21, 24, 4]];
      for (const [x, y, c] of bits) { px(g, x, y, c); px(g, x + 1, y, c); px(g, x, y + 1, c); }
      dither(g, 10, 34, 28, 4, 7, 0);
      px(g, 23, 15, 5); px(g, 25, 15, 5); px(g, 24, 16, 4);     // holly on top
      hrow(g, 7, 41, 39, 8); hrow(g, 9, 39, 40, 8);             // plate
    },
  },

  mystery_stew: {
    name: 'Mystery Stew',
    vibe: 'The methods section is a black box. Something is bubbling. Do not ask what.',
    palette: [null, INK, '#4a4a56', '#6a9a40', '#8fbc5a', '#486a2c', '#fafafa', '#f8b830', '#33333d'],
    draw(g) {
      rect(g, 9, 18, 30, 4, 8);                                 // rim
      ellipse(g, 24, 30, 15, 10, 2, 22, 40);                    // cauldron belly
      dither(g, 10, 32, 28, 6, 1, 0);
      ellipse(g, 24, 20, 13, 3, 3);                             // stew surface
      px(g, 18, 19, 4); px(g, 27, 20, 4); px(g, 31, 19, 4);     // surface bubbles
      px(g, 21, 21, 5); px(g, 25, 19, 5);
      // bone poking out
      rect(g, 29, 14, 2, 5, 6); px(g, 28, 13, 6); px(g, 31, 13, 6);
      rect(g, 12, 40, 4, 3, 8); rect(g, 22, 41, 4, 2, 8); rect(g, 32, 40, 4, 3, 8); // feet
      circle(g, 14, 12, 1, 4); circle(g, 33, 8, 1, 4); px(g, 20, 7, 4);             // rising bubbles
      // gold "?" floating above
      hrow(g, 21, 24, 2, 7); px(g, 25, 3, 7); px(g, 25, 4, 7);
      px(g, 24, 5, 7); px(g, 23, 6, 7); px(g, 23, 8, 7);
    },
  },

  wedding_cake: {
    name: 'Five-Tier Wedding Cake',
    vibe: 'Over-engineered tour de force. Gorgeous. Nobody can reproduce it.',
    palette: [null, INK, '#fafafa', '#e0e0e8', '#f2b8c6', '#f8b830', '#e04838', '#d0d0c8'],
    draw(g) {
      rect(g, 10, 32, 28, 8, 2); dither(g, 30, 32, 8, 8, 3, 0); // bottom tier
      rect(g, 15, 24, 18, 8, 2); dither(g, 27, 24, 6, 8, 3, 0);
      rect(g, 19, 16, 10, 8, 2); dither(g, 25, 16, 4, 8, 3, 0); // top tier
      for (let i = 11; i <= 36; i += 4) px(g, i, 32, 4);        // scallops
      for (let i = 16; i <= 32; i += 4) px(g, i, 24, 4);
      for (let i = 20; i <= 28; i += 4) px(g, i, 16, 4);
      hrow(g, 10, 37, 38, 4); hrow(g, 15, 32, 30, 4); hrow(g, 19, 28, 22, 4); // ribbons
      px(g, 23, 12, 6); px(g, 25, 12, 6);                       // heart topper
      hrow(g, 23, 25, 13, 6); px(g, 24, 14, 6);
      hrow(g, 8, 40, 40, 7); rect(g, 22, 41, 4, 3, 7); hrow(g, 18, 30, 44, 7); // stand
    },
  },

  donut: {
    name: 'Glazed Ring Donut',
    vibe: 'A perfect cycle. Ends exactly where it began — and that is the point.',
    palette: [null, INK, '#d89040', '#f080a8', '#fafafa', '#f8b830', '#4ecdc4', '#e04838', '#b06a28'],
    draw(g) {
      ellipse(g, 24, 26, 15, 12, 2);                            // dough
      dither(g, 10, 32, 28, 6, 8, 0);
      // glaze with wavy lower edge
      const wave = [0, 2, 4, 2, 0, 3, 5, 3, 0, 2, 4, 2, 0, 3, 5, 3];
      for (let x = 9; x <= 39; x++) {
        const cut = 29 + wave[(x - 9) % wave.length] - 2;
        for (let y = 15; y <= cut; y++) {
          const dx = (x - 24) / 15, dy = (y - 26) / 12;
          if (dx * dx + dy * dy <= 1) px(g, x, y, 3);
        }
      }
      ellipse(g, 24, 26, 5, 4, 0);                              // hole (outline pass rings it)
      // sprinkles
      const spr = [[15, 20, 4], [20, 17, 5], [28, 18, 6], [33, 21, 4], [18, 24, 6], [30, 24, 5], [24, 20, 7], [13, 25, 5], [35, 26, 7]];
      for (const [x, y, c] of spr) { px(g, x, y, c); px(g, x + 1, y, c); }
    },
  },

  boba: {
    name: 'Boba Milk Tea',
    vibe: 'The whole cup exists to justify the pearls at the bottom.',
    palette: [null, INK, '#f0f0f4', '#d0a068', '#e8cfa8', '#3a2c20', '#f8b830', '#f06090'],
    draw(g) {
      // straw (behind lid)
      for (let i = 0; i < 16; i++) { px(g, 31 - Math.floor(i / 4), 2 + i, 7); px(g, 32 - Math.floor(i / 4), 2 + i, 7); }
      ellipse(g, 24, 12, 11, 3, 2);                             // dome lid
      // tapered cup of tea
      for (let y = 15; y <= 40; y++) {
        const inset = Math.floor((y - 15) / 9);
        hrow(g, 15 + inset, 33 - inset, y, 3);
      }
      rect(g, 15, 15, 19, 6, 4); dither(g, 15, 21, 19, 3, 4, 0); // milk crown blend
      vcol(g, 17, 17, 36, 2);                                    // cup shine
      // pearls
      const pearls = [[19, 34], [23, 35], [27, 34], [31, 35], [21, 38], [25, 38], [29, 38], [18, 37]];
      for (const [x, y] of pearls) { px(g, x, y, 5); px(g, x + 1, y, 5); px(g, x, y + 1, 5); px(g, x + 1, y + 1, 5); }
      px(g, 26, 36, 6); px(g, 27, 36, 6); px(g, 26, 37, 6); px(g, 27, 37, 6); // the golden pearl
    },
  },

  pourover: {
    name: 'Pour-Over Coffee',
    vibe: 'Filters the noise. Keeps the signal. Best served optimal.',
    palette: [null, INK, '#fafafa', '#e04838', '#5a3220', '#cfe0ea', '#d0d0c8', '#f8f8f0', '#8a5a35'],
    draw(g) {
      // filter zigzag + cone
      for (let i = 12; i <= 36; i += 4) { px(g, i, 7, 7); px(g, i + 1, 6, 7); px(g, i + 2, 7, 7); }
      for (let y = 8; y <= 20; y++) {
        const inset = Math.floor((y - 8) * 0.85);
        hrow(g, 12 + inset, 36 - inset, y, 2);
      }
      hrow(g, 13, 35, 10, 3); hrow(g, 15, 33, 11, 3);           // red V60 band
      vcol(g, 24, 21, 25, 4); px(g, 24, 23, 8);                 // drip
      // carafe
      rect(g, 13, 26, 22, 14, 5); vcol(g, 16, 28, 37, 2);       // glass + shine
      rect(g, 15, 33, 18, 6, 4); dither(g, 15, 33, 18, 2, 8, 0);// coffee
      rect(g, 36, 29, 3, 7, 5); px(g, 38, 28, 5); px(g, 38, 36, 5); // handle
      hrow(g, 12, 36, 40, 6);
      steam(g, 9, 0, 6); steam(g, 39, 1, 6);
    },
  },

  lemon_tart: {
    name: 'Lemon Tart',
    vibe: 'Made entirely of lemons the market could not tell were bad.',
    palette: [null, INK, '#d8a050', '#f8d030', '#fce890', '#b07830', '#fafafa', '#3a7a3c', '#d0d0c8'],
    draw(g) {
      // fluted crust dish (side view, tapering in toward the base)
      for (let y = 27; y <= 35; y++) {
        const inset = Math.floor((y - 27) / 3);
        hrow(g, 10 + inset, 38 - inset, y, 2);
      }
      for (let x = 12; x <= 36; x += 3) vcol(g, x, 28, 34, 5);  // flute ridges
      rect(g, 10, 24, 29, 3, 3);                                // curd layer
      hrow(g, 11, 37, 23, 3);
      dither(g, 11, 23, 12, 3, 4, 0);                           // glossy highlight
      // standing lemon wheel garnish
      circle(g, 30, 17, 6, 5);                                  // rind
      circle(g, 30, 17, 4, 6);                                  // flesh
      vcol(g, 30, 14, 20, 3); hrow(g, 27, 33, 17, 3);           // segments
      px(g, 30, 17, 6);
      px(g, 17, 20, 7); px(g, 18, 19, 7); px(g, 19, 20, 7);     // mint sprig
      hrow(g, 7, 41, 37, 8); hrow(g, 9, 39, 38, 8);             // plate
    },
  },

  molecular: {
    name: 'Molecular Gastronomy',
    vibe: 'Three spheres and a foam. Too remote from reality to be of interest to your stomach.',
    palette: [null, INK, '#fafafa', '#f08050', '#3a7a3c', '#e04838', '#e0e0e8', '#f8b830', '#d0f0f8'],
    draw(g) {
      ellipse(g, 24, 33, 18, 7, 2);                             // plate
      ellipse(g, 24, 32, 14, 5, 6); ellipse(g, 24, 32, 13, 4, 2); // inner rim ring
      // sauce swoosh
      for (let i = 0; i <= 16; i++) px(g, 14 + i, 33 - Math.floor(Math.sin(i / 4) * 2), 7);
      circle(g, 15, 29, 3, 3); px(g, 14, 28, 2);                // sphere 1 + glint
      circle(g, 24, 27, 2, 4); px(g, 23, 26, 2);                // sphere 2
      circle(g, 32, 29, 3, 5); px(g, 31, 28, 2);                // sphere 3
      // the foam (dithered cloud, hovering — too remote from reality)
      ellipse(g, 20, 17, 7, 4, 8); ellipse(g, 27, 15, 5, 3, 8);
      dither(g, 12, 12, 22, 9, 2, 0);
      px(g, 36, 10, 8); px(g, 39, 14, 8); px(g, 12, 8, 8);      // escaping wisps
    },
  },
};

// ---------- public API (same shape the app already uses) ----------
export const SPRITES = {};
for (const [id, f] of Object.entries(FOODS)) {
  SPRITES[id] = { name: f.name, vibe: f.vibe };
}

const gridCache = {};
function gridFor(id) {
  if (!gridCache[id]) {
    const f = FOODS[id] || FOODS.mystery_stew;
    const g = blank();
    f.draw(g);
    outline(g);
    gridCache[id] = g;
  }
  return gridCache[id];
}

function blitGrid(ctx, g, palette, ox, oy, scale) {
  const n = g.length;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = g[y][x];
    if (!v) continue;
    ctx.fillStyle = palette[v] || INK;
    ctx.fillRect((ox + x) * scale, (oy + y) * scale, scale, scale);
  }
}

export function drawSprite(canvas, spriteId, scale = 3, seed = 0) {
  const id = FOODS[spriteId] ? spriteId : 'mystery_stew';
  const f = FOODS[id];
  canvas.width = S * scale;
  canvas.height = S * scale;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // same seeded variant pick as the scene, so thumbnails match their card
  const pool = [dishImages[id], ...(variantImages[id] || [])].filter(Boolean);
  const img = pool.length ? pool[(seed >>> 9) % pool.length] : null;
  if (img) {
    ctx.imageSmoothingEnabled = true;   // hi-res art: smooth downscale, no aliasing
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, S * scale, S * scale);
  } else {
    blitGrid(ctx, gridFor(id), f.palette, 0, 0, scale);
  }
  // corner accent: the SAME garnish the scene seats beside this dish (same salt),
  // so thumbnails stop colliding (variants × garnishes) and still match their card
  const gIds = Object.keys(garnishImages);
  if (gIds.length && img) {
    const g = garnishImages[gIds[(seed >>> (2 * 3)) % gIds.length]];
    if (g) ctx.drawImage(g, (S - 20) * scale, (S - 20) * scale, 19 * scale, 19 * scale);
  }
  return SPRITES[id];
}

// ---------- keyword props (16×16), composited around the dish ----------
const PROPS = {
  chip: {   // compute / hardware / neural nets
    palette: [null, INK, '#3a7a3c', '#7ec850', '#f8b830', '#c0c0c8'],
    draw(g) {
      rect(g, 3, 3, 10, 10, 2);
      rect(g, 5, 5, 6, 6, 3);
      rect(g, 7, 7, 2, 2, 4);
      for (let i = 4; i <= 12; i += 3) { px(g, i, 2, 5); px(g, i, 13, 5); px(g, 2, i, 5); px(g, 13, i, 5); }
    },
  },
  flask: {  // bio / chem / medicine
    palette: [null, INK, '#e8f4f8', '#4ecdc4', '#2ea89e', '#c0c0c8'],
    draw(g) {
      rect(g, 7, 1, 2, 5, 2);
      for (let y = 6; y <= 13; y++) {
        const w = Math.min(5, y - 4);
        hrow(g, 8 - w, 7 + w, y, y > 9 ? 3 : 2);
      }
      px(g, 6, 11, 4); px(g, 9, 12, 4);
    },
  },
  book: {   // theory / survey / datasets
    palette: [null, INK, '#3870c0', '#f8f8f0', '#e04838', '#2a549a'],
    draw(g) {
      rect(g, 3, 2, 10, 12, 2);
      rect(g, 11, 2, 2, 12, 5);
      rect(g, 4, 3, 7, 10, 3);
      vcol(g, 9, 2, 5, 4);
      hrow(g, 5, 9, 6, 2); hrow(g, 5, 9, 9, 2);
    },
  },
  magnifier: { // vision / search / interpretability
    palette: [null, INK, '#3870c0', '#d0f0f8', '#8a5a35'],
    draw(g) {
      circle(g, 6, 6, 4, 2);
      circle(g, 6, 6, 2, 3);
      px(g, 5, 5, 3); px(g, 4, 5, 3);
      for (let i = 0; i < 5; i++) { px(g, 9 + i, 9 + i, 4); px(g, 10 + i, 9 + i, 4); }
    },
  },
  pencil: { // the default: someone wrote a paper
    palette: [null, INK, '#f8b830', '#e04838', '#f0d9a8', '#55555f'],
    draw(g) {
      for (let i = 0; i < 8; i++) { px(g, 3 + i, 12 - i, 2); px(g, 4 + i, 12 - i, 2); }
      px(g, 2, 13, 4); px(g, 3, 13, 5);
      px(g, 11, 3, 3); px(g, 12, 3, 3); px(g, 12, 4, 3);
    },
  },
};
const propCache = {};
function propGridFor(id) {
  if (!propCache[id]) {
    const p = PROPS[id] || PROPS.pencil;
    const g = blank(16);
    p.draw(g);
    outline(g);
    propCache[id] = g;
  }
  return propCache[id];
}

// Map paper keywords to at most two props, so the plate feels composed for THIS paper.
export function propsForText(text) {
  const rules = [
    [/chip|gpu|hardware|efficien|neural|transformer|llm|language model|network|compute/i, 'chip'],
    [/bio|protein|chem|drug|molecul|cell|medic|clinic|gene/i, 'flask'],
    [/theor|proof|survey|review|corpus|dataset|benchmark|taxonomy/i, 'book'],
    [/vision|image|video|detect|search|retriev|interpret|attention|segment/i, 'magnifier'],
  ];
  const hits = [];
  for (const [re, id] of rules) if (re.test(text) && !hits.includes(id)) hits.push(id);
  if (hits.length < 2) hits.push('pencil');
  return hits.slice(0, 2);
}

// Backgrounds carry meaning: the paper's domain picks the room it is served in.
const BG_RULES = [
  [/bio|protein|chem|drug|molecul|cell|medic|clinic|gene/i, 'lab'],
  [/theor|proof|theorem|survey|corpus|math|bound/i, 'library'],
  [/reinforcement|embodied|robot|exploration|game/i, 'beach'],
  [/benchmark|state.?of.?the.?art|outperform|leaderboard/i, 'steakhouse'],
  [/llm|language model|agent|prompt|gpt|dialogue/i, 'diner'],
  [/hardware|gpu|system|network|distributed|compil/i, 'workshop'],
];
export function bgForText(text) {
  for (const [re, id] of BG_RULES) if (re.test(text)) return id;
  return null;
}
// tiny deterministic hash for scene variance
export function sceneSeed(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// ---------- the plated scene: wood table + sparkles + dish + keyword props ----------
const SCENE_W = 78, SCENE_H = 60;
export function drawScene(canvas, foodId, propIds = [], scale = 3, seed = 0, bgHint = null, frameId = null) {
  const id = FOODS[foodId] ? foodId : 'mystery_stew';
  const f = FOODS[id];
  canvas.width = SCENE_W * scale;
  canvas.height = SCENE_H * scale;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const P = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x * scale, y * scale, scale, scale); };
  const pickN = (arr, salt) => arr.length ? arr[(seed >>> (salt * 3)) % arr.length] : null;

  // background: domain hint first, else seed-pick among loaded, else legacy single bg
  const loadedBgs = Object.keys(bgImages);
  const bgImg = (bgHint && bgImages[bgHint]) || (loadedBgs.length ? bgImages[pickN(loadedBgs, 7)] : sceneImages.bg);
  if (bgImg) {
    // hand-made kitchen backdrop (counter surface line must sit at 73% height — see ASSETS.md)
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bgImg, 0, 0, SCENE_W * scale, SCENE_H * scale);
  } else {
  // wood table (two plank tones + seams + ink top edge)
  const T = SCENE_H - 16;
  for (let y = T; y < SCENE_H; y++) for (let x = 0; x < SCENE_W; x++) {
    const plank = Math.floor((y - T) / 5) % 2;
    P(x, y, plank ? '#a8763e' : '#96652f');
  }
  for (let y = T + 5; y < SCENE_H; y += 5) for (let x = 0; x < SCENE_W; x++) P(x, y, '#7a4f22');
  for (let y = T; y < SCENE_H; y += 5) {
    const off = (y * 7) % 26;
    for (let s = off; s < SCENE_W; s += 26) for (let j = 0; j < Math.min(4, SCENE_H - y); j++) P(s, y + j, '#7a4f22');
  }
  for (let x = 0; x < SCENE_W; x++) P(x, T, INK);

  // sparkles (the "your year, painted in pixels" touch)
  const sparkle = (cx, cy, c, big) => {
    P(cx, cy, '#ffffff');
    for (let d = 1; d <= (big ? 2 : 1); d++) { P(cx + d, cy, c); P(cx - d, cy, c); P(cx, cy + d, c); P(cx, cy - d, c); }
  };
  const nSpark = 3 + (seed % 3);
  for (let i = 0; i < nSpark; i++) {
    const sx = 6 + ((seed >>> (i * 5)) % 26) + (i % 2) * 40;   // scatter left/right halves
    const sy = 4 + ((seed >>> (i * 7)) % 26);
    sparkle(sx, sy, i % 2 ? '#e0d8f0' : '#f8b830', ((seed >>> i) & 3) === 0);
  }
  }

  // dish, seated on the table (hand-made PNG asset wins over procedural art);
  // variant + a ±2px seat jitter keep repeat visits from looking cloned
  ctx.imageSmoothingEnabled = true;    // hi-res art: smooth downscale, no aliasing
  ctx.imageSmoothingQuality = 'high';
  const jitter = (seed % 5) - 2;
  const dx = (SCENE_W - S) / 2 + jitter, dy = SCENE_H - S - 4;
  const pool = [dishImages[id], ...(variantImages[id] || [])].filter(Boolean);
  const dishImg = pool.length ? pool[(seed >>> 9) % pool.length] : null;
  if (dishImg) ctx.drawImage(dishImg, dx * scale, dy * scale, S * scale, S * scale);
  else blitGrid(ctx, gridFor(id), f.palette, dx, dy, scale);

  // keyword props flanking the dish (sides swap by seed)
  let spots = [[2, SCENE_H - 16 - 2], [SCENE_W - 18, SCENE_H - 16 - 4]];
  if ((seed >>> 4) & 1) spots = [spots[1], spots[0]];
  propIds.slice(0, 2).forEach((pid, i) => {
    if (propImages[pid]) ctx.drawImage(propImages[pid], spots[i][0] * scale, spots[i][1] * scale, 16 * scale, 16 * scale);
    else blitGrid(ctx, propGridFor(pid), (PROPS[pid] || PROPS.pencil).palette, spots[i][0], spots[i][1], scale);
  });

  // garnish layer: up to two seed-picked accents composed around the plate
  const gIds = Object.keys(garnishImages);
  if (gIds.length) {
    const gSide = garnishImages[pickN(gIds, 2)];   // beside the dish, on the table
    if (gSide) ctx.drawImage(gSide, (SCENE_W - 20 - 4 - jitter) * scale, (SCENE_H - 16 - 12) * scale, 16 * scale, 16 * scale);
    if (gIds.length > 1 && ((seed >>> 11) & 1)) {
      const gFront = garnishImages[pickN(gIds, 6)];   // small, at the plate's front foot
      if (gFront && gFront !== gSide) ctx.drawImage(gFront, (18 + jitter) * scale, (SCENE_H - 12) * scale, 10 * scale, 10 * scale);
    }
  }
  // verdict-matched ornate frame, drawn over everything
  const frame = frameId && (frameImages[frameId] || Object.values(frameImages)[0]);
  if (frame) ctx.drawImage(frame, 0, 0, SCENE_W * scale, SCENE_H * scale);
  return SPRITES[id];
}

// ---------- hand-made PNG asset overrides ----------
// Drop real pixel-art files into assets/ and list them in assets/manifest.json:
//   { "dishes": ["ramen", "toast", ...], "props": ["chip", ...] }
// Listed files override the procedural art everywhere (cards, scenes, PNG export);
// anything not listed keeps the built-in drawing. Files must be 48×48 (dishes)
// or 16×16 (props), or exact integer upscales — see ASSETS.md.
const dishImages = {};
const propImages = {};
const variantImages = {};        // dishId -> [extra variant Images]
const garnishImages = {};        // small overlays composed onto the plate
const bgImages = {};             // domain-flavored backdrops
export const frameImages = {};   // ornate borders for the exported card
export const sceneImages = {};   // legacy: bg + frame singletons
let assetsLoaded = false;
export async function preloadAssets() {
  if (assetsLoaded) return;
  assetsLoaded = true;
  let manifest;
  try {
    const res = await fetch('assets/manifest.json');
    if (!res.ok) return;                       // no manifest → procedural everywhere
    manifest = await res.json();
  } catch { return; }
  const load = (url, store, id) => {
    const img = new Image();
    img.onload = () => {
      store[id] = img;
      document.dispatchEvent(new CustomEvent('r2k-asset', { detail: { id } }));
    };
    img.src = url;
  };
  (manifest.dishes || []).forEach((id) => FOODS[id] && load(`assets/dishes/${id}.png`, dishImages, id));
  (manifest.props || []).forEach((id) => PROPS[id] && load(`assets/props/${id}.png`, propImages, id));
  (manifest.scene || []).forEach((id) => load(`assets/scene/${id}.png`, sceneImages, id));
  // dish variants: { "ramen": 3 } → also loads ramen.2.png, ramen.3.png
  Object.entries(manifest.variants || {}).forEach(([id, count]) => {
    if (!FOODS[id]) return;
    variantImages[id] = [];
    for (let n = 2; n <= count; n++) {
      const img = new Image();
      img.onload = () => { variantImages[id].push(img); document.dispatchEvent(new CustomEvent('r2k-asset', { detail: { id: `${id}.${n}` } })); };
      img.src = `assets/dishes/${id}.${n}.png`;
    }
  });
  (manifest.garnishes || []).forEach((id) => load(`assets/garnishes/${id}.png`, garnishImages, id));
  (manifest.backgrounds || []).forEach((id) => load(`assets/backgrounds/${id}.png`, bgImages, id));
  (manifest.frames || []).forEach((id) => load(`assets/frames/${id}.png`, frameImages, id));
}

// ---------- loading animation: a whisk beating batter in a mixing bowl ----------
const MIX_PAL = [null, INK, '#c9d1d9', '#a3672e', '#f2d3a0', '#4a6a9a', '#e8b04b', '#fafafa'];
function mixFrameGrid(f) {
  const g = blank(48);
  const dx = [-3, 0, 3, 0][f];
  // splash droplets alternate sides
  if (f % 2 === 0) { px(g, 10 - dx, 18, 4); px(g, 38 - dx, 15, 4); px(g, 14, 12, 4); }
  else { px(g, 12, 15, 4); px(g, 36 + dx, 19, 4); px(g, 33, 11, 4); }
  // whisk handle (wood), leaning with the stroke
  vcol(g, 24 + dx, 2, 9, 3); vcol(g, 25 + dx, 2, 9, 3);
  px(g, 24 + dx, 1, 3); px(g, 25 + dx, 1, 3);
  // wires spreading into the bowl
  vcol(g, 21 + dx, 10, 22, 2);
  vcol(g, 24 + dx, 10, 24, 2); vcol(g, 25 + dx, 10, 24, 2);
  vcol(g, 28 + dx, 10, 22, 2);
  hrow(g, 21 + dx, 28 + dx, 23, 2);
  // batter surface with a swirl that rotates each frame
  ellipse(g, 24, 25, 13, 3, 4);
  const th = (f / 4) * Math.PI * 2;
  px(g, Math.round(24 + Math.cos(th) * 8), Math.round(25 + Math.sin(th) * 2), 6);
  px(g, Math.round(24 - Math.cos(th) * 8), Math.round(25 - Math.sin(th) * 2), 6);
  px(g, Math.round(24 + Math.cos(th + 1.5) * 5), Math.round(25 + Math.sin(th + 1.5) * 1.5), 6);
  // bowl
  ellipse(g, 24, 31, 15, 8, 5, 27, 39);
  vcol(g, 13, 29, 34, 7);
  rect(g, 20, 39, 8, 2, 5);
  hrow(g, 18, 30, 41, 2);
  outline(g);
  return g;
}
const mixFrames = [];
export function startMixing(canvas, scale = 3) {
  if (!mixFrames.length) for (let f = 0; f < 4; f++) mixFrames.push(mixFrameGrid(f));
  canvas.width = 48 * scale;
  canvas.height = 48 * scale;
  const ctx = canvas.getContext('2d');
  let f = 0;
  const paint = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    blitGrid(ctx, mixFrames[f % 4], MIX_PAL, 0, 0, scale);
    f++;
  };
  paint();
  const timer = setInterval(paint, 150);
  return () => clearInterval(timer);
}

export function foodMenuForPrompt() {
  return Object.entries(SPRITES)
    .map(([id, s]) => `- ${id}: ${s.name} — ${s.vibe}`)
    .join('\n');
}
