/**
 * Isometric drawing kit for the DispatchDesk illustrations (scenes.js). Everything is drawn in code as SVG markup:
 * no image files, and the colors are CSS variables (--iso-*, index.css), so every scene follows the light and dark theme.
 *
 * World: x runs down-right, y runs down-left, z runs up. One world unit is U pixels. A scene sits on a 10 × 10 slab.
 * Visible faces of a box: top, left (the y-max side, facing down-left) and right (the x-max side, facing down-right).
 * Scenes list their parts back to front (smaller x + y first).
 */
export const U = 11;
const C = 0.8660254 * U;
const S = 0.5 * U;
export const VIEW = { w: 240, h: 222, ox: 120, oy: 84 };

/** Fill and stroke tokens. */
export const INK = 'var(--iso-line)';
const TOKENS = { paper: 'var(--iso-paper)', solid: 'var(--iso-solid)', accent: 'var(--iso-accent)', soft: 'var(--iso-soft)', hi: 'var(--iso-hi)', mid: 'var(--iso-mid)', none: 'none' };
export const col = (t) => TOKENS[t] || t;

const r2 = (n) => Math.round(n * 100) / 100;
/** World point to screen [x, y]. */
export const P = (x, y, z = 0) => [r2(VIEW.ox + (x - y) * C), r2(VIEW.oy + (x + y) * S - z * U)];
const pts = (list) => list.map((p) => p.join(',')).join(' ');
const SW = 1.1; // outline width in pixels

export function poly(points, fill, extra = '') {
  return `<polygon points="${pts(points)}" fill="${col(fill)}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" ${extra}/>`;
}

/** A box. fills: { t, l, r } tokens for the top, left and right faces. */
export function box(x, y, z, w, d, h, { t = 'paper', l = 'paper', r = 'solid' } = {}) {
  return [
    poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], l),
    poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], r),
    poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], t),
  ].join('');
}

/*
 * Planes: content is drawn in flat 2D (world units) and placed on a face with a matrix.
 *   top(x, y, z):   u runs along +x, v along +y.
 *   left(x, y, z):  the y = const face; u runs along +x, v runs down. (x, z) is the face's top-left corner on screen.
 *   right(x, y, z): the x = const face; u runs along -y (left to right on screen), v runs down. Pass the corner with
 *                   the largest y.
 */
const plane = (m, inner) => `<g transform="matrix(${m.map(r2).join(' ')})">${inner}</g>`;
export const top = (x, y, z, inner) => { const [e, f] = P(x, y, z); return plane([C, S, -C, S, e, f], inner); };
export const left = (x, y, z, inner) => { const [e, f] = P(x, y, z); return plane([C, S, 0, U, e, f], inner); };
export const right = (x, y, z, inner) => { const [e, f] = P(x, y, z); return plane([C, -S, 0, U, e, f], inner); };

/* Flat 2D helpers for plane content (world units; an outline of 0.1 is about one pixel). */
const LW = r2(SW / U);
export const rect = (x, y, w, h, fill = 'paper', { rx = 0, stroke = true, sw = LW } = {}) =>
  `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${rx}" fill="${col(fill)}"${stroke ? ` stroke="${INK}" stroke-width="${sw}"` : ''}/>`;
export const circle = (cx, cy, r, fill = 'paper', { stroke = true, sw = LW } = {}) =>
  `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}" fill="${col(fill)}"${stroke ? ` stroke="${INK}" stroke-width="${sw}"` : ''}/>`;
export const path = (d, { fill = 'none', stroke = INK, sw = LW, cap = 'round', dash = '' } = {}) =>
  `<path d="${d}" fill="${col(fill)}" stroke="${stroke === 'none' ? 'none' : col(stroke)}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
/** Text rows: n short lines starting at (x, y), each `gap` apart; widths cycle so they look like writing. */
export function rows(x, y, w, n, { gap = 0.42, stroke = INK, sw = 0.14 } = {}) {
  const cut = [1, 0.72, 0.88, 0.55, 0.8];
  return Array.from({ length: n }, (_, i) => path(`M${r2(x)} ${r2(y + i * gap)}h${r2(w * cut[i % cut.length])}`, { stroke, sw })).join('');
}
export const check = (x, y, s = 1, stroke = 'accent', sw = 0.2) => path(`M${r2(x)} ${r2(y + 0.5 * s)}l${r2(0.35 * s)} ${r2(0.35 * s)}l${r2(0.65 * s)} ${r2(-0.8 * s)}`, { stroke, sw });
/** Bars of a chart standing on the line y = base. */
export const bars = (x, base, heights, { w = 0.34, gap = 0.2, fill = 'accent' } = {}) =>
  heights.map((h, i) => rect(x + i * (w + gap), base - h, w, h, Array.isArray(fill) ? fill[i % fill.length] : fill)).join('');

/** An upright board. axis 'x': it spans x and faces down-left. axis 'y': it spans y and faces down-right. `draw(w, h)` is its face. */
export function panel(x, y, z, w, h, axis, draw, { fill = 'paper', thick = 0.22, edge = 'solid' } = {}) {
  if (axis === 'x') return box(x, y, z, w, thick, h, { t: edge, l: fill, r: edge }) + (draw ? left(x, y + thick, z + h, draw(w, h)) : '');
  return box(x, y, z, thick, w, h, { t: edge, l: edge, r: fill }) + (draw ? right(x + thick, y + w, z + h, draw(w, h)) : '');
}

/** A flat sheet lying on the slab (or at height z). `draw(w, d)` is its top. */
export function tile(x, y, w, d, draw, { z = 0, fill = 'paper', h = 0.1 } = {}) {
  return box(x, y, z, w, d, h, { t: fill, l: 'solid', r: 'solid' }) + (draw ? top(x, y, z + h, draw(w, d)) : '');
}

/** A cylinder standing at (x, y): radius r, height h. */
export function cyl(x, y, z, r, h, { t = 'paper', side = 'solid' } = {}) {
  const [cx, b] = P(x, y, z);
  const tY = b - h * U;
  const a = r2(r * U * 1.2247);
  const v = r2(r * U * 0.7071);
  return `<path d="M${r2(cx - a)} ${r2(tY)}V${b}A${a} ${v} 0 0 0 ${r2(cx + a)} ${b}V${r2(tY)}Z" fill="${col(side)}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`
    + `<ellipse cx="${cx}" cy="${r2(tY)}" rx="${a}" ry="${v}" fill="${col(t)}" stroke="${INK}" stroke-width="${SW}"/>`;
}
/** A stack of n coins. */
export const coins = (x, y, n, { r = 0.55, h = 0.22, t = 'hi', side = 'hi' } = {}) =>
  Array.from({ length: n }, (_, i) => cyl(x, y, i * h, r, h, { t, side })).join('');

/** A map pin whose tip touches (x, y, z). */
export function pin(x, y, z = 0, fill = 'accent', s = 1) {
  const [cx, cy] = P(x, y, z);
  const r = 5.2 * s;
  const hY = cy - 15 * s;
  return `<ellipse cx="${cx}" cy="${cy}" rx="${r2(3.4 * s)}" ry="${r2(1.5 * s)}" fill="${INK}" opacity=".28"/>`
    + `<path d="M${cx} ${cy}C${r2(cx - 2 * s)} ${r2(cy - 6 * s)} ${r2(cx - r)} ${r2(hY + 3.6 * s)} ${r2(cx - r)} ${r2(hY)}a${r} ${r} 0 1 1 ${r2(2 * r)} 0C${r2(cx + r)} ${r2(hY + 3.6 * s)} ${r2(cx + 2 * s)} ${r2(cy - 6 * s)} ${cx} ${cy}Z" fill="${col(fill)}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`
    + `<circle cx="${cx}" cy="${r2(hY)}" r="${r2(1.9 * s)}" fill="${col('paper')}" stroke="${INK}" stroke-width="${SW * 0.8}"/>`;
}

/** A person as a game piece: a rounded body and a head. */
export function pawn(x, y, fill = 'paper', s = 1) {
  const [cx, cy] = P(x, y, 0);
  const a = 5.4 * s;
  const v = 2.6 * s;
  const hY = cy - 19 * s;
  return `<path d="M${r2(cx - a)} ${cy}A${a} ${v} 0 0 0 ${r2(cx + a)} ${cy}C${r2(cx + a)} ${r2(cy - 9 * s)} ${r2(cx + 3 * s)} ${r2(cy - 14 * s)} ${cx} ${r2(cy - 14 * s)}C${r2(cx - 3 * s)} ${r2(cy - 14 * s)} ${r2(cx - a)} ${r2(cy - 9 * s)} ${r2(cx - a)} ${cy}Z" fill="${col(fill)}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`
    + `<circle cx="${cx}" cy="${r2(hY)}" r="${r2(4.3 * s)}" fill="${col(fill)}" stroke="${INK}" stroke-width="${SW}"/>`;
}

/** Wheels on a side face: circles at the given u positions. */
const wheels = (us, v, r = 0.44) => us.map((u) => circle(u, v, r, 'solid') + circle(u, v, r * 0.42, 'paper', { sw: 0.07 })).join('');

/**
 * A truck: cab plus cargo body, standing on the slab. axis 'x': it drives down-right. axis 'y': it drives down-left.
 * len is the cargo body's length (4.2 a semi trailer, 2.6 a box truck). body / cab are fill tokens.
 */
export function truck(x, y, { axis = 'x', len = 4.2, body = 'paper', cab = 'accent', stripe = 'accent', z = 0 } = {}) {
  const W = 1.7; // width
  const H = 1.9; // cargo height
  const G = 0.5; // ground clearance
  const cabL = 1.35;
  const cabH = 1.5;
  const gap = 0.16;
  const total = len + gap + cabL;
  const wu = [0.75, 1.75, len + gap + 0.7].filter((u) => u < total - 0.3);
  if (axis === 'x') {
    return box(x + 0.15, y + 0.2, z + 0.28, total - 0.3, W - 0.4, G - 0.28, { t: 'solid', l: 'solid', r: 'solid' })
      + box(x, y, z + G, len, W, H, { t: body, l: body, r: 'solid' })
      + left(x, y + W, z + G + H, rect(0, H - 0.5, len, 0.26, stripe, { stroke: false }) + path(`M0 ${H - 0.5}h${len}M0 ${H - 0.24}h${len}`, { sw: 0.06 }))
      + box(x + len + gap, y + 0.08, z + G, cabL, W - 0.16, cabH, { t: cab, l: cab, r: cab })
      + right(x + len + gap + cabL, y + W - 0.08, z + G + cabH, rect(0.14, 0.16, W - 0.44, 0.62, 'paper', { rx: 0.08 }) + rect(0.14, 1.05, W - 0.44, 0.2, 'solid', { stroke: false }))
      + left(x + len + gap, y + W - 0.08, z + G + cabH, rect(0.42, 0.18, 0.68, 0.56, 'paper', { rx: 0.08 }))
      + left(x, y + W, z + G + H, wheels(wu, H + G - 0.44));
  }
  // Mirror image: u runs along -y on the right face, so the cab (largest y) is at u = 0.
  const wr = wu.map((u) => total - u);
  return box(x + 0.2, y + 0.15, z + 0.28, W - 0.4, total - 0.3, G - 0.28, { t: 'solid', l: 'solid', r: 'solid' })
    + box(x, y, z + G, W, len, H, { t: body, l: 'solid', r: body })
    + right(x + W, y + len, z + G + H, rect(0, H - 0.5, len, 0.26, stripe, { stroke: false }) + path(`M0 ${H - 0.5}h${len}M0 ${H - 0.24}h${len}`, { sw: 0.06 }))
    + box(x + 0.08, y + len + gap, z + G, W - 0.16, cabL, cabH, { t: cab, l: cab, r: cab })
    + left(x + 0.08, y + len + gap + cabL, z + G + cabH, rect(0.14, 0.16, W - 0.44, 0.62, 'paper', { rx: 0.08 }) + rect(0.14, 1.05, W - 0.44, 0.2, 'solid', { stroke: false }))
    + right(x + W - 0.08, y + len + gap + cabL, z + G + cabH, rect(0.25, 0.18, 0.68, 0.56, 'paper', { rx: 0.08 }))
    + right(x + W, y + total, z + G + H, wheels(wr, H + G - 0.44));
}

/** A building: a box with rows of windows on both visible faces. */
export function tower(x, y, w, d, h, { fill = 'paper', side = 'solid', win = 'accent', winSide = 'paper' } = {}) {
  const grid = (width, c) => {
    const cols = Math.max(1, Math.floor((width - 0.3) / 0.62));
    const rowsN = Math.max(1, Math.floor((h - 0.5) / 0.72));
    const pad = (width - cols * 0.62 + 0.24) / 2;
    let out = '';
    for (let i = 0; i < cols; i++) for (let j = 0; j < rowsN; j++) out += rect(pad + i * 0.62, 0.36 + j * 0.72, 0.38, 0.42, c, { stroke: false });
    return out;
  };
  return box(x, y, 0, w, d, h, { t: fill, l: fill, r: side }) + left(x, y + d, h, grid(w, win)) + right(x + w, y + d, h, grid(d, winSide));
}

/** The slab every scene stands on, with a dotted shadow under it. */
export function slab(id, { size = 10, edge = 'accent' } = {}) {
  const n = size;
  const dot = `<pattern id="${id}" width="0.5" height="0.5" patternUnits="userSpaceOnUse"><circle cx="0.25" cy="0.25" r="0.085" fill="${INK}"/></pattern>`;
  const [e, f] = P(-0.2, -0.2, -2.3);
  return `<defs>${dot}</defs>`
    + `<g transform="matrix(${[C, S, -C, S, e, f].map(r2).join(' ')})" opacity=".55"><rect x="0" y="0" width="${n + 1.6}" height="${n + 1.6}" rx="0.7" fill="url(#${id})"/></g>`
    + box(0, 0, -0.75, n, n, 0.75, { t: 'paper', l: edge, r: 'solid' })
    + path(`M${P(0, n, -0.28).join(' ')}L${P(n, n, -0.28).join(' ')}`, { sw: SW * 0.8 });
}

/** A flat line or shape on the slab (roads, routes), drawn in top-plane coordinates. */
export const ground = (inner, z = 0) => top(0, 0, z, inner);

export function svg(inner, { title = '' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}"${title ? ` role="img" aria-label="${title}"` : ' aria-hidden="true"'}>${inner}</svg>`;
}
