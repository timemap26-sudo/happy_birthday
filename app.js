// 想換影片就改這裡：id 是 YouTube 網址 v= 後面那一段，影片必須允許嵌入。
const VIDEOS = [
  { id: 'cDuVTuztwko', title: '五、四、三、二、一' },
  { id: 'C0aECv8soHo', title: '中文生日快樂歌' },
  { id: 'oZ2bOaeaHXM', title: '山羊大合唱' },
  { id: '5NZhqNDSSGI', title: '理想混蛋〈祝你生日快樂〉' },
  { id: '8UE6gzNuUKo', title: '老鼠彈鋼琴' },
  { id: 'q5CUnuE3WRs', title: '企鵝跳舞' },
  { id: '7uqS6NQ07ao', title: '八萬人一起唱生日歌' },
];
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

  /* 影片 */
  let player, ready = false, now = 0, fails = 0, retried = -1, skipTimer;
  const api = new Promise((ok, no) => {
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no;
    document.head.append(s); setTimeout(no, 10000);
  });
  api.catch(() => {});

  $('programme').innerHTML = VIDEOS.map(v => `<li><button type="button">${esc(v.title)}</button></li>`).join('');
  const items = [...$('programme').querySelectorAll('button')];
  items.forEach((b, i) => { b.onclick = () => { fails = 0; play(i); }; });

  function play(i) {
    clearTimeout(skipTimer);
    if (i >= VIDEOS.length) return toGifts();
    now = i;
    $('showTitle').textContent = VIDEOS[i].title;
    $('showNote').textContent = '';
    $('next').textContent = i === VIDEOS.length - 1 ? '看完了，拆禮物' : '下一支';
    $('skip').hidden = i === VIDEOS.length - 1;
    items.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    if (ready) player.loadVideoById(VIDEOS[i].id);
    else if (player === null) embed();
  }
  // API 載不到時，退回普通的嵌入播放器，用「下一支」手動換。
  function embed() {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube.com/embed/${VIDEOS[now].id}?autoplay=1&playsinline=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; fullscreen'; f.title = VIDEOS[now].title;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    document.querySelector('.screen').replaceChildren(f);
  }
  function failed() {
    // YouTube 偶爾會臨時擋一下，同一支先重試一次再跳過。
    if (retried !== now) { retried = now; skipTimer = setTimeout(() => player.loadVideoById(VIDEOS[now].id), 800); return; }
    if (++fails >= 3) { $('showNote').textContent = '影片好像載不出來，先去拆禮物吧。'; return; }
    $('showNote').textContent = '這支現在播不了，幫你換下一支。';
    skipTimer = setTimeout(() => play(now + 1), 1800);
  }
  async function startShow() {
    screen('show', $('showTitle'));
    if (player) return play(0);
    play(0);
    try {
      const YT = await api;
      if (player) return;
      player = new YT.Player('player', {
        videoId: VIDEOS[now].id, width: '100%', height: '100%',
        playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
        events: {
          onReady: e => {
            ready = true;
            if ($('show').hidden) return;
            if (e.target.getVideoData?.().video_id !== VIDEOS[now].id) e.target.loadVideoById(VIDEOS[now].id); else e.target.playVideo();
          },
          onStateChange: e => { if ($('show').hidden) return; if (e.data === 1) fails = 0; if (e.data === 0) play(now + 1); },
          onError: () => { if (!$('show').hidden) failed(); },
        },
      });
    } catch { player = null; if (!$('show').hidden) embed(); }
  }
  $('open').onclick = () => {
    if ($('open').disabled) return;
    $('open').disabled = true;
    $('coverBox').classList.add('opened'); confetti();
    setTimeout(() => { startShow(); $('open').disabled = false; }, calm ? 0 : 900);
  };
  $('next').onclick = () => { fails = 0; play(now + 1); };
  $('skip').onclick = toGifts;
  $('again').onclick = () => { fails = 0; startShow(); };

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
    clearTimeout(skipTimer);
    if (ready) player.stopVideo(); else if (player === null) document.querySelector('.screen').replaceChildren();
    status(); screen('gifts', $('giftTitle')); confetti();
  }
}

const code = location.hash.match(/^#g=(.*)$/);
const data = code && unpack(code[1]);
data ? startParty(data) : startMake(!!code);
addEventListener('hashchange', () => location.reload());
