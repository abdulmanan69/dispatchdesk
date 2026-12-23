/**
 * The DispatchDesk illustration scenes. Each one is a small isometric picture of one part of the product, drawn with
 * the kit in iso.js. Parts are listed back to front. sceneMarkup(key, id) returns the SVG contents for a scene.
 */
import { box, panel, tile, cyl, coins, pin, pawn, truck, tower, slab, ground, top, left, right, rect, circle, path, rows, check, bars } from './iso.js';

const lines = (w, n, y = 0.5, x = 0.4) => rows(x, y, w - 2 * x, n);
/** A list on a board: n rows, each a small square and a line; the row `on` is highlighted. */
const list = (w, n, on = -1, y0 = 0.4) => Array.from({ length: n }, (_, i) => {
  const y = y0 + i * 0.62;
  return (i === on ? rect(0.25, y - 0.12, w - 0.5, 0.56, 'soft', { stroke: false }) : '')
    + rect(0.4, y, 0.32, 0.32, i === on ? 'accent' : 'mid', { stroke: false })
    + path(`M0.95 ${y + 0.16}h${(w - 1.5) * [1, 0.7, 0.85, 0.6, 0.9][i % 5]}`, { sw: 0.13 });
}).join('');
const crate = (x, y, z, s = 1.2, fill = 'paper') => box(x, y, z, s, s, s, { t: fill, l: fill, r: 'solid' })
  + left(x, y + s, z + s, path(`M0 ${s * 0.5}h${s}`, { sw: 0.08 })) + top(x, y, z + s, path(`M${s * 0.5} 0v${s}`, { sw: 0.08 }));

const SCENES = {
  /* Lead generator: a list of scored carriers, pins on the ground and a truck. */
  leads: () => panel(0.8, 0.8, 0, 4.6, 3.7, 'x', (w) => rect(0, 0, w, 0.5, 'accent', { stroke: false }) + list(w, 4, 1, 0.85))
    + ground(path('M6.6 1.2v2.4h2.6M1 6.2h3.2v2.6', { sw: 0.08, dash: '0.3 0.24' }))
    + pin(7.6, 2.2, 0, 'paper', 0.9) + pin(8.8, 4.6, 0, 'accent', 1.25)
    + truck(1.2, 6.6, { len: 2.6 })
    + pin(7.2, 8, 0, 'paper', 0.9),

  /* Carrier check: a shield with a check mark in front of a carrier record. */
  check: () => panel(1.2, 1.4, 0, 3.4, 4.3, 'y', (w) => rect(0.35, 0.4, 0.9, 0.9, 'mid', { stroke: false }) + rows(1.5, 0.6, w - 1.9, 2) + lines(w, 5, 1.9))
    + tile(5.6, 1.4, 3, 2.2, (w) => lines(w, 3, 0.55))
    + left(3.9, 6.25, 4.7, path('M0 0.5L1.7 0L3.4 0.5V2.3C3.4 3.5 2.6 4.2 1.7 4.6C0.8 4.2 0 3.5 0 2.3Z', { fill: 'solid' }))
    + left(3.9, 6.6, 4.7, path('M0 0.5L1.7 0L3.4 0.5V2.3C3.4 3.5 2.6 4.2 1.7 4.6C0.8 4.2 0 3.5 0 2.3Z', { fill: 'accent' })
      + path('M0.95 2.2l0.6 0.65l1.05 -1.3', { stroke: 'paper', sw: 0.3 }))
    + coins(8.2, 7.6, 1, { r: 0.7, h: 0.18, t: 'paper', side: 'solid' }) + top(8.2, 7.6, 0.18, check(-0.45, -0.5, 0.9)),

  /* Power dialer: a phone with a keypad, the call queue behind it and sound waves. */
  dialer: () => panel(1, 0.9, 0, 4.4, 3.6, 'y', (w) => list(w, 5, 0))
    + box(4.4, 4.6, 0, 2.5, 0.42, 4.6, { t: 'solid', l: 'solid', r: 'solid' })
    + left(4.4, 5.02, 4.6, rect(0.2, 0.2, 2.1, 4.2, 'paper', { rx: 0.18, stroke: false }) + rect(0.45, 0.5, 1.6, 0.7, 'soft', { stroke: false }) + rows(0.6, 0.72, 1.1, 2, { gap: 0.26, sw: 0.1 })
      + [0, 1, 2, 3].map((j) => [0, 1, 2].map((i) => circle(0.72 + i * 0.53, 1.75 + j * 0.5, 0.15, 'mid', { stroke: false })).join('')).join('')
      + circle(1.25, 3.85, 0.3, 'accent', { stroke: false }))
    + left(7.2, 5.02, 3.6, path('M0 0.5a1 1 0 0 1 0 1.6M0.55 0a1.8 1.8 0 0 1 0 2.6M1.1 -0.5a2.6 2.6 0 0 1 0 3.6', { stroke: 'accent', sw: 0.17 }))
    + tile(1, 7, 2.4, 1.7, (w) => check(0.3, 0.25, 0.9) + rows(1.2, 0.6, w - 1.5, 2, { gap: 0.4 })),

  /* Sequences: steps climbing day by day, each a different kind of touch. */
  sequence: () => {
    const icons = [
      path('M0.5 0.45c0 0.7 0.5 1.2 1.05 1.05', { sw: 0.2 }) + circle(0.5, 0.5, 0.13, 'solid', { stroke: false }) + circle(1.4, 1.4, 0.13, 'solid', { stroke: false }),
      rect(0.35, 0.5, 1.2, 0.85, 'paper') + path('M0.35 0.5l0.6 0.5l0.6 -0.5', { sw: 0.09 }),
      rect(0.35, 0.45, 1.2, 0.8, 'paper', { rx: 0.2 }) + path('M0.65 0.85h0.6', { sw: 0.1 }),
      check(0.4, 0.3, 1.1, 'paper', 0.24),
    ];
    // The first step stands front left and the last one back right, so they climb from left to right on screen.
    return ground(path('M8.6 1.2v7.6', { sw: 0.08, dash: '0.3 0.24' }))
      + [3, 2, 1, 0].map((i) => {
        const y = 7.45 - i * 2.25;
        const h = 0.8 + i * 0.95;
        const fill = i === 3 ? 'accent' : 'paper';
        return box(3.4, y, 0, 1.9, 1.9, h, { t: fill, l: 'solid', r: fill }) + top(3.4, y, h, icons[i])
          + right(5.3, y + 1.9, h, rect(0.3, 0.25, 0.5, 0.3, i === 3 ? 'paper' : 'mid', { stroke: false }));
      }).join('')
      + pawn(1.6, 8.6, 'paper', 0.8) + pin(8.6, 1.4, 0, 'hi', 0.8);
  },

  /* Follow-ups: a calendar with the day marked and a clock. */
  followups: () => panel(1.4, 1.6, 0, 5.2, 4.4, 'x', (w) => rect(0, 0, w, 0.85, 'accent', { stroke: false }) + circle(1.2, 0.42, 0.14, 'paper', { stroke: false }) + circle(w - 1.2, 0.42, 0.14, 'paper', { stroke: false })
      + [0, 1, 2, 3].map((j) => [0, 1, 2, 3, 4, 5].map((i) => rect(0.4 + i * 0.76, 1.2 + j * 0.74, 0.5, 0.48, j === 1 && i === 3 ? 'hi' : j === 2 && i === 1 ? 'accent' : 'mid', { stroke: false })).join('')).join(''))
    + cyl(7.4, 6.6, 0, 1.45, 0.5, { t: 'paper', side: 'solid' })
    + top(7.4, 6.6, 0.5, circle(0, 0, 1.1, 'paper', { sw: 0.06 }) + path('M0 0V-0.75M0 0H0.55', { stroke: 'accent', sw: 0.2 }) + circle(0, 0, 0.1, 'solid', { stroke: false }))
    + tile(1.2, 6.9, 2.6, 1.8, (w) => check(0.3, 0.3, 0.9) + rows(1.25, 0.6, w - 1.6, 2, { gap: 0.42 })),

  /* Email: a mailbox, envelopes ready to go and one that was read. */
  email: () => box(1.4, 1.6, 0, 0.5, 0.5, 2.6, { t: 'solid', l: 'solid', r: 'solid' })
    + box(0.7, 1, 2.6, 1.9, 2.6, 1.5, { t: 'accent', l: 'accent', r: 'paper' })
    + right(2.6, 3.6, 4.1, rect(0.5, 0.45, 1.6, 0.34, 'solid', { stroke: false }))
    + box(0.5, 2.6, 3.2, 0.2, 0.2, 1.5, { t: 'hi', l: 'hi', r: 'hi' })
    + panel(5.2, 1.2, 0, 3.6, 3, 'x', (w) => lines(w, 3, 0.55) + rect(0.4, 2, 1.3, 0.5, 'accent', { stroke: false }))
    + [0, 1, 2].map((i) => box(4.6, 5.2, i * 0.3, 4, 2.7, 0.3, { t: 'paper', l: 'paper', r: 'solid' })).join('')
    + top(4.6, 5.2, 0.9, path('M0 0L2 1.5L4 0', { sw: 0.09 }) + circle(2, 1.75, 0.34, 'accent', { stroke: false }))
    + tile(0.9, 6.4, 2.6, 1.9, (w, d) => path(`M0 0L${w / 2} ${d * 0.55}L${w} 0`, { sw: 0.09 })),

  /* Pipeline: stages side by side, cards moving toward a won customer. */
  pipeline: () => ground([0, 1, 2, 3].map((i) => rect(0.6 + i * 2.3, 1, 1.9, 8, i === 3 ? 'soft' : 'none', { sw: 0.06 }) + rect(0.6 + i * 2.3, 1, 1.9, 0.6, i === 3 ? 'accent' : 'mid', { stroke: false })).join(''))
    + [0, 1, 2, 3].map((i) => {
      const x = 0.6 + i * 2.3;
      const win = i === 3;
      return Array.from({ length: [4, 3, 2, 1][i] }, (_, k) => {
        const y = 2.1 + k * 1.55;
        return box(x + 0.25, y, 0, 1.4, 1.15, win ? 0.8 : 0.28, { t: win ? 'accent' : 'paper', l: win ? 'accent' : 'paper', r: 'solid' })
          + top(x + 0.25, y, win ? 0.8 : 0.28, win ? check(0.22, 0.1, 0.85, 'paper', 0.22) : rows(0.2, 0.35, 1, 2, { gap: 0.34, sw: 0.1 }));
      }).join('');
    }).join(''),

  /* Carrier onboarding: an agreement with a signature and a seal, and the documents to collect. */
  onboarding: () => panel(1.2, 1.2, 0, 4.2, 5, 'y', (w) => rect(0.4, 0.4, 1.4, 0.3, 'accent', { stroke: false }) + lines(w, 6, 1.1)
      + path('M0.5 4.1c0.3 -0.6 0.5 0.5 0.8 0s0.4 -0.6 0.7 0s0.5 0.3 0.8 -0.1', { stroke: 'accent', sw: 0.14 }) + circle(w - 0.9, 4.05, 0.42, 'hi'))
    + tile(5.4, 1.2, 3.4, 2.4, (w) => check(0.3, 0.2, 0.7) + check(0.3, 0.9, 0.7) + rows(1.2, 0.55, w - 1.6, 1) + rows(1.2, 1.25, w - 1.9, 1) + rect(0.36, 1.7, 0.5, 0.42, 'paper', { sw: 0.07 }))
    + box(5.6, 5.4, 0, 3.4, 0.36, 0.36, { t: 'accent', l: 'accent', r: 'solid' }) + box(5.1, 5.44, 0.04, 0.5, 0.28, 0.28, { t: 'paper', l: 'paper', r: 'paper' })
    + tile(1.6, 7, 2.8, 1.9, (w) => rect(0.3, 0.3, 0.7, 0.7, 'mid', { stroke: false }) + rows(1.25, 0.5, w - 1.6, 2, { gap: 0.4 })),

  /* Loads and brokers: a truck being loaded at a dock. */
  loads: () => tower(0.6, 0.6, 3.6, 2.4, 3, { win: 'mid' })
    + left(0.6, 3, 3, rect(1, 1.3, 1.7, 1.7, 'solid', { stroke: false }) + path('M1 1.75h1.7M1 2.2h1.7M1 2.65h1.7', { stroke: 'paper', sw: 0.05 }))
    + crate(5.4, 0.8, 0) + crate(6.7, 0.8, 0, 1.2, 'soft') + crate(6, 0.9, 1.2, 1.2)
    + truck(1.4, 5.4, { len: 4.2 })
    + crate(7.9, 6.2, 0, 1.1, 'accent'),

  /* Invoices: an invoice with its total, and money coming in. */
  invoices: () => panel(1.4, 1.3, 0, 4, 5, 'x', (w) => rect(0.4, 0.4, 1.2, 0.34, 'accent', { stroke: false }) + path(`M${w - 1.3} 0.57h0.9`, { sw: 0.13 })
      + [0, 1, 2, 3].map((i) => path(`M0.4 ${1.4 + i * 0.55}h${1.9 - (i % 2) * 0.5}M${w - 1.2} ${1.4 + i * 0.55}h0.8`, { sw: 0.12 })).join('')
      + path(`M0.4 3.75h${w - 0.8}`, { sw: 0.06 }) + rect(w - 1.9, 4, 1.5, 0.52, 'soft', { stroke: false }) + path(`M${w - 1.6} 4.26h0.9`, { stroke: 'accent', sw: 0.18 }))
    + coins(7.3, 3.4, 6) + coins(8.5, 5, 3) + coins(6.9, 5.6, 9)
    + tile(1.4, 7, 3, 1.9, (w, d) => rect(0, 0.4, w, 0.36, 'solid', { stroke: false }) + rect(0.3, 1.05, 0.7, 0.45, 'hi', { stroke: false }) + path(`M1.3 1.28h${w - 1.7}`, { sw: 0.11 }), { fill: 'accent' }),

  /* Fleet map: trucks on a route between two stops. */
  fleet: () => ground(path('M1.2 1.6C4.5 1.6 3 5.2 5.4 5.2S6.4 8.6 9 8.6', { stroke: 'mid', sw: 1.15 }) + path('M1.2 1.6C4.5 1.6 3 5.2 5.4 5.2S6.4 8.6 9 8.6', { stroke: 'paper', sw: 0.08, dash: '0.34 0.3' })
      + circle(8, 2.9, 1.9, 'none', { sw: 0.06 }) + circle(8, 2.9, 1.2, 'soft', { sw: 0.06 }))
    + pin(1.2, 1.6, 0, 'paper', 1)
    + truck(7.15, 0.9, { len: 1.6, axis: 'y', cab: 'paper', stripe: 'mid' })
    + truck(0.8, 6.2, { len: 2.6 })
    + pin(9, 8.6, 0, 'accent', 1.2),

  /* Market map: regions side by side with what each one pays, and the price of diesel. */
  market: () => ground(rect(0.6, 0.6, 4.3, 4.3, 'soft', { sw: 0.06 }) + rect(5.1, 0.6, 4.3, 4.3, 'none', { sw: 0.06 }) + rect(0.6, 5.1, 4.3, 4.3, 'none', { sw: 0.06 }) + rect(5.1, 5.1, 4.3, 4.3, 'soft', { sw: 0.06 }))
    + box(2, 2, 0, 1.3, 1.3, 2.2, { t: 'paper', l: 'paper', r: 'solid' })
    + box(6.4, 1.6, 0, 1.3, 1.3, 4.1, { t: 'accent', l: 'accent', r: 'solid' })
    + pin(8.3, 3.9, 0, 'paper', 0.8)
    + box(1.6, 6.4, 0, 1.3, 1.3, 1.2, { t: 'paper', l: 'paper', r: 'solid' })
    + box(6, 6.2, 0, 1.5, 1.2, 2.5, { t: 'hi', l: 'paper', r: 'solid' })
    + left(6, 7.4, 2.5, rect(0.25, 0.3, 1, 0.7, 'soft') + path('M0.45 0.65h0.6', { sw: 0.12 }) + rect(0.25, 1.3, 1, 0.9, 'mid', { stroke: false }))
    + left(7.5, 7.4, 2.2, path('M0 0.2c0.6 0 0.6 1.5 0 1.5', { sw: 0.14 }))
    + pin(3.6, 8.2, 0, 'accent', 0.9),

  /* Browser extension: a web page with the DispatchDesk side panel next to it. */
  extension: () => panel(0.8, 1.6, 0, 5.4, 4.4, 'x', (w) => rect(0, 0, w, 0.62, 'mid', { stroke: false }) + [0, 1, 2].map((i) => circle(0.4 + i * 0.36, 0.31, 0.1, 'solid', { stroke: false })).join('')
      + rect(1.7, 0.16, w - 2.2, 0.3, 'paper', { rx: 0.14, stroke: false }) + rect(0.4, 1, 2, 1.4, 'soft', { stroke: false }) + rows(2.7, 1.2, w - 3.1, 3) + lines(w, 3, 2.9))
    + panel(6.2, 1.6, 0, 3.1, 4.4, 'y', (w) => rect(0, 0, w, 0.62, 'accent', { stroke: false }) + list(w, 4, 1, 0.95), { edge: 'solid' })
    + box(2.2, 6.6, 0, 1.5, 1.5, 0.6, { t: 'accent', l: 'accent', r: 'solid' }) + cyl(2.95, 6.6, 0.25, 0.32, 0.36, { t: 'accent', side: 'accent' }) + cyl(3.7, 7.35, 0.25, 0.32, 0.36, { t: 'accent', side: 'solid' })
    + box(5.6, 7, 0, 1.5, 1.5, 0.6, { t: 'paper', l: 'paper', r: 'solid' }),

  /* AI dispatcher: a chip that reads the desk and writes back. */
  ai: () => panel(1, 1, 0, 3.4, 2.6, 'y', (w) => lines(w, 3, 0.55))
    + panel(5.4, 1, 1.4, 3.4, 2.2, 'x', (w) => lines(w, 3, 0.5).replace(/var\(--iso-line\)/g, 'var(--iso-paper)'), { fill: 'accent' })
    + box(5.9, 1.05, 0, 0.3, 0.3, 1.4, { t: 'solid', l: 'solid', r: 'solid' })
    + ground(path('M1 6.4h2M1 7.4h2M7 6.4h2M7 7.4h2M4.5 3.6v1.6M5.5 3.6v1.6M4.5 8.6v0.9M5.5 8.6v0.9', { sw: 0.12 }))
    + box(3, 5.2, 0, 4, 3.4, 0.9, { t: 'paper', l: 'solid', r: 'solid' })
    + top(3, 5.2, 0.9, rect(0.9, 0.7, 2.2, 2, 'accent') + path('M2 1.15l0.2 0.45l0.45 0.1l-0.35 0.32l0.1 0.5l-0.4 -0.25l-0.4 0.25l0.1 -0.5l-0.35 -0.32l0.45 -0.1Z', { fill: 'paper', stroke: 'none' })
      + path('M0.35 0.5h0.3M0.35 1.2h0.3M0.35 1.9h0.3M0.35 2.6h0.3M3.35 0.5h0.3M3.35 1.2h0.3M3.35 1.9h0.3M3.35 2.6h0.3', { sw: 0.12 })),

  /* Teams: people around the same board. */
  teams: () => panel(2.2, 1, 0, 5.4, 3.4, 'x', (w) => [0, 1, 2].map((i) => rect(0.35 + i * 1.65, 0.35, 1.4, 0.3, i === 2 ? 'accent' : 'mid', { stroke: false })
      + Array.from({ length: 3 - i }, (_, k) => rect(0.35 + i * 1.65, 0.9 + k * 0.72, 1.4, 0.52, i === 2 ? 'soft' : 'paper', { sw: 0.06 })).join('')).join(''))
    + pawn(2.4, 4.6, 'paper') + pawn(5.2, 4.2, 'solid') + pawn(7.8, 5.4, 'paper')
    + ground(path('M2.4 6.4L5 7.6L7.8 6.6', { sw: 0.08, dash: '0.3 0.24' }))
    + pawn(5, 7.6, 'accent', 1.15),

  /* Dispatch tools: a calculator, a mileage gauge and a ruler. */
  tools: () => panel(1, 1.2, 0, 4.2, 3.2, 'y', (w, h) => path(`M0.6 ${h - 0.7}a1.5 1.5 0 0 1 3 0`, { sw: 0.16 }) + path(`M0.6 ${h - 0.7}a1.5 1.5 0 0 1 1.1 -1.42`, { stroke: 'accent', sw: 0.3 })
      + path(`M2.1 ${h - 0.7}l0.75 -1`, { sw: 0.16 }) + circle(2.1, h - 0.7, 0.16, 'solid', { stroke: false }))
    + box(4.6, 3.6, 0, 3.2, 4.2, 0.55, { t: 'paper', l: 'solid', r: 'solid' })
    + top(4.6, 3.6, 0.55, rect(0.35, 0.35, 2.5, 0.9, 'soft') + path('M1.7 0.8h0.85', { sw: 0.14 })
      + [0, 1, 2, 3].map((j) => [0, 1, 2, 3].map((i) => rect(0.35 + i * 0.65, 1.55 + j * 0.62, 0.48, 0.42, i === 3 ? (j === 3 ? 'hi' : 'accent') : 'mid', { stroke: false })).join('')).join(''))
    + box(0.9, 7.4, 0, 3.2, 0.9, 0.16, { t: 'hi', l: 'hi', r: 'solid' }) + top(0.9, 7.4, 0.16, path('M0.4 0v0.4M0.8 0v0.25M1.2 0v0.4M1.6 0v0.25M2 0v0.4M2.4 0v0.25M2.8 0v0.4', { sw: 0.07 })),

  /* Help: an open guide with numbered steps and a signpost. */
  help: () => box(1.5, 1.5, 0, 0.3, 0.3, 3.4, { t: 'solid', l: 'solid', r: 'solid' })
    + panel(0.6, 1.4, 2.2, 2.1, 1.6, 'x', (w) => path('M0.75 0.6a0.32 0.32 0 1 1 0.45 0.3c-0.14 0.07 -0.15 0.14 -0.15 0.28', { stroke: 'paper', sw: 0.16 }) + circle(1.05, 1.37, 0.08, 'paper', { stroke: false }), { fill: 'accent' })
    + box(3.3, 3.2, 0, 3.1, 4.2, 0.4, { t: 'paper', l: 'paper', r: 'solid' }) + box(6.4, 3.2, 0, 3.1, 4.2, 0.4, { t: 'paper', l: 'paper', r: 'solid' })
    + top(3.3, 3.2, 0.4, [0, 1, 2].map((i) => circle(0.6, 0.75 + i * 1.2, 0.27, i === 0 ? 'accent' : 'mid', { stroke: false }) + rows(1.1, 0.6 + i * 1.2, 1.6, 2, { gap: 0.3, sw: 0.1 })).join(''))
    + top(6.4, 3.2, 0.4, rect(0.4, 0.5, 2.3, 1.6, 'soft', { sw: 0.06 }) + rect(1.3, 0.9, 0.9, 0.6, 'none', { sw: 0.12, rx: 0.05 }).replace(/var\(--iso-line\)/, 'var(--iso-hi)') + rows(0.4, 2.6, 2.3, 3, { gap: 0.36, sw: 0.1 }))
    + pawn(2, 7.8, 'paper', 0.9),

  /* Blog: an article with a headline, and the pencil that wrote it. */
  blog: () => panel(1.4, 1.2, 0, 4.6, 5, 'x', (w) => rect(0.4, 0.4, w - 0.8, 0.5, 'solid', { stroke: false }) + rect(0.4, 1.3, 1.7, 1.5, 'soft', { sw: 0.06 }) + rows(2.4, 1.45, w - 2.8, 4, { gap: 0.36 }) + lines(w, 4, 3.3))
    + tile(6.6, 2.2, 2.6, 3.4, (w) => rect(0.3, 0.3, w - 0.6, 0.9, 'mid', { stroke: false }) + lines(w, 4, 1.6, 0.3))
    + box(2, 7.4, 0, 3.2, 0.36, 0.36, { t: 'hi', l: 'hi', r: 'solid' }) + box(1.55, 7.44, 0.04, 0.45, 0.28, 0.28, { t: 'paper', l: 'paper', r: 'paper' }) + box(5.2, 7.4, 0, 0.4, 0.36, 0.36, { t: 'accent', l: 'accent', r: 'accent' })
    + cyl(7.6, 7.4, 0, 0.6, 0.9, { t: 'solid', side: 'paper' }),

  /* Pricing: a plan card with what is included, and coins. */
  pricing: () => panel(1.2, 1.4, 0, 3.6, 4.6, 'x', (w) => rect(0.4, 0.4, 1.3, 0.3, 'mid', { stroke: false }) + path('M0.4 1.3h1.5', { sw: 0.26 }) + [0, 1, 2, 3].map((i) => check(0.4, 1.85 + i * 0.6, 0.5, 'accent', 0.13) + path(`M1.2 ${2.12 + i * 0.6}h${w - 1.8}`, { sw: 0.11 })).join(''))
    + panel(5.2, 1.4, 0, 3.6, 5.4, 'x', (w) => rect(0, 0, w, 0.5, 'hi', { stroke: false }) + rect(0.4, 0.9, 1.3, 0.3, 'paper', { stroke: false }) + path('M0.4 1.8h1.9', { stroke: 'paper', sw: 0.26 })
      + [0, 1, 2, 3, 4].map((i) => check(0.4, 2.35 + i * 0.58, 0.5, 'paper', 0.13) + path(`M1.2 ${2.62 + i * 0.58}h${w - 1.8}`, { stroke: 'paper', sw: 0.11 })).join(''), { fill: 'accent' })
    + coins(2.4, 7.4, 3) + coins(4, 8, 5) + coins(7.6, 7.2, 2, { t: 'paper', side: 'solid' }),

  /* The desk: a screen on a desk with a truck outside. */
  desk: () => tower(0.5, 0.5, 2.2, 2.2, 4.4, { win: 'accent' }) + tower(2.9, 0.7, 1.8, 1.8, 2.6, { win: 'mid' })
    + box(5, 1.4, 0, 4.2, 2.2, 1.5, { t: 'paper', l: 'paper', r: 'solid' })
    + box(6.7, 2.2, 1.5, 0.8, 0.5, 0.25, { t: 'solid', l: 'solid', r: 'solid' })
    + panel(5.6, 2.3, 1.75, 3, 2, 'x', (w) => rect(0, 0, 0.75, 2, 'solid', { stroke: false }) + rect(1, 0.3, w - 1.3, 0.3, 'accent', { stroke: false }) + rows(1, 0.95, w - 1.3, 3, { gap: 0.33, sw: 0.1 }))
    + ground(path('M0.6 8.9h8.8', { sw: 0.08, dash: '0.4 0.3' }))
    + truck(1.6, 5.6, { len: 4.2 }),

  /* Getting started: a checklist, first steps and a flag at the goal. */
  start: () => panel(1, 1.2, 0, 3.8, 4.4, 'y', (w) => [0, 1, 2, 3].map((i) => rect(0.4, 0.5 + i * 0.9, 0.5, 0.5, i < 2 ? 'accent' : 'paper', { sw: 0.07 }) + (i < 2 ? check(0.47, 0.5 + i * 0.9, 0.38, 'paper', 0.1) : '') + path(`M1.2 ${0.75 + i * 0.9}h${w - 1.8}`, { sw: 0.12 })).join(''))
    + [0, 1, 2].map((i) => box(4.4 + i * 1.55, 5.6, 0, 1.55, 2.2, 0.6 + i * 0.7, { t: 'paper', l: i === 2 ? 'accent' : 'paper', r: 'solid' })).join('')
    + cyl(8.3, 6.6, 2, 0.1, 2.6, { t: 'solid', side: 'solid' })
    + left(8.4, 6.6, 4.6, path('M0 0h1.5l-0.4 0.5l0.4 0.5h-1.5Z', { fill: 'hi' }))
    + pawn(2.4, 7.8, 'paper', 0.9),

  /* Account and settings: switches, a lock and a key. */
  account: () => panel(1.2, 1.4, 0, 4.8, 3.8, 'x', (w) => [0, 1, 2].map((i) => path(`M0.4 ${0.75 + i * 1.05}h${w - 2.6}`, { sw: 0.13 }) + rect(w - 1.6, 0.5 + i * 1.05, 1.15, 0.5, i === 1 ? 'mid' : 'accent', { rx: 0.25, sw: 0.06 })
      + circle(i === 1 ? w - 1.33 : w - 0.72, 0.75 + i * 1.05, 0.18, 'paper', { stroke: false })).join(''))
    + left(6.75, 6.2, 4.55, path('M0.5 1.1V0.7a0.85 0.85 0 0 1 1.7 0V1.1', { sw: 0.3 }))
    + box(6.4, 5.4, 0, 2.4, 0.8, 2.5, { t: 'solid', l: 'accent', r: 'solid' })
    + left(6.4, 6.2, 2.5, circle(1.2, 1.05, 0.3, 'paper', { stroke: false }) + path('M1.2 1.2v0.6', { stroke: 'paper', sw: 0.18 }))
    + tile(1.4, 6.8, 3.2, 1.9, (w) => circle(0.7, 0.95, 0.42, 'hi') + circle(0.7, 0.95, 0.14, 'paper', { sw: 0.06 }) + path(`M1.12 0.95h${w - 1.6}M${w - 1} 0.95v0.35M${w - 0.65} 0.95v0.3`, { sw: 0.16 })),
};

/** Scene keys, for the preview sheet and the tests. */
export const SCENE_KEYS = Object.keys(SCENES);

/** SVG contents of a scene on its slab. `id` must be unique on the page (it names the shadow pattern). */
export function sceneMarkup(key, id = 'iso') {
  const draw = SCENES[key] || SCENES.desk;
  return slab(`${id}-dots`) + draw();
}

export { right };
