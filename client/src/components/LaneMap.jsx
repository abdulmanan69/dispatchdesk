import { useEffect, useRef } from 'react';
import { COLS, ROWS, LAND, HUBS } from './laneMapData.js';

// Freight lanes between hub cities. Each one carries a load across the map now and then.
const LANES = [
  ['LAX', 'DFW'], ['SEA', 'SLC'], ['SLC', 'DEN'], ['DEN', 'MCI'], ['MCI', 'CHI'], ['DFW', 'MEM'], ['MEM', 'ATL'],
  ['CHI', 'NYC'], ['ATL', 'MIA'], ['HOU', 'ATL'], ['PHX', 'DEN'], ['CHI', 'ATL'], ['LAX', 'SLC'], ['DFW', 'MCI'],
];

const land = (x, y) => (parseInt(LAND[y][x >> 2], 16) >> (3 - (x & 3))) & 1;

function point(lane, t) {
  const [ax, ay] = HUBS[lane[0]];
  const [bx, by] = HUBS[lane[1]];
  // A shallow arc: the control point sits above the straight line.
  const cx = (ax + bx) / 2;
  const cy = (ay + by) / 2 - Math.hypot(bx - ax, by - ay) * 0.16;
  const u = 1 - t;
  return [u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by];
}

/**
 * The country as a field of dots with freight lanes between hub cities, drawn on a canvas.
 * Decorative: it sits behind content. `fit` is contain or cover, `align` is left, center or right,
 * `tone="dark"` draws for a dark panel whatever the page theme is.
 */
export default function LaneMap({ className, fit = 'contain', align = 'center', animate = true, tone }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const still = !animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const base = document.createElement('canvas');
    let w = 0; let h = 0; let s = 1; let ox = 0; let oy = 0; let dpr = 1;
    let ink = '#09090b'; let accent = '#0f7d73'; let dotAlpha = 0.16;
    let frame = 0; let visible = true; let last = 0;

    const at = (lane, t) => { const [x, y] = point(lane, t); return [ox + x * s, oy + y * s]; };

    function build() {
      const box = canvas.getBoundingClientRect();
      w = Math.round(box.width); h = Math.round(box.height);
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = base.width = w * dpr;
      canvas.height = base.height = h * dpr;
      s = fit === 'cover' ? Math.max(w / COLS, h / ROWS) : Math.min(w / COLS, h / ROWS);
      ox = align === 'left' ? 0 : align === 'right' ? w - COLS * s : (w - COLS * s) / 2;
      oy = (h - ROWS * s) / 2;
      const css = getComputedStyle(document.documentElement);
      const dark = tone === 'dark' || (tone !== 'light' && document.documentElement.classList.contains('dark'));
      ink = tone === 'dark' ? '#fafafa' : css.getPropertyValue('--fg').trim() || ink;
      accent = css.getPropertyValue(dark ? '--color-brand-400' : '--color-brand-600').trim() || (dark ? '#2bb9a8' : '#0f7d73');
      dotAlpha = dark ? 0.3 : 0.24;

      const b = base.getContext('2d');
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.clearRect(0, 0, w, h);
      b.fillStyle = ink;
      b.globalAlpha = dotAlpha;
      const r = Math.max(0.7, Math.min(1.7, s * 0.17));
      b.beginPath();
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (!land(x, y)) continue;
          const px = ox + (x + 0.5) * s; const py = oy + (y + 0.5) * s;
          if (px < -2 || py < -2 || px > w + 2 || py > h + 2) continue;
          b.moveTo(px + r, py);
          b.arc(px, py, r, 0, Math.PI * 2);
        }
      }
      b.fill();
      // Lanes as dashed road lines, then the hubs they join.
      b.globalAlpha = dark ? 0.42 : 0.5;
      b.strokeStyle = accent;
      b.lineWidth = 1;
      b.setLineDash([3, 4]);
      for (const lane of LANES) {
        b.beginPath();
        for (let i = 0; i <= 24; i++) { const [x, y] = at(lane, i / 24); if (i) b.lineTo(x, y); else b.moveTo(x, y); }
        b.stroke();
      }
      b.setLineDash([]);
      b.globalAlpha = 1;
      for (const [x, y] of Object.values(HUBS)) {
        const px = ox + x * s; const py = oy + y * s;
        b.fillStyle = accent;
        b.beginPath(); b.arc(px, py, 2.5, 0, Math.PI * 2); b.fill();
        b.globalAlpha = 0.28;
        b.beginPath(); b.arc(px, py, 5.5, 0, Math.PI * 2); b.fill();
        b.globalAlpha = 1;
      }
      draw(still ? 2600 : performance.now());
    }

    function draw(now) {
      if (!w || !h) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      LANES.forEach((lane, i) => {
        // Each lane runs one load in a 9 to 14 second cycle; the trip itself takes the first third.
        const cycle = 9000 + (i % 5) * 1300;
        const t = (((now + i * 2137) % cycle) / cycle) * 3;
        if (t > 1.15) return;
        const head = Math.min(1, t); const tail = Math.max(0, t - 0.22);
        if (head <= tail) return;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k <= 10; k++) { const [x, y] = at(lane, tail + ((head - tail) * k) / 10); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
        if (t <= 1) {
          const [x, y] = at(lane, head);
          ctx.fillStyle = accent;
          ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
        }
      });
    }

    function loop(now) {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 33) return;
      last = now;
      draw(now);
    }

    build();
    const resize = new ResizeObserver(build);
    resize.observe(canvas);
    const theme = new MutationObserver(build);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-accent'] });
    let seen;
    if (!still) {
      if (typeof IntersectionObserver !== 'undefined') {
        seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
        seen.observe(canvas);
      }
      frame = requestAnimationFrame(loop);
    }
    return () => { cancelAnimationFrame(frame); resize.disconnect(); theme.disconnect(); seen?.disconnect(); };
  }, [fit, align, animate, tone]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
