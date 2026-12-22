// 六份禮物。clue 是桌上看到的提示；open(body, data) 畫出內容，可回傳一個收尾函式。
const FORTUNES = [
  ['大吉', '今年不管排哪一排，都是你那排最快。'],
  ['上上籤', '冰箱打開，總會有你想吃的。'],
  ['大吉', '鬧鐘響之前就自然醒，而且睡得很飽。'],
  ['上籤', '猶豫很久的那件事，今年會有人推你一把。'],
  ['大吉', '忘記帶傘的日子，剛好都不下雨。'],
  ['上上籤', '發票會中。中多少看平常做人。'],
  ['上籤', '今年會交到一個半夜可以打電話的朋友。'],
  ['大吉', '手機電量永遠比你以為的多兩成。'],
];

let audio;
function chime(freq, vol = .22) {
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const t = audio.currentTime;
  for (const [mult, v, len] of [[1, vol, 1.5], [3, vol * .3, .6], [5.4, vol * .12, .25]]) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq * mult;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
  }
}
const html = (body, s) => { body.innerHTML = s; return q => body.querySelector(q); };

const GIFTS = [
  { clue: '聞起來甜甜的', title: '先吹蠟燭', open(body, d) {
    const $ = html(body, `<div>${cakeSVG(d.to, 5)}</div><p role="status">點一下火焰，把蠟燭吹熄</p>`);
    const all = [...body.querySelectorAll('.candle')];
    const blow = c => {
      if (c.classList.contains('out')) return;
      c.classList.add('out'); c.setAttribute('aria-label', '已經吹熄的蠟燭');
      const left = all.filter(x => !x.classList.contains('out')).length;
      $('p').textContent = left ? `還有 ${left} 根` : '許願吧。第三個願望放在心裡，不要說出來。';
      if (!left) confetti();
    };
    all.forEach(c => { c.onclick = () => blow(c); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blow(c); } }; });
  } },

  { clue: '搖起來叮叮噹噹', title: '一個音樂盒', open(body) {
    const N = { G: 392, A: 440, B: 493.9, C: 523.3, D: 587.3, E: 659.3, F: 698.5, H: 784 };
    // 音、拍數、對應第幾個字（祝你生日快樂 ×4）
    const song = 'G.75 G.25 A1 G1 C1 B2 G.75 G.25 A1 G1 D1 C2 G.75 G.25 H1 E1 C1 B1 A1 F.75 F.25 E1 C1 D1 C2'.split(' ')
      .map((s, i) => [N[s[0]], +s.slice(1), i < 18 ? i : i - 1]);
    const $ = html(body, `<div class="lyric" aria-hidden="true">${[...'祝你生日快樂'.repeat(4)].map(c => `<span>${c}</span>`).join('')}</div>
      <button class="crank" type="button" aria-label="轉動音樂盒"><svg viewBox="0 0 290 190" aria-hidden="true">
      <path d="M36 178h190l-8 8H48z" fill="#470a19" opacity=".25"/><rect x="30" y="62" width="180" height="116" rx="10" fill="#c8102e"/><rect x="160" y="62" width="50" height="116" rx="10" fill="#8f0a20"/><rect x="22" y="48" width="196" height="24" rx="8" fill="#ff8aa6"/>
      <rect x="54" y="92" width="110" height="60" rx="8" fill="#fff7ee"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${64 + i * 13} 98v${46 - i * 4}" stroke="#1f6b4f" stroke-width="7" stroke-linecap="round"/>`).join('')}
      <circle cx="222" cy="112" r="14" fill="#e2ab1b"/><g class="arm"><path d="M222 112V62" stroke="#ffd54a" stroke-width="10" stroke-linecap="round"/><circle cx="222" cy="56" r="15" fill="#1f6b4f"/><circle cx="217" cy="51" r="4" fill="#7fb59c"/></g></svg></button>
      <p role="status">按住把手，把整首歌轉完</p>`);
    const chars = body.querySelectorAll('.lyric span'), arm = $('.arm');
    let i = 0, turn = 0, timer, held = false;
    const step = () => {
      if (i === song.length) { i = 0; chars.forEach(c => c.classList.remove('on')); $('p').textContent = '再來一次'; }
      const [f, beat, ch] = song[i++];
      chime(f); chars[ch].classList.add('on');
      arm.style.transform = `rotate(${turn += 45}deg)`;
      if (i === song.length) { held = false; $('p').textContent = '轉完了！想再聽就再轉一次'; confetti(80); }
      return beat * 460;
    };
    const run = () => { if (held) timer = setTimeout(run, step()); };
    const stop = () => { held = false; clearTimeout(timer); };
    const b = $('.crank');
    b.onpointerdown = () => { stop(); held = true; run(); };
    b.onclick = e => { if (!e.detail) step(); };
    b.oncontextmenu = e => e.preventDefault();
    addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
    return () => { stop(); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
  } },

  { clue: '扁扁的，很輕', title: '一封信', open(body, d) {
    html(body, `<div class="letter"><p>${esc(d.to)}：</p><p>${esc(d.msg || '生日快樂！\n謝謝你出生在這個世界上，讓身邊的人多了很多開心的日子。新的一歲，吃好、睡好、玩得盡興。')}</p>${d.from ? `<p class="sign">${esc(d.from)}</p>` : ''}</div>`);
  } },

  { clue: '寫著「請刮開」', title: '刮刮樂', open(body, d) {
    const $ = html(body, `<div class="coupon"><span>${esc(d.prize || '今天你最大，什麼都聽你的')}</span><canvas aria-hidden="true"></canvas></div><p role="status">用手指刮開銀色的地方</p><button class="link" type="button">懶得刮，直接看</button>`);
    const c = $('canvas'), r = c.getBoundingClientRect(), x = c.getContext('2d', { willReadFrequently: true });
    const label = $('.coupon span'), W = c.width = Math.round(r.width), H = c.height = Math.round(r.height);
    label.style.visibility = 'hidden';
    x.fillStyle = '#b9adb1'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#d3c9cc'; x.font = `900 26px ${FACE}`; x.rotate(-.35);
    for (let j = -2; j < 12; j++) for (let k = -2; k < 7; k++) x.fillText('刮刮樂', k * 116 + (j % 2) * 58 - 40, j * 44 + 30);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 42; x.lineCap = x.lineJoin = 'round';
    label.style.visibility = '';
    let last, done = false;
    const reveal = () => {
      if (done) return; done = true;
      c.style.opacity = 0; c.style.pointerEvents = 'none'; $('.link').remove();
      $('p').textContent = d.from ? `找${d.from}兌換，沒有使用期限` : '找送你這份禮物的人兌換，沒有使用期限';
      confetti();
    };
    const pos = e => { const q = c.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
    const rub = e => { if (!last) return; const p = pos(e); x.beginPath(); x.moveTo(...last); x.lineTo(p[0] + .1, p[1]); x.stroke(); last = p; };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); last = pos(e); rub(e); };
    c.onpointermove = rub;
    c.onpointerup = c.onpointercancel = () => {
      last = null;
      const px = x.getImageData(0, 0, W, H).data;
      let clear = 0, n = 0;
      for (let k = 3; k < px.length; k += 64) { n++; if (px[k] < 40) clear++; }
      if (clear / n > .45) reveal();
    };
    $('.link').onclick = reveal;
  } },

  { clue: '會發光，小心拿', title: '點一下天空，放你自己的煙火', cls: 'fire', open(body, d) {
    const c = html(body, '<canvas class="sky" role="img"></canvas>')('canvas'), x = c.getContext('2d');
    c.setAttribute('aria-label', `煙火在夜空排出「${d.to}」`);
    const col = ['#ffd54a', '#ff8aa6', '#ffb9cc', '#8fe0bd', '#ff9d5c'];
    let W, H, alive = true, sparks = [], pts = [], nextName = 0, nextBurst = 0, last = performance.now();
    const layout = () => {
      const q = Math.min(devicePixelRatio, 2);
      W = c.clientWidth; H = c.clientHeight; c.width = W * q; c.height = H * q; x.setTransform(q, 0, 0, q, 0, 0);
      const { size, lines } = fitText(d.to, W * .84, H * .42), fs = Math.min(size, 230);
      const o = document.createElement('canvas'), y = o.getContext('2d', { willReadFrequently: true });
      o.width = W; o.height = H;
      y.font = `900 ${fs}px ${FACE}`; y.textAlign = 'center'; y.textBaseline = 'middle';
      lines.forEach((l, i) => y.fillText(l, W / 2, H * .42 + (i - (lines.length - 1) / 2) * fs * 1.12));
      const px = y.getImageData(0, 0, W, H).data, gap = Math.max(3, Math.round(fs / 26));
      pts = [];
      for (let j = 0; j < H; j += gap) for (let i = 0; i < W; i += gap) if (px[(j * W + i) * 4 + 3] > 128) pts.push([i, j]);
      if (calm) { x.fillStyle = '#ffd54a'; for (const p of pts) x.fillRect(p[0], p[1], gap * .6, gap * .6); }
    };
    const burst = (bx, by) => {
      const k = col[Math.random() * 5 | 0], v = 2 + Math.random() * 2.4;
      for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283, s = v * (.45 + Math.random() * .6); sparks.push({ x: bx, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 80, c: k }); }
    };
    const spell = () => { const k = col[Math.random() * 3 | 0]; for (const [px, py] of pts) sparks.push({ x: W / 2, y: H * .42, tx: px + (Math.random() - .5), ty: py, vx: 0, vy: 0, life: 260 + Math.random() * 40, c: k }); };
    const tick = t => {
      if (!alive) return;
      const k = Math.min((t - last) / 16.7, 3); last = t;
      x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgb(43 6 16/.24)'; x.fillRect(0, 0, W, H);
      if (t > nextName) { spell(); nextName = t + 6500; }
      if (t > nextBurst) { burst(W * (.12 + Math.random() * .76), H * (.1 + Math.random() * .6)); nextBurst = t + 700 + Math.random() * 700; }
      for (const s of sparks) {
        s.life -= k;
        if (s.tx != null && s.life > 70) { s.x += (s.tx - s.x) * .09 * k; s.y += (s.ty - s.y) * .09 * k; }
        else { s.vy += .035 * k; s.vx *= .985 ** k; s.x += s.vx * k; s.y += s.vy * k; }
        x.globalAlpha = Math.max(0, Math.min(1, s.life / 45)); x.fillStyle = s.c; x.fillRect(s.x - 1.2, s.y - 1.2, 2.4, 2.4);
      }
      x.globalAlpha = 1; sparks = sparks.filter(s => s.life > 0);
      requestAnimationFrame(tick);
    };
    fontReady(d.to).then(() => { if (!alive) return; layout(); if (!calm) requestAnimationFrame(tick); });
    c.onpointerdown = e => { if (!calm) burst(e.clientX, e.clientY); };
    addEventListener('resize', layout);
    return () => { alive = false; removeEventListener('resize', layout); };
  } },

  { clue: '裡面有東西在滾', title: '抽一支今年的籤', open(body) {
    const $ = html(body, `<div class="tube"><svg viewBox="0 0 150 200" aria-hidden="true">
      <ellipse cx="75" cy="78" rx="42" ry="12" fill="#470a19"/>
      ${[[46, -11], [58, -5], [87, 5], [99, 11]].map(([x, r], i) => `<g transform="rotate(${r} ${x} 140)"><rect x="${x - 4}" y="${38 + i % 3 * 7}" width="8" height="100" rx="2" fill="#f1c98e"/><rect x="${x - 4}" y="${38 + i % 3 * 7}" width="8" height="13" rx="2" fill="#c8102e"/></g>`).join('')}
      <g class="pick"><rect x="69" y="32" width="12" height="110" rx="2" fill="#ffe0ad"/><rect x="69" y="32" width="12" height="18" rx="2" fill="#c8102e"/></g>
      <path d="M33 78a42 12 0 0 0 84 0v104a42 12 0 0 1-84 0z" fill="#1f6b4f"/><path d="M94 88.500a42 12 0 0 0 23-10.500v104a42 12 0 0 1-23 10.500z" fill="#17523c"/>
      <path d="M33 90a42 12 0 0 0 84 0v9a42 12 0 0 1-84 0zM33 168a42 12 0 0 0 84 0v9a42 12 0 0 1-84 0z" fill="#ffd54a"/>
      <rect x="52" y="114" width="42" height="52" rx="5" fill="#fff7ee"/><text x="73" y="151" text-anchor="middle" font-size="32" font-weight="900" fill="#c8102e" font-family='${FACE}'>籤</text></svg></div>
      <div class="lot" role="status"><p>搖一搖籤筒</p></div><button class="btn ghost" type="button">搖籤筒</button>`);
    const tube = $('.tube'), lot = $('.lot'), b = $('.btn');
    let prev = -1, timer;
    b.onclick = () => {
      b.disabled = true; tube.className = 'tube'; void tube.offsetWidth; tube.classList.add('shake');
      timer = setTimeout(() => {
        let n; do n = Math.random() * FORTUNES.length | 0; while (n === prev); prev = n;
        tube.className = 'tube drawn'; lot.innerHTML = `<b>${FORTUNES[n][0]}</b>${FORTUNES[n][1]}`;
        b.textContent = '不滿意，再抽一次'; b.disabled = false;
      }, calm ? 0 : 750);
    };
    return () => clearTimeout(timer);
  } },
];
