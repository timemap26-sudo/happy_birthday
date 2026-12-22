// 插圖：蛋糕、禮物盒、彩帶。全部用 SVG / canvas 畫，沒有外部圖檔。
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FACE = '"Chiron GoRound TC","PingFang TC","Microsoft JhengHei",sans-serif';
const pen = document.createElement('canvas').getContext('2d');

// 把名字排成最大、又塞得進 w×h 的樣子。中文逐字斷行，英文只在空白處斷行。
function fitText(text, w, h, maxLines = 3) {
  const parts = text.match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]|\s+|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]+/g) || [text];
  pen.font = `900 100px ${FACE}`;
  const width = s => pen.measureText(s).width / 100;
  const total = width(text);
  let best = { size: 0, lines: [text] };
  for (let n = 1; n <= maxLines; n++) {
    const lines = [''];
    for (const p of parts) {
      const cur = lines[lines.length - 1];
      if (cur.trim() && lines.length < n && width(cur) + width(p) / 2 > total / n) lines.push(p);
      else lines[lines.length - 1] += p;
    }
    const clean = lines.map(l => l.trim()).filter(Boolean);
    const size = Math.min(w / Math.max(...clean.map(width)), h / (clean.length * 1.15));
    if (size > best.size * 1.08) best = { size, lines: clean };
  }
  return best;
}
const fontReady = text => document.fonts.load(`900 40px "Chiron GoRound TC"`, text).catch(() => {});

function cakeSVG(name, candles = 0) {
  const cx = 200, cy = 120, rx = 165, ry = 70, H = 92, rad = d => d * Math.PI / 180;
  const at = (deg, sx = rx, sy = ry, y = cy) => [cx + sx * Math.cos(rad(deg)), y + sy * Math.sin(rad(deg))];
  const shell = ([x, y], r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe3ea"/><path d="M${x - r * .55} ${y - r * .1}a${r * .6} ${r * .6} 0 0 1 ${r * .8}-${r * .5}" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${x + r * .75} ${y}a${r * .8} ${r * .8} 0 0 1-${r * .9} ${r * .75}" stroke="#f3a3b7" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  const ring = (n, a0, a1, r, y = cy) => Array.from({ length: n }, (_, i) => at(a0 + (a1 - a0) * i / n, rx - 6, ry - 3, y))
    .sort((a, b) => a[1] - b[1]).map(p => shell(p, r)).join('');
  const cherry = ([x, y]) => `<path d="M${x} ${y - 20}q4-18 18-24" stroke="#1f6b4f" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y - 12}" r="13" fill="#c8102e"/><path d="M${x + 12} ${y - 9}a13 13 0 0 1-20 7a16 16 0 0 0 20-7" fill="#8f0a20"/><circle cx="${x - 5}" cy="${y - 17}" r="3" fill="#fff"/>`;
  let swag = '';
  for (let i = 0; i < 6; i++) {
    const [x1, y1] = at(180 - i * 30), [x2, y2] = at(150 - i * 30), my = (y1 + y2) / 2 + 82;
    const d = `M${x1} ${y1 + 20}Q${(x1 + x2) / 2} ${my} ${x2} ${y2 + 20}`;
    swag += `<path d="${d}" stroke="#d94f70" stroke-width="13" transform="translate(0 3)"/><path d="${d}" stroke="#ff8aa6" stroke-width="12"/><path d="${d}" stroke="#ffc2d0" stroke-width="5" stroke-dasharray="1 10" transform="translate(0 -2)"/>`;
  }
  const { size, lines } = fitText(name, 212, 104);
  const fs = Math.min(size, 74), top = -(lines.length - 1) * fs * 1.1 / 2;
  const text = lines.map((l, i) => `<text y="${top + i * fs * 1.1}" dy=".36em" font-size="${fs}">${esc(l)}</text>`).join('');
  const wax = ['#ffd54a', '#1f6b4f', '#c8102e', '#1f6b4f', '#ffd54a'];
  const sticks = Array.from({ length: candles }, (_, i) => {
    const [x, y] = at(214 + i * 28, 122, 56);
    return `<g class="candle" role="button" tabindex="0" aria-label="第 ${i + 1} 根蠟燭"><circle class="hit" cx="${x}" cy="${y - 62}" r="27" fill="transparent"/>
      <rect x="${x - 5}" y="${y - 48}" width="10" height="50" rx="3" fill="${wax[i % 5]}"/><path d="M${x - 5} ${y - 34}l10-7M${x - 5} ${y - 18}l10-7M${x - 5} ${y - 2}l10-7" stroke="#fff" stroke-width="3" opacity=".75"/>
      <path d="M${x} ${y - 48}v-7" stroke="#470a19" stroke-width="2"/>
      <path class="smoke" d="M${x} ${y - 58}q-7-8 0-15t0-15" stroke="#a98791" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g class="flame"><path d="M${x} ${y - 84}q13 15 7 26a8 8 0 0 1-14 0q-6-11 7-26" fill="#ff8a1f"/><path d="M${x} ${y - 70}q6 7 3 13a4 4 0 0 1-6 0q-3-6 3-13" fill="#ffe98a"/></g></g>`;
  }).join('');
  return `<svg viewBox="0 ${candles ? -42 : 14} 400 ${candles ? 350 : 294}" ${candles ? 'role="group"' : 'role="img"'} aria-label="寫著「${esc(name)}」的生日蛋糕">
    <defs><linearGradient id="side"><stop offset="0" stop-color="#fff9f0"/><stop offset=".6" stop-color="#fff1e0"/><stop offset="1" stop-color="#f3cdbd"/></linearGradient></defs>
    <ellipse cx="212" cy="236" rx="190" ry="68" fill="#470a19" opacity=".22"/>
    <ellipse cx="200" cy="226" rx="192" ry="72" fill="#17523c"/><ellipse cx="200" cy="219" rx="192" ry="72" fill="#1f6b4f"/><ellipse cx="200" cy="218" rx="180" ry="66" fill="none" stroke="#7fb59c" stroke-width="2"/>
    <path d="M${cx - rx} ${cy}v${H}a${rx} ${ry} 0 0 0 ${2 * rx} 0v-${H}z" fill="url(#side)"/>
    <g fill="none" stroke-linecap="round">${swag}</g>
    ${ring(17, 0, 191, 12, cy + H)}
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fffaf3"/>
    ${ring(34, 0, 360, 13)}
    ${[180, 0, 152, 28, 124, 56, 90].map(a => cherry(at(a, rx - 6, ry - 3))).join('')}
    <g transform="translate(200 ${candles ? 124 : 114}) scale(1 .66)" text-anchor="middle" font-family='${FACE}' font-weight="900" fill="#c8102e">${text}</g>
    ${sticks}</svg>`;
}

const WRAPS = [
  ['#ff8aa6', '<circle cx="8" cy="8" r="4.5" fill="#fff"/><circle cx="24" cy="24" r="4.5" fill="#fff"/>', '#c8102e'],
  ['#1f6b4f', '<path d="M8 0v32M24 0v32" stroke="#fff7ee" stroke-width="4"/>', '#ffd54a'],
  ['#fff', '<path d="M0 8h32M8 0v32" stroke="#c8102e" stroke-width="3"/><path d="M0 14h32M14 0v32" stroke="#c8102e"/>', '#1f6b4f'],
  ['#ffd54a', '<path d="M-8 24L8 40M-8-8L40 40M24-8L40 8" stroke="#ff7d3c" stroke-width="7"/>', '#c8102e'],
  ['#8f0a20', '<path d="M8 2v12M2 8h12M24 18v12M18 24h12M4 4l8 8M12 4l-8 8M20 20l8 8M28 20l-8 8" stroke="#ffd54a" stroke-width="1.6"/>', '#ffb9cc'],
  ['#ffc9a3', '<path d="M0 16a8 8 0 0 0 16 0a8 8 0 0 0 16 0M-8 32a8 8 0 0 0 16 0a8 8 0 0 0 16 0a8 8 0 0 0 16 0M-8 0a8 8 0 0 0 16 0a8 8 0 0 0 16 0a8 8 0 0 0 16 0" stroke="#fff" stroke-width="3.5" fill="none"/>', '#1f6b4f'],
];
function giftSVG(i, uid = 'g' + i) {
  const [base, pat, rib] = WRAPS[i];
  const shade = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#470a19" opacity=".16"/>`;
  const wide = [150, 124, 158, 150, 130, 152][i], tall = [96, 122, 74, 100, 116, 92][i];
  const l = 100 - wide / 2, t = 206 - tall, r = `<rect x="88" y="${t}" width="24" height="${tall}" fill="${rib}"/>`;
  return `<svg viewBox="0 0 200 216" aria-hidden="true"><defs><pattern id="${uid}" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="${base}"/>${pat}</pattern></defs>
    <path d="M${l + 6} 206h${wide + 10}l-10 8h-${wide}z" fill="#470a19" opacity=".25"/>
    <rect x="${l + 4}" y="${t - 5}" width="${wide - 8}" height="14" fill="#470a19"/>
    <rect x="${l}" y="${t + 2}" width="${wide}" height="${tall - 2}" fill="url(#${uid})"/>${r}${shade(l + wide * .72, t + 2, wide * .28, tall - 2)}${shade(l, t + 2, wide, 9)}
    <g class="lid"><rect x="${l - 8}" y="${t - 24}" width="${wide + 16}" height="30" rx="3" fill="url(#${uid})"/><rect x="86" y="${t - 24}" width="28" height="30" fill="${rib}"/>${shade(l + wide * .72, t - 24, wide * .28 + 8, 30)}
      <g transform="translate(100 ${t - 24})" fill="${rib}"><path d="M0 0C-16-40-58-40-54-14C-52 4-20 4 0 0C16-40 58-40 54-14C52 4 20 4 0 0"/><path d="M-6-4C-16-24-42-28-42-14C-41-4-20-3-6-4M6-4C16-24 42-28 42-14C41-4 20-3 6-4" fill="#470a19" opacity=".28"/><path d="M-4 0L-30 24l12-1l5 9L4 2M4 0L30 24l-12-1l-5 9L-4 2"/><rect x="-11" y="-13" width="22" height="20" rx="6"/><path d="M-5-9q5-3 10 0" stroke="#fff" stroke-width="2.5" opacity=".6" fill="none" stroke-linecap="round"/></g></g></svg>`;
}

function confetti(n = 130) {
  if (calm) return;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.className = 'confetti';
  (document.querySelector('dialog[open]') || document.body).append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight;
  const col = ['#c8102e', '#ffd54a', '#1f6b4f', '#fff', '#ff8aa6'];
  const bits = Array.from({ length: n }, (_, i) => ({ x: W / 2, y: H * .55, vx: (Math.random() - .5) * W / 38, vy: -Math.random() * H / 42 - 5, a: Math.random() * 7, w: 6 + Math.random() * 8, c: col[i % 5] }));
  const t0 = performance.now();
  let last = t0;
  requestAnimationFrame(function tick(t) {
    const k = Math.min((t - last) / 16.7, 3); last = t;
    x.clearRect(0, 0, W, H);
    for (const b of bits) {
      b.vy += .38 * k; b.vx *= .985 ** k; b.vy = Math.min(b.vy, 7); b.x += b.vx * k; b.y += b.vy * k; b.a += .13 * k;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.scale(1, Math.cos(b.a * 1.7)); x.fillStyle = b.c; x.fillRect(-b.w / 2, -b.w / 3, b.w, b.w * .66); x.restore();
    }
    if (t - t0 < 4200 && c.isConnected) requestAnimationFrame(tick); else c.remove();
  });
}
