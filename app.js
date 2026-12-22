const $ = id => document.getElementById(id);

/* ---------- 連結：資料放在 # 後面，不會送到伺服器 ---------- */
const pack = d => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([d.to, d.from, d.msg, d.prize]))))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function unpack(s) {
  try {
    const raw = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    const a = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
    const cut = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
    const d = { to: cut(a[0], 20), from: cut(a[1], 20), msg: cut(a[2], 300), prize: cut(a[3], 30) };
    return d.to ? d : null;
  } catch { return null; }
}
function screen(id, title) {
  for (const m of document.querySelectorAll('main')) m.hidden = m.id !== id;
  scrollTo(0, 0);
  if (title) title.focus({ preventScroll: true });
}

/* ---------- 製作頁 ---------- */
function startMake(broken) {
  $('broken').hidden = !broken;
  const read = () => ({ to: $('to').value.trim(), from: $('from').value.trim(), msg: $('msg').value.trim(), prize: $('prize').value.trim() });
  const draw = () => { $('makeCake').innerHTML = cakeSVG($('to').value.trim() || '生日快樂'); };
  const link = () => {
    const d = read();
    $('result').hidden = !d.to;
    if (!d.to) return;
    const url = location.href.split('#')[0] + '#g=' + pack(d);
    $('resultTitle').textContent = `給${d.to}的連結做好了`;
    $('link').value = $('preview').href = url;
    $('copy').textContent = '複製連結';
  };
  let made = false;
  $('to').oninput = () => { draw(); fontReady($('to').value).then(draw); };
  $('form').oninput = () => { if (made) link(); };
  $('form').onsubmit = e => {
    e.preventDefault();
    if (!read().to) { $('to').value = ''; $('to').reportValidity(); return; }
    made = true; link();
    $('resultTitle').focus({ preventScroll: true });
    $('result').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  };
  $('link').onfocus = () => $('link').select();
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText($('link').value); $('copy').textContent = '複製好了'; }
    catch {
      $('link').focus(); $('link').select();
      $('copy').textContent = document.execCommand('copy') ? '複製好了' : '請長按網址複製';
    }
  };
  $('share').hidden = !navigator.share;
  $('share').onclick = () => navigator.share({ text: `${read().to}，有個東西要給你`, url: $('link').value }).catch(() => {});
  screen('make'); draw(); fontReady('生日快樂').then(draw);
}

/* ---------- 壽星看到的 ---------- */
function startParty(d) {
  document.title = `給${d.to}的生日驚喜`;
  $('coverTitle').textContent = `給${d.to}`;
  $('coverBox').innerHTML = giftSVG(0, 'coverWrap').replace('viewBox="0 0 200 216"', 'viewBox="14 38 172 178"');
  screen('cover');

  /* 影片：聲音是主時鐘，畫面照著 currentTime 畫 */
  const cv = $('film'), x = cv.getContext('2d'), sound = new Audio();
  sound.preload = 'auto';
  let now = 0, drag = false;
  document.body.append(footage);
  fontReady(d.to + '生日快樂祝你喵過關準備好了嗎！，');

  $('programme').innerHTML = SHOWS.map(v => `<li><button type="button">${v.title}</button></li>`).join('');
  const items = [...$('programme').querySelectorAll('button')];
  items.forEach((b, i) => { b.onclick = () => play(i); });

  function play(i) {
    if (i >= SHOWS.length) return toGifts();
    now = i;
    const s = SHOWS[i], last = i === SHOWS.length - 1;
    $('showTitle').textContent = s.title;
    $('showNote').textContent = '';
    $('next').textContent = last ? '看完了，拆禮物' : '下一段';
    $('skip').hidden = last;
    items.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    if (i === 0) footage.load();
    sound.src = `media/${s.src}.mp3`;
    resume();
    if (!last) fetch(`media/${SHOWS[i + 1].src}.mp3`).catch(() => {});
  }
  const resume = () => sound.play().catch(e => { if (e.name === 'NotAllowedError') $('showNote').textContent = '點一下畫面開始播放'; });
  const toggle = () => sound.paused ? resume() : sound.pause();
  const sync = () => {
    $('toggle').setAttribute('aria-label', sound.paused ? '播放' : '暫停');
    $('toggle').classList.toggle('paused', sound.paused);
    if (!sound.paused) $('showNote').textContent = '';
  };
  sound.onplay = sound.onpause = sync;
  sound.onended = () => { if (!$('show').hidden) play(now + 1); };
  sound.onerror = () => { if (!$('show').hidden) $('showNote').textContent = '這段載不出來。檢查一下網路，或先看下一段。'; };
  $('toggle').onclick = cv.onclick = toggle;
  $('seek').oninput = () => { drag = true; sound.currentTime = $('seek').value / 1000 * (sound.duration || SHOWS[now].dur); };
  $('seek').onchange = () => { drag = false; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) sound.pause(); });

  function frame() {
    if ($('show').hidden) { footage.pause(); return; }
    const w = Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2)), h = Math.round(w * 9 / 16);
    if (w && cv.width !== w) { cv.width = w; cv.height = h; }
    const len = sound.duration || SHOWS[now].dur, t = sound.currentTime;
    x.setTransform(cv.width / 960, 0, 0, cv.height / 540, 0, 0);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    SHOWS[now].draw(x, t, d, !sound.paused);
    if (SHOWS[now].draw !== countdown) footage.pause();
    if (!drag) $('seek').value = t / len * 1000;
    $('seek').style.setProperty('--p', t / len * 100 + '%');
    requestAnimationFrame(frame);
  }
  function startShow() {
    const idle = $('show').hidden;
    screen('show', $('showTitle'));
    if (idle) requestAnimationFrame(frame);
  }
  $('open').onclick = () => {
    if ($('open').disabled) return;
    $('open').disabled = true;
    $('coverBox').classList.add('opened'); confetti();
    play(0); // 要在點擊當下開始播，手機才准許出聲音
    setTimeout(() => { startShow(); $('open').disabled = false; }, calm ? 0 : 900);
  };
  $('next').onclick = () => play(now + 1);
  $('skip').onclick = toGifts;
  $('again').onclick = () => { play(0); startShow(); };

  /* 禮物 */
  const opened = new Set();
  let cleanup, busy = false;
  $('table').innerHTML = GIFTS.map((g, i) => `<button class="gift" type="button"><span class="art">${giftSVG(i)}</span><span class="tag">${g.clue}</span></button>`).join('');
  [...$('table').children].forEach((b, i) => {
    b.onclick = () => {
      if (busy) return;
      busy = true;
      const first = !opened.has(i);
      opened.add(i); b.classList.add('opened');
      setTimeout(() => { busy = false; openBox(GIFTS[i]); b.querySelector('.tag').textContent = '拆開了，再看一次'; }, first && !calm ? 650 : 0);
    };
  });
  function openBox(g) {
    $('boxTitle').textContent = g.title;
    $('box').className = g.cls || '';
    $('boxBody').replaceChildren();
    $('box').showModal();
    $('box').scrollTop = 0;
    cleanup = g.open($('boxBody'), d);
  }
  $('close').onclick = () => $('box').close();
  $('box').onclose = () => {
    cleanup?.(); cleanup = null; $('boxBody').replaceChildren(); status();
  };
  function status() {
    const left = GIFTS.length - opened.size, done = !left;
    $('giftTitle').textContent = done ? `${d.to}，生日快樂！` : `${d.to}，這些都是你的`;
    $('giftNote').textContent = done ? '六份都拆完了。想再看哪一份，點它就好。' : opened.size ? `還有 ${left} 份沒拆` : '先拆哪一份都可以。';
    if (done && $('finale').hidden) { $('finale').hidden = false; scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); confetti(220); }
  }
  function toGifts() {
    sound.pause(); footage.pause();
    status(); screen('gifts', $('giftTitle')); confetti();
  }
}

const code = location.hash.match(/^#g=(.*)$/);
const data = code && unpack(code[1]);
data ? startParty(data) : startMake(!!code);
addEventListener('hashchange', () => location.reload());
