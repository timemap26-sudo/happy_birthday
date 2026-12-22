// 六段生日影片：配樂是 media/ 裡的 mp3，畫面在 canvas 上跟著音樂即時畫，所以能把壽星的名字畫進去。
// draw(x, t, d)：x 是 960×540 的畫布，t 是播放秒數，d 是壽星資料。
const C = { pink: '#ffb9cc', rose: '#ff8aa6', cream: '#fff7ee', cherry: '#c8102e', deep: '#8f0a20', ink: '#470a19', leaf: '#1f6b4f', mint: '#8fd0b3', butter: '#ffd54a', night: '#2b0610', plum: '#5a1030' };
const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, PI } = Math;
const rnd = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const pop = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
const paint = (x, d, fill, stroke, lw = 4) => { const p = new Path2D(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.stroke(p); } };
const oval = (x, cx, cy, a, b, fill, rot = 0) => { x.fillStyle = fill; x.beginPath(); x.ellipse(cx, cy, a, b, rot, 0, TAU); x.fill(); };
const box = (x, a, b, w, h, r, fill) => { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
const at = (x, a, b, fn, rot = 0, sx = 1, sy = sx) => { x.save(); x.translate(a, b); x.rotate(rot); x.scale(sx, sy); fn(); x.restore(); };
function words(x, s, cx, cy, w, h, fill, edge, lw = 14, cap = 400) {
  const { size, lines } = fitText(s, w, h), fs = min(size, cap);
  x.font = `900 ${fs}px ${FACE}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  lines.forEach((l, i) => {
    const y = cy + (i - (lines.length - 1) / 2) * fs * 1.14 + fs * .04;
    if (edge) { x.strokeStyle = edge; x.lineWidth = lw; x.strokeText(l, cx, y); }
    x.fillStyle = fill; x.fillText(l, cx, y);
  });
}
function rain(x, t, n = 90) {
  const col = [C.butter, C.rose, C.cream, C.cherry, C.mint];
  for (let i = 0; i < n; i++) {
    const y = (rnd(i) * 620 + t * (70 + rnd(i + 99) * 90)) % 620 - 40;
    at(x, rnd(i + 40) * 1000 - 20 + sin(t * 2 + i) * 14, y, () => { x.fillStyle = col[i % 5]; x.fillRect(-6, -4, 12, 8); }, t * 2 + i, 1, cos(t * 5 + i));
  }
}
function spark(x, cx, cy, u, r, col) { // u: 0→1
  if (u <= 0 || u >= 1) return;
  x.fillStyle = col; x.globalAlpha = 1 - u ** 2;
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, k = r * (1 - (1 - u) ** 3) * (.55 + .45 * rnd(i)); x.beginPath(); x.arc(cx + cos(a) * k, cy + sin(a) * k + 60 * u * u, 3.2 * (1 - u) + .8, 0, TAU); x.fill(); }
  x.globalAlpha = 1;
}
// 生日快樂歌的拍點（四句、每句六拍）
const BEAT = [0, .75, 1, 2, 3, 4, 6, 6.75, 7, 8, 9, 10, 12, 12.75, 13, 14, 15, 16, 17, 18, 18.75, 19, 20, 21, 22];
const LEN = BEAT.map((b, i) => (BEAT[i + 1] ?? 24) - b);
const noteAt = b => { let i = -1; while (i < 24 && BEAT[i + 1] <= b) i++; return i; };

/* ---------- 1 倒數與實拍煙火 ---------- */
const footage = document.createElement('video');
Object.assign(footage, { muted: true, playsInline: true, loop: true, preload: 'none', src: 'media/fireworks.mp4' });
footage.setAttribute('playsinline', ''); footage.setAttribute('aria-hidden', 'true');
footage.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none';
function countdown(x, t, d, playing) {
  const u = t - 1.5;
  if (u < 5) {
    const n = max(0, floor(u)), f = clamp(u - n), [bg, fg] = [[C.pink, C.cherry], [C.butter, C.leaf], [C.leaf, C.cream], [C.cream, C.cherry], [C.cherry, C.cream]][n];
    x.fillStyle = bg; x.fillRect(0, 0, 960, 540);
    x.fillStyle = 'rgb(71 10 25/.13)'; x.beginPath(); x.moveTo(480, 270); x.arc(480, 270, 700, -PI / 2, -PI / 2 + TAU * (u < 0 ? 0 : f)); x.fill();
    x.strokeStyle = fg; x.lineWidth = 5; x.beginPath(); x.arc(480, 270, 214, 0, TAU); x.moveTo(0, 270); x.lineTo(250, 270); x.moveTo(710, 270); x.lineTo(960, 270); x.stroke();
    if (u < 0) words(x, '準備好了嗎？', 480, 270, 340, 90, fg);
    else at(x, 480, 270, () => words(x, String(5 - n), 0, 0, 300, 380, fg), 0, .7 + .3 * pop(f * 4));
    return;
  }
  const s = u - 5;
  x.fillStyle = '#12020a'; x.fillRect(0, 0, 960, 540);
  if (playing && footage.paused) footage.play().catch(() => {});
  if (!playing && !footage.paused) footage.pause();
  if (footage.readyState > 1) { if (abs(footage.currentTime - s) > .5 && s < 15.5 && !footage.seeking) footage.currentTime = s; x.drawImage(footage, 0, 0, 960, 540); }
  [0, 1.1, 1.9, 3.2, 4.1, 4.9, 6.4, 7.2, 8.4, 9.1, 10.5, 11.6].forEach((b, i) => spark(x, 110 + rnd(i + 5) * 740, 90 + rnd(i + 21) * 170, (s - b) / 1.7, 190, [C.butter, C.rose, C.cream, C.mint][i % 4]));
  at(x, 480, 200, () => words(x, d.to, 0, 0, 820, 210, C.butter, C.deep, 26, 190), sin(t * 2) * .015, pop((s - .5) * 1.8));
  at(x, 480, 390, () => words(x, '生日快樂！', 0, 0, 700, 120, C.cream, C.cherry, 22), 0, pop((s - 1.2) * 1.8));
  if (s < .5) { x.fillStyle = `rgb(255 247 238/${1 - s * 2})`; x.fillRect(0, 0, 960, 540); }
}

/* ---------- 2 動物軍樂隊 ---------- */
function marcher(x, kind, b, extra) {
  const fur = { chick: C.butter, rabbit: '#fff', bear: '#b06a3f', pig: '#ffa3b5' }[kind], coat = kind === 'bear' ? C.leaf : C.cherry, dark = kind === 'bear' ? '#17523c' : C.deep;
  const hop = -abs(sin(b * PI)) * 10, step = cos(b * PI);
  oval(x, 6, 4, 62, 10, 'rgb(71 10 25/.25)');
  for (const s of [-1, 1]) at(x, s * 19, -62 + hop, () => { box(x, -11, 0, 22, 54 - max(0, s * step) * 14 - hop, 6, C.cream); box(x, -14, 46 - max(0, s * step) * 14 - hop, 32, 14, 7, C.ink); });
  at(x, 0, hop, () => {
    if (kind === 'rabbit') for (const s of [-1, 1]) { oval(x, s * 20, -262, 11, 40, '#fff', s * .14); oval(x, s * 20, -258, 5, 28, C.pink, s * .14); }
    if (kind === 'bear') for (const s of [-1, 1]) { oval(x, s * 42, -222, 17, 17, fur); oval(x, s * 42, -222, 9, 9, '#8a4d2a'); }
    if (kind === 'pig') for (const s of [-1, 1]) paint(x, `M${s * 24} -222L${s * 52} -244L${s * 50} -204z`, '#f0839a');
    paint(x, 'M-40-142Q-52-60-44-54H44Q52-60 40-142Q0-158-40-142', coat); paint(x, 'M14-150Q34-150 40-142Q52-60 44-54H20Q30-100 14-150', dark);
    x.fillStyle = C.butter; x.fillRect(-46, -74, 92, 10);
    for (const y of [-130, -112, -94]) { oval(x, -10, y, 4.5, 4.5, C.butter); oval(x, 10, y, 4.5, 4.5, C.butter); }
    oval(x, 0, -188, 50, 46, fur);
    const blink = (b + 3) % 8 < .25;
    for (const s of [-1, 1]) { oval(x, s * 18, -194, 5, blink ? 1 : 6.5, C.ink); oval(x, s * 32, -178, 8, 5, 'rgb(255 110 140/.5)'); }
    if (kind === 'chick') paint(x, 'M-11-184L0-170L11-184Q0-192-11-184', '#ff8a1f');
    else if (kind === 'pig') { oval(x, 0, -180, 15, 10, '#f0839a'); oval(x, -5, -180, 2.5, 4, C.deep); oval(x, 5, -180, 2.5, 4, C.deep); }
    else { oval(x, 0, -176, 17, 12, kind === 'bear' ? '#e6b98f' : '#ffeef2'); oval(x, 0, -182, 6, 4, kind === 'bear' ? C.ink : C.rose); paint(x, 'M-6-174Q0-168 6-174', null, C.ink, 2.5); }
    paint(x, 'M-32-222L-36-274Q0-286 36-274L32-222Q0-232-32-222', coat); paint(x, 'M12-229L16-281Q30-279 36-274L32-222z', dark); paint(x, 'M-34-226Q0-238 34-226L36-216Q0-228-36-216z', C.ink); oval(x, 0, -252, 9, 9, C.butter);
    paint(x, 'M0-278Q-14-306 0-322Q14-306 0-278', C.cream);
    extra();
  });
}
function band(x, t, d) {
  const b = (t - .14) * 127.5 / 60, scroll = min(t, 31) * 42, end = t > 30.6, on = pop(clamp(t / 1.6)) - 1;
  x.fillStyle = C.pink; x.fillRect(0, 0, 960, 540); oval(x, 800, 110, 56, 56, C.cream);
  for (let i = -1; i < 9; i++) { const n = i + floor(scroll * .4 / 150), a = i * 150 - scroll * .4 % 150, h = 120 + rnd(n) * 110; x.fillStyle = ['#ff9db4', '#ffa9bd', '#f98fa9'][((n % 3) + 3) % 3]; x.fillRect(a, 400 - h, 142, h); paint(x, `M${a - 8} ${400 - h}L${a + 71} ${352 - h}L${a + 150} ${400 - h}z`, '#ee7f9b'); x.fillStyle = C.cream; for (let k = 0; k < 6; k++) x.fillRect(a + 24 + k % 3 * 36, 424 - h + floor(k / 3) * 46, 22, 28); }
  x.fillStyle = C.cream; x.fillRect(0, 398, 960, 14); x.fillStyle = '#d9a48f'; x.fillRect(0, 412, 960, 128);
  x.fillStyle = 'rgb(255 247 238/.8)'; for (let i = -1; i < 7; i++) x.fillRect(i * 180 - scroll % 180, 506, 96, 9);
  paint(x, 'M-10 20Q240 96 480 46Q720 96 970 20', null, C.ink, 3);
  for (let i = 0; i < 20; i++) { const u = (i + .5) / 20, a = u * 960, h = 20 + (u < .5 ? sin(u * TAU) * 38 + u * 52 : sin((1 - u) * TAU) * 38 + (1 - u) * 52) * .75; at(x, a, h, () => paint(x, 'M-15 0H15L0 32z', [C.cherry, C.butter, C.leaf, C.cream][i % 4]), sin(t * 2 + i) * .1); }
  const X = i => [150, 335, 575, 815][i] + on * 900, hit = max(0, cos(b * TAU));
  const lift = i => end ? -abs(sin(t * 6 + i)) * 26 : 0;
  at(x, X(0), 480 + lift(0), () => marcher(x, 'chick', b, () => { paint(x, 'M-38-128Q-66-110-58-88', null, C.deep, 17); const a = sin(b * PI) * .5; paint(x, 'M38-128Q66-140 66-168', null, C.deep, 17); at(x, 66, -172, () => { box(x, -4, -92, 8, 122, 4, C.cream); oval(x, 0, -96, 12, 12, C.butter); }, a); }), 0, .84);
  at(x, X(1), 488 + lift(1), () => marcher(x, 'rabbit', b + .5, () => { at(x, 6, -168, () => { paint(x, 'M0-5H78Q100-8 118-30V30Q100 8 78 5H0z', C.butter); paint(x, 'M22 4V22H64V4', null, '#d99a12', 7); oval(x, 118, 0, 8, 30, '#d99a12'); for (let k = 0; k < 3; k++) box(x, 30 + k * 13, -16 + (floor(b * 2) % 3 === k ? 6 : 0), 7, 14, 3, C.cream); }, -.22); paint(x, 'M-38-128Q-30-100 30-146M40-130Q62-128 56-156', null, C.deep, 17); }), 0, .95);
  at(x, X(2), 496 + lift(2), () => marcher(x, 'bear', b, () => {
    oval(x, 5, -92, 82, 82, C.ink); oval(x, 0, -92, 82, 82, C.cherry); oval(x, 0, -92, 70, 70, C.cream); words(x, d.to, 0, -92, 112, 76, C.cherry);
    for (const s of [-1, 1]) at(x, s * 62, -146, () => { paint(x, 'M0 0V-34', null, '#7a4322', 9); oval(x, 0, -44, 15, 15, C.butter); }, -s * (.2 + hit * .9));
  }), 0, 1.08);
  at(x, X(3), 488 + lift(3), () => marcher(x, 'pig', b + .5, () => { const g = 10 + (1 - hit) * 46; for (const s of [-1, 1]) { paint(x, `M${s * 38}-128L${s * (g + 10)}-108`, null, C.deep, 17); oval(x, s * g, -108, 11, 42, C.butter); oval(x, s * (g + 5), -108, 5, 13, '#d99a12'); } if (hit > .8) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; paint(x, `M${cos(a) * 52} ${-108 + sin(a) * 52}L${cos(a) * 70} ${-108 + sin(a) * 70}`, null, C.cream, 5); } }), 0, .95);
  for (let i = 0; i < 6; i++) { const u = (t * .45 + i / 6) % 1; if (t < 2 || end) break; x.globalAlpha = sin(u * PI); at(x, 455 + u * 120 + sin(u * 9 + i) * 16, 300 - u * 190, () => paint(x, 'M0 0V-30L18-36V-6', null, C.cherry, 5) || (oval(x, -7, 0, 9, 7, C.cherry), oval(x, 11, -6, 9, 7, C.cherry)), sin(t * 3 + i) * .2); x.globalAlpha = 1; }
  if (end) { rain(x, t, 100); at(x, 480, 112, () => words(x, '生日快樂！', 0, 0, 560, 100, C.cherry, C.cream, 20), 0, pop((t - 30.8) * 2)); }
}

/* ---------- 3 紅白機 ---------- */
const low = document.createElement('canvas'); low.width = 240; low.height = 135;
const pixText = {};
function pix(s, w, h, col) {
  const key = s + w + col; if (pixText[key]) return pixText[key];
  const c = document.createElement('canvas'), y = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h;
  const { size, lines } = fitText(s, w - 2, h, 2), fs = floor(min(size, h * .9));
  y.font = `${fs > 24 ? 900 : 500} ${fs}px ${FACE}`; y.textAlign = 'center'; y.textBaseline = 'middle'; y.fillStyle = col;
  lines.forEach((l, i) => y.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.1 + 1));
  const im = y.getImageData(0, 0, w, h); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 105 ? 255 : 0; y.putImageData(im, 0, 0);
  if (document.fonts.check('900 20px "Chiron GoRound TC"', s)) pixText[key] = c;
  return c;
}
const HERO = ['.....rr.....', '.....rr.....', '...pppppp...', '..pwpppppp..', '.pppppwpppp.', '.pppppppppp.', '.yyyyyyyyyy.', '.ykyyyykyyy.', '.ykyyyykyyy.', '..yyyyyyyy..', '..yoyoyoyo..', '..yoyoyoyo..'];
function chip(x, t, d) {
  const y = low.getContext('2d'), q = 60 / 168, b = (t - 1.6) / q, over = b > 50, run = min(t, 1.6 + 50 * q) * 62, px = (a, c, w, h, f) => { y.fillStyle = f; y.fillRect(floor(a), floor(c), w, h); };
  px(0, 0, 240, 135, '#9fd8f0');
  for (let i = 0; i < 5; i++) { const a = ((i * 67 - run * .15) % 300 + 300) % 300 - 40, h = 52 + rnd(i) * 26; px(a, h, 30, 7, '#fff'); px(a + 6, h - 5, 16, 5, '#fff'); }
  for (let i = -1; i < 5; i++) { const a = i * 72 - run * .4 % 72; for (let k = 0; k < 9; k++) px(a + k * 4, 110 - k * 4, 72 - k * 8, 4, '#5fb58c'); }
  for (let i = -1; i < 17; i++) { const a = i * 16 - floor(run) % 16; px(a, 112, 16, 23, C.cherry); px(a, 112, 16, 3, C.leaf); px(a, 122, 16, 1, C.deep); px(a + 7, 115, 1, 7, C.deep); px(a + 15, 123, 1, 12, C.deep); }
  // 每小節的第一拍跳起來撞一次方塊
  const bars = clamp(floor((b - 1) / 3) + 1, 0, 17), bump = (b - 1) - (bars - 1) * 3, hero = 66;
  for (let k = 0; k < 17; k++) {
    const a = hero - 2 + ((1 + k * 3) * q + 1.6) * 62 - run; if (a < -20 || a > 250) continue;
    const hitNow = k === bars - 1 && bump < .5, up = hitNow ? sin(bump * TAU) * 4 : 0, used = k < bars;
    px(a, 66 - up, 16, 16, C.ink); px(a + 1, 67 - up, 14, 14, used ? '#d9a48f' : C.butter);
    if (!used) { px(a + 5, 69 - up, 6, 2, C.cherry); px(a + 9, 71 - up, 2, 3, C.cherry); px(a + 7, 73 - up, 2, 3, C.cherry); px(a + 7, 78 - up, 2, 2, C.cherry); }
    if (used && k === bars - 1 && bump < 1.4) { const h = 60 - bump * 18; px(a + 4, h, 8, 10, '#d99a12'); px(a + 5, h + 1, 6, 8, C.butter); px(a + 7, h + 2, 2, 6, C.cream); }
  }
  const phase = ((b - 1) % 3 + 3) % 3, near = min(phase, 3 - phase);
  const jump = over ? abs(sin(t * 7)) * 14 : b > -.5 && near < 1 ? (1 - near * near) * 18 : 0;
  const hy = 98 - jump, map = { r: C.cherry, p: C.rose, w: '#fff', y: '#ffe9bf', k: C.ink, o: '#e0a861' };
  HERO.forEach((r, j) => [...r].forEach((c, i) => map[c] && px(hero + i, hy + j, 1, 1, map[c])));
  const leg = jump > 0 ? 0 : floor(t * 10) % 2; px(hero + 3 - leg, hy + 12, 2, 2, C.ink); px(hero + 7 + leg, hy + 12, 2, 2, C.ink);
  // 名字一塊一塊亮起來
  const show = (s, a, h, w, hh, u, col) => { if (u <= 0) return; const im = pix(s, w, hh, col), sh = pix(s, w, hh, C.ink), ww = floor(w * min(1, u)); if (ww) { y.drawImage(sh, 0, 0, ww, hh, a + 1, h + 1, ww, hh); y.drawImage(im, 0, 0, ww, hh, a, h, ww, hh); } };
  show('生日快樂', 20, 2, 200, 28, bars / 5, C.cherry); show(d.to, 20, 30, 200, 32, (bars - 5) / 6, C.cream);
  px(4, 4, 6, 8, C.butter); const s = pix('×' + bars, 24, 12, C.ink); y.drawImage(s, 8, 2);
  if (over) { const s2 = pix('過關！', 90, 30, C.cherry); px(94, 70, 92, 32, C.ink); px(95, 71, 90, 30, C.cream); y.drawImage(s2, 95, 71); }
  x.imageSmoothingEnabled = false; x.drawImage(low, 0, 0, 960, 540); x.imageSmoothingEnabled = true;
}

/* ---------- 4 貓咪合唱團 ---------- */
function cat(x, fur, dark, open, t, k) {
  const sway = sin(t * 2.2 + k * 2) * .04;
  paint(x, `M50-20Q${130 + sin(t * 2 + k) * 16}-10 ${112 + sin(t * 2 + k) * 24}-92`, null, dark, 22);
  paint(x, 'M-62 0Q-74-130 0-140Q74-130 62 0z', fur); paint(x, 'M18-138Q74-120 62 0H34Q52-80 18-138', dark);
  paint(x, 'M-30 0Q-34-84 0-88Q34-84 30 0z', C.cream); oval(x, -26, -3, 20, 11, C.cream); oval(x, 26, -3, 20, 11, C.cream);
  at(x, 0, -172 - open * 12, () => {
    paint(x, 'M-66-24L-62-92L-18-60zM66-24L62-92L18-60z', fur); paint(x, 'M-56-44L-54-74L-32-58zM56-44L54-74L32-58z', C.rose);
    oval(x, 0, 0, 78, 64, fur); paint(x, 'M36-57Q82-34 78 4Q70 50 20 62Q70 20 36-57', dark); paint(x, 'M-12-62L-8-34M4-63V-30M20-60L16-34', null, dark, 8);
    for (const s of [-1, 1]) { if (open > .15) paint(x, `M${s * 34 - 13}-6Q${s * 34}-22 ${s * 34 + 13}-6`, null, C.ink, 5.5); else { oval(x, s * 34, -10, 9, 12, C.ink); oval(x, s * 34 - 3, -14, 3, 4, '#fff'); } oval(x, s * 52, 12, 13, 8, 'rgb(255 110 140/.45)'); paint(x, `M${s * 56} 8L${s * 98} 0M${s * 56} 18L${s * 98} 22`, null, 'rgb(255 247 238/.8)', 2.5); }
    paint(x, 'M-8 6H8L0 15z', C.rose);
    if (open > .05) { oval(x, 0, 20 + open * 15, 11 + open * 9, 4 + open * 20, C.deep); oval(x, 0, 24 + open * 24, 8 + open * 5, open * 9, C.rose); }
    else paint(x, 'M-14 18Q-7 26 0 16Q7 26 14 18', null, C.ink, 4);
  }, sway + open * .03);
}
function cats(x, t, d) {
  const q = 60 / 116, raw = (t - 1.2) / q, b = raw < 0 ? -1 : raw % 24, two = raw >= 24, done = raw >= 48;
  const g = x.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, C.night); g.addColorStop(1, '#a3284d'); x.fillStyle = g; x.fillRect(0, 0, 960, 540);
  for (let i = 0; i < 60; i++) { x.globalAlpha = .4 + .6 * abs(sin(t * 1.3 + i * 2)); oval(x, rnd(i) * 960, rnd(i + 70) * 300, 1 + rnd(i + 8) * 1.8, 1 + rnd(i + 8) * 1.8, C.cream); } x.globalAlpha = 1;
  oval(x, 480, 230, 212, 212, 'rgb(255 213 74/.14)'); oval(x, 480, 230, 178, 178, C.butter); oval(x, 400, 170, 26, 24, '#f2c02e'); oval(x, 560, 130, 16, 15, '#f2c02e'); oval(x, 590, 270, 30, 27, '#f2c02e');
  x.fillStyle = '#17523c'; x.fillRect(0, 408, 960, 132); for (let i = 0; i < 17; i++) for (let j = 0; j < 2; j++) { oval(x, i * 60 - j * 30, 412 + j * 26, 30, 24, j ? '#1a5c44' : C.leaf); }
  const i = noteAt(b), ph = i < 0 ? 0 : i < 6 ? 0 : i < 12 ? 1 : i < 19 ? 2 : 3, u = i < 0 ? 1 : (b - BEAT[i]) / LEN[i];
  const mouth = done ? (raw < 50.6 ? sin(clamp((raw - 48.6) / 2) * PI) : 0) : i < 0 || raw < 0 ? 0 : clamp(sin(clamp(u * 1.05) * PI) * 1.3);
  [[215, C.cream, '#ecd9c8'], [745, '#6b2140', '#541732'], [480, '#ff9d4d', '#e07f2f']].forEach(([a, f, k], n) => { const who = [0, 2, 1][n]; at(x, a, 416, () => cat(x, f, k, two || done || [0, 1, 2, 1][ph] === who ? mouth : 0, t, n), 0, n === 2 ? 1.1 : .92); });
  if (!done && raw >= 0) for (let k = max(0, i - 3); k <= i; k++) { const v = (b - BEAT[k]) / 3; if (v > 1) continue; x.globalAlpha = 1 - v; const a = [215, 480, 745][two ? k % 3 : [0, 1, 2, 1][k < 6 ? 0 : k < 12 ? 1 : k < 19 ? 2 : 3]]; words(x, '喵', a + 90 + v * 40, 190 - v * 90 + k % 2 * 24, 60, 50, C.cream, C.deep, 9); x.globalAlpha = 1; }
  const line = done ? `${d.to}，生日快樂喵！` : ph === 2 ? `祝${d.to}生日快樂` : '祝你生日快樂', n0 = [0, 6, 12, 19][ph], nn = [6, 6, 7, 6][ph];
  const k = done ? 1 : i < 0 || raw < 0 ? 0 : (i - n0 + clamp(u * 1.6)) / nn;
  const { size, lines } = fitText(line, 860, 66, 1), fs = min(size, 52); x.font = `900 ${fs}px ${FACE}`; x.textAlign = 'left'; x.textBaseline = 'middle'; const w = x.measureText(lines[0]).width, a = 480 - w / 2;
  x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = C.night; x.strokeText(lines[0], a, 494); x.fillStyle = C.cream; x.fillText(lines[0], a, 494);
  x.save(); x.beginPath(); x.rect(a, 440, w * k, 100); x.clip(); x.fillStyle = C.butter; x.fillText(lines[0], a, 494); x.restore();
}

/* ---------- 5 舞廳 ---------- */
function dancer(x, kind, b, i) {
  const h = abs(sin(b * PI)), sq = 1 - (1 - h) * .1, side = floor(b + i) % 2 ? 1 : -1, tilt = side * .13 * h;
  oval(x, 0, 4, 52 - h * 14, 9, 'rgb(43 6 16/.45)');
  at(x, 0, -h * 26, () => {
    for (const s of [-1, 1]) paint(x, `M${s * 16}-46L${s * 22}-4H${s * 34}`, null, C.cream, 8);
    at(x, 0, -40, () => {
      for (const s of [-1, 1]) { const up = s === side ? -58 : 22; paint(x, `M${s * 42}-52Q${s * 74}-50 ${s * 78} ${-52 + up}`, null, C.cream, 8); oval(x, s * 78, -52 + up, 9, 9, C.cream); }
      if (kind === 'gift') { box(x, -46, -92, 92, 94, 6, C.leaf); x.fillStyle = '#17523c'; x.fillRect(20, -90, 26, 90); x.fillStyle = C.butter; x.fillRect(-9, -92, 18, 94); box(x, -52, -108, 104, 24, 5, '#2b8765'); paint(x, 'M0-108C-14-142-46-138-40-118C-36-104-12-106 0-108C12-106 36-104 40-118C46-138 14-142 0-108', C.butter); }
      if (kind === 'cake') { paint(x, 'M-52-70V0H52V-70z', C.cream); x.fillStyle = C.rose; x.fillRect(-52, -40, 104, 12); paint(x, 'M-56-72Q0-104 56-72V-58Q46-44 38-58Q28-38 18-58Q8-42-2-58Q-14-38-24-58Q-34-44-42-58Q-52-46-56-58z', C.rose); oval(x, 0, -102, 15, 15, C.cherry); oval(x, -5, -107, 4, 4, '#fff'); paint(x, 'M2-116Q6-134 20-138', null, C.leaf, 4); }
      if (kind === 'candle') { box(x, -30, -112, 60, 114, 12, C.butter); paint(x, 'M-30-84L30-104M-30-8L30-28', null, C.cherry, 10); paint(x, 'M0-112V-124', null, C.ink, 5); paint(x, `M0-170Q${22 + sin(b * 9) * 4}-140 0-122Q-22-140 0-170`, '#ff8a1f'); paint(x, 'M0-148Q9-134 0-125Q-9-134 0-148', '#ffe98a'); }
      if (kind === 'balloon') { oval(x, 0, -62, 52, 62, C.cherry); paint(x, 'M28-114Q62-80 46-28Q30 0 6 0Q46-40 28-114', C.deep); oval(x, -22, -90, 9, 15, '#ff7f93', .4); paint(x, 'M-9 2H9L0-8z', C.cherry); }
      if (kind === 'cup') { paint(x, 'M-46-52L-34 2H34L46-52z', C.mint); for (let k = -2; k < 3; k++) paint(x, `M${k * 18}-50L${k * 13} 0`, null, C.leaf, 4); paint(x, 'M-54-50Q-60-78-34-82Q-32-108 0-112Q32-108 34-82Q60-78 54-50z', C.pink); oval(x, 0, -114, 11, 11, C.cherry); }
      const dark = kind === 'gift' || kind === 'balloon', y = kind === 'cake' ? -18 : kind === 'cup' ? -66 : -58; if (kind === 'gift') box(x, -30, y - 14, 60, 34, 14, C.cream);
      const e = dark && kind !== 'gift' ? C.cream : C.ink; for (const s of [-1, 1]) oval(x, s * 14, y - 2, 4.5, 6, e); paint(x, `M-8 ${y + 6}Q0 ${y + 16} 8 ${y + 6}`, null, e, 4);
    }, tilt, 2 - sq, sq);
  });
}
function disco(x, t, d) {
  const q = 60 / 124, b = max(0, t / q), k = floor(b), f = b - k;
  x.fillStyle = C.night; x.fillRect(0, 0, 960, 540); x.fillStyle = C.plum; x.fillRect(0, 0, 960, 350);
  for (let i = 0; i < 25; i++) { x.fillStyle = i % 2 ? '#64143a' : '#53102d'; x.fillRect(i * 40, 0, 20, 350); }
  const col = [C.cherry, C.butter, C.leaf, C.rose, '#ff8a1f'];
  for (let r = 0; r < 5; r++) for (let c = -7; c < 7; c++) { const y0 = 350 + 190 * (r / 5) ** 1.5, y1 = 350 + 190 * ((r + 1) / 5) ** 1.5, s0 = 62 + (y0 - 350) * .42, s1 = 62 + (y1 - 350) * .42; x.fillStyle = col[floor(rnd(r * 31 + c * 7 + floor(k / 2) * 13) * 5)]; x.globalAlpha = .55 + .45 * (1 - f) * (rnd(r + c * 3 + k) > .5); x.beginPath(); x.moveTo(480 + c * s0 + 2, y0 + 1); x.lineTo(480 + (c + 1) * s0 - 2, y0 + 1); x.lineTo(480 + (c + 1) * s1 - 2, y1 - 1); x.lineTo(480 + c * s1 + 2, y1 - 1); x.fill(); } x.globalAlpha = 1;
  x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const a = sin(t * .9 + i * 1.05) * 1.15 + PI / 2, w = .07; x.fillStyle = ['rgb(255 138 166/.17)', 'rgb(255 213 74/.15)', 'rgb(143 208 179/.15)'][i % 3]; x.beginPath(); x.moveTo(480, 66); x.lineTo(480 + cos(a - w) * 900, 66 + sin(a - w) * 900); x.lineTo(480 + cos(a + w) * 900, 66 + sin(a + w) * 900); x.fill(); } x.globalCompositeOperation = 'source-over';
  // 霓虹招牌：名字和生日快樂輪流亮
  const txt = b >= 8 && floor((b - 8) / 8) % 2 === 0 || b > 72 ? d.to : '生日快樂', glow = 1 - f * .35;
  at(x, 480, 222, () => { x.globalAlpha = .28 * glow; words(x, txt, 0, 0, 720, 150, C.rose, C.rose, 44, 150); x.globalAlpha = 1; words(x, txt, 0, 0, 720, 150, C.cream, C.cherry, 14, 150); }, 0, 1 + (1 - f) * .035);
  x.fillStyle = C.cream; x.fillRect(478, 0, 4, 20); oval(x, 480, 66, 48, 48, '#d8a9b8');
  x.save(); x.beginPath(); x.arc(480, 66, 48, 0, TAU); x.clip(); for (let r = -4; r < 5; r++) { const wy = sqrt1(1 - (r / 4.6) ** 2) * 48; for (let c = 0; c < 9; c++) { const a = (c / 9 + t * .09) % 1 * PI, a2 = a + PI / 9 - .05; x.fillStyle = ['#fff', '#ffdbe5', '#f3a3b7', '#c97a90', C.butter][floor(rnd(r * 9 + c + floor(t * 3) * .37) * 5)]; x.fillRect(480 - cos(a) * wy, 66 + r * 11 - 5, (cos(a) - cos(min(a2, PI))) * wy, 9.5); } } x.restore();
  ['cup', 'gift', 'cake', 'balloon', 'candle'].forEach((n, i) => at(x, 480 + (i - 2) * 186, [470, 500, 520, 500, 470][i], () => dancer(x, n, b, i), 0, [.95, 1.08, 1.2, 1.08, .95][i]));
  if (b > 38 && b < 42 || b > 69) rain(x, t, 80);
}
const sqrt1 = v => Math.sqrt(max(0, v));

/* ---------- 6 全場排字 ---------- */
const GW = 120, GH = 40, masks = {};
function mask(s) {
  if (masks[s]) return masks[s];
  const c = document.createElement('canvas'), y = c.getContext('2d', { willReadFrequently: true }); c.width = GW; c.height = GH;
  const { size, lines } = fitText(s, GW - 6, GH - 2, 2), fs = min(size, GH - 4);
  y.font = `${fs > 24 ? 900 : 500} ${fs}px ${FACE}`; y.textAlign = 'center'; y.textBaseline = 'middle';
  lines.forEach((l, i) => y.fillText(l, GW / 2, GH / 2 + (i - (lines.length - 1) / 2) * fs * 1.1 + fs * .04));
  const m = Uint8Array.from({ length: GW * GH }, ((p) => (_, i) => p[i * 4 + 3] > 115 ? 1 : 0)(y.getImageData(0, 0, GW, GH).data));
  if (document.fonts.check('900 20px "Chiron GoRound TC"', s)) masks[s] = m;
  return m;
}
function crowd(x, t, d) {
  const q = 60 / 104, b = (t - 1.8) / q, end = b >= 24;
  x.fillStyle = C.night; x.fillRect(0, 0, 960, 540);
  const plan = [[-9, '', C.pink, C.pink], [0, '生日', C.butter, C.cherry], [6, '快樂', C.cream, C.leaf], [12, d.to, C.cherry, C.pink], [18, '生日快樂', C.cherry, C.butter], [24, d.to, C.butter, C.cherry], [36, '♥', C.cherry, C.pink]];
  let p = 0; while (p < plan.length - 1 && b >= plan[p + 1][0] - .4) p++;
  const now = plan[p], old = plan[max(0, p - 1)], mn = now[1] === '' ? null : mask(now[1]), mo = old[1] === '' ? null : mask(old[1]), since = (b - now[0] + .4) * q;
  // 依顏色分批畫，五千張牌子也跑得動
  const lots = {};
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const n = j * GW + i, v = p ? clamp((since - i / GW * .55 - rnd(n) * .12) / .28) : 1, m = v > .5 ? mn : mo, set = v > .5 ? now : old;
    const wave = end ? sin(i / GW * TAU * 1.5 - t * 5) * 4 : sin(b * PI * 2 / 3 + i * .08) * 1.6, tone = rnd(n + 7) > .5 ? 0 : 1;
    ((lots[(m && m[n] ? set[2] : set[3]) + tone] ||= [])).push(i * 8, 34 + j * 9.6 + wave, abs(cos(v * PI)));
  }
  for (const k in lots) { x.fillStyle = k.slice(0, 7); x.globalAlpha = +k[7] ? 1 : .88; const a = lots[k]; for (let i = 0; i < a.length; i += 3) x.fillRect(a[i] + .4, a[i + 1] + 4.3 * (1 - a[i + 2]), 7.2, 8.6 * a[i + 2]); }
  x.globalAlpha = 1;
  if (end) for (let i = 0; i < 9; i++) { const k = floor(t * 3 + i * .37), u = (t * 3 + i * .37) % 1, a = rnd(k * 7 + i) * 960, h = 50 + rnd(k + i * 5) * 340; if (u < .5) { x.globalAlpha = 1 - u * 2; paint(x, `M${a - 13} ${h}H${a + 13}M${a} ${h - 13}V${h + 13}`, null, '#fff', 4); x.globalAlpha = 1; } }
  for (const s of [0, 1]) at(x, s * 960, 0, () => { x.fillStyle = 'rgb(255 247 238/.13)'; x.beginPath(); x.moveTo(20, 10); x.lineTo(560, 440); x.lineTo(250, 540); x.fill(); box(x, -10, -14, 86, 40, 6, C.ink); for (let i = 0; i < 6; i++) oval(x, 6 + i % 3 * 24, -2 + floor(i / 3) * 18, 8, 7, C.cream); }, 0, s ? -1 : 1, 1);
  const col = ['#470a19', '#5a1030', '#3a0714'];
  for (let r = 0; r < 2; r++) for (let i = -1; i < 14; i++) {
    const hop = abs(sin((b / (end ? .7 : 1.5) + rnd(i + r * 20) * .3) * PI)) * (end ? 26 : 10), a = i * 76 + r * 38 + 10, y = 486 + r * 38 - hop, c = col[(i + 3 + r) % 3];
    const sw = sin((b / 3 + r * .5) * TAU) * 14;
    if (end || (i + r) % 2) for (const s of [-1, 1]) { paint(x, `M${a + s * 22} ${y + 26}L${a + s * 32 + sw} ${y - 40}`, null, c, 13); }
    if ((i + r * 2) % 4 === 0) { paint(x, `M${a - 32 + sw} ${y - 40}V${y - 70}`, null, C.cream, 6); oval(x, a - 32 + sw, y - 74, 8, 11, C.butter); }
    oval(x, a, y, 26, 28, c); box(x, a - 34, y + 22, 68, 90, 26, c);
  }
  if (end) rain(x, t, 130);
}

const SHOWS = [
  { title: '五、四、三、二、一', src: 'countdown', dur: 22, draw: countdown },
  { title: '動物軍樂隊', src: 'band', dur: 37, draw: band },
  { title: '紅白機生日歌', src: 'chip', dur: 22, draw: chip },
  { title: '貓咪合唱團', src: 'cats', dur: 30, draw: cats },
  { title: '蛋糕舞廳', src: 'disco', dur: 37, draw: disco },
  { title: '全場為你排字', src: 'crowd', dur: 28, draw: crowd },
];
