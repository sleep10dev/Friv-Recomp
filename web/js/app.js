/* Friv Classic Reborn — launcher */
(function () {
  'use strict';

  const GAMES = (window.FRIV_GAMES || []).slice();
  GAMES.forEach(g => { if (!g.cats || !g.cats.length) g.cats = ['Diversos']; });
  const BY_ID = new Map(GAMES.map(g => [g.id, g]));
  const CATS = (function () {
    const counts = new Map();
    GAMES.forEach(g => g.cats.forEach(c => counts.set(c, (counts.get(c) || 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }));
  })();

  const LS = {
    get(key, fallback) {
      try { const raw = localStorage.getItem('fcr:' + key); return raw ? JSON.parse(raw) : fallback; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('fcr:' + key, JSON.stringify(value)); } catch (e) { /* quota */ }
    }
  };

  const state = {
    query: '',
    cat: 'Todas',
    view: 'all',
    favs: new Set(LS.get('favs', [])),
    recent: LS.get('recent', []).filter(r => BY_ID.has(r.id)),
    pad: LS.get('pad', null),
    current: null
  };

  if (window.RufflePlayer) {
    window.RufflePlayer.config = {
      autoplay: 'on',
      /* 'hidden' escondia o botão que o Ruffle mostra quando o navegador barra
         o som: o jogo ficava mudo sem nenhum jeito de ligar o áudio. */
      unmuteOverlay: 'visible',
      letterbox: 'on',
      scale: 'showAll',
      quality: 'high',
      backgroundColor: '#000000',
      splashScreen: false,
      contextMenu: 'on',
      openUrlMode: 'allow',
      allowNetworking: 'all',
      warnOnUnsupportedContent: false,
      logLevel: 'error'
    };
  }

  const $ = sel => document.querySelector(sel);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const thumbUrl = g => 'thumbs/' + g.id + '.webp';

  /* ---------------- cards ---------------- */

  function makeCard(g, opts = {}) {
    const card = el('a', 'card');
    card.href = '#/jogo/' + g.id;
    card.dataset.id = g.id;
    card.setAttribute('aria-label', g.title);

    const thumb = el('div', 'card-thumb');
    const img = el('img');
    img.loading = opts.eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.alt = g.title;
    img.src = thumbUrl(g);
    img.addEventListener('error', () => {
      img.remove();
      let h = 0;
      for (let i = 0; i < g.id.length; i++) h = (h * 31 + g.id.charCodeAt(i)) % 360;
      thumb.style.background = 'linear-gradient(140deg, hsl(' + h + ' 78% 48%), hsl(' + ((h + 48) % 360) + ' 82% 38%))';
      thumb.appendChild(el('span', 'card-initial', g.title.trim().charAt(0).toUpperCase()));
    });
    thumb.appendChild(img);

    const play = el('div', 'card-play');
    play.appendChild(el('span', null, '▶ Jogar'));
    thumb.appendChild(play);
    card.appendChild(thumb);

    const body = el('div', 'card-body');
    const title = el('span', 'card-title', g.title);
    body.appendChild(title);
    if (g.kind === 'html') body.appendChild(el('span', 'card-flag', 'HTML5'));
    card.appendChild(body);

    const fav = el('button', 'card-fav' + (state.favs.has(g.id) ? ' on' : ''));
    fav.type = 'button';
    fav.title = 'Favoritar';
    fav.setAttribute('aria-label', 'Favoritar ' + g.title);
    fav.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z"/></svg>';
    fav.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      toggleFav(g.id);
    });
    card.appendChild(fav);

    if (opts.tabindex === 0) card.tabIndex = 0; else card.tabIndex = -1;
    return card;
  }

  function toggleFav(id) {
    if (state.favs.has(id)) state.favs.delete(id); else state.favs.add(id);
    LS.set('favs', [...state.favs]);
    document.querySelectorAll('.card[data-id="' + cssEscape(id) + '"] .card-fav').forEach(b => b.classList.toggle('on', state.favs.has(id)));
    if (state.current && state.current.id === id) $('#player-fav').classList.toggle('on', state.favs.has(id));
    renderFavRail();
    updateNav();
  }

  function cssEscape(s) { return window.CSS && CSS.escape ? CSS.escape(s) : s; }

  /* ---------------- library ---------------- */

  function filtered() {
    const q = state.query.trim().toLowerCase();
    let list = GAMES;
    if (state.view === 'fav') list = list.filter(g => state.favs.has(g.id));
    if (state.cat !== 'Todas') list = list.filter(g => g.cats.includes(state.cat));
    if (q) {
      list = list.filter(g => g.title.toLowerCase().includes(q) || (g.desc || '').toLowerCase().includes(q));
    }
    return list;
  }

  function renderGrid() {
    const grid = $('#grid');
    const list = filtered();
    const frag = document.createDocumentFragment();
    list.forEach((g, i) => frag.appendChild(makeCard(g, { tabindex: i === 0 ? 0 : -1, eager: i < 40 })));
    grid.replaceChildren(frag);
    $('#empty').hidden = list.length > 0;

    const title = state.view === 'fav' ? 'Favoritos' : state.cat === 'Todas' ? 'Todos os jogos' : state.cat;
    $('#library-title').textContent = state.query ? 'Resultados' : title;
    const meta = list.length === 1 ? '1 jogo' : list.length + ' jogos';
    $('#library-meta').textContent = state.query
      ? meta + ' para “' + state.query + '”'
      : meta + (state.view === 'fav' ? ' salvos neste dispositivo' : ' · ordem alfabética');
  }

  function renderChips() {
    const chips = $('#chips');
    const frag = document.createDocumentFragment();
    const all = [{ name: 'Todas', n: GAMES.length }].concat(CATS);
    all.forEach(c => {
      const b = el('button', 'chip', c.name + ' ');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(state.cat === c.name));
      const n = el('span', 'chip-n', String(c.n));
      b.appendChild(n);
      b.addEventListener('click', () => {
        state.cat = c.name;
        renderChips();
        renderGrid();
      });
      frag.appendChild(b);
    });
    chips.replaceChildren(frag);
  }

  function renderFavRail() {
    const rail = $('#rail-fav');
    const track = $('#fav-track');
    const favs = [...state.favs].map(id => BY_ID.get(id)).filter(Boolean).slice(0, 18);
    rail.hidden = favs.length === 0 || state.view === 'fav';
    if (!rail.hidden) {
      const frag = document.createDocumentFragment();
      favs.forEach(g => frag.appendChild(makeCard(g)));
      track.replaceChildren(frag);
    }
  }

  function renderRecentRail() {
    const rail = $('#rail-recent');
    const track = $('#recent-track');
    const recent = state.recent.map(r => BY_ID.get(r.id)).filter(Boolean).slice(0, 14);
    rail.hidden = recent.length === 0;
    if (!rail.hidden) {
      const frag = document.createDocumentFragment();
      recent.forEach(g => frag.appendChild(makeCard(g)));
      track.replaceChildren(frag);
    }
    const resume = $('#btn-resume');
    if (recent.length) {
      resume.hidden = false;
      $('#resume-title').textContent = '· ' + recent[0].title;
      resume.dataset.id = recent[0].id;
    } else {
      resume.hidden = true;
    }
  }

  function updateNav() {
    $('#nav-all').classList.toggle('active', state.view === 'all');
    $('#nav-fav').classList.toggle('active', state.view === 'fav');
    $('#nav-fav').setAttribute('aria-pressed', String(state.view === 'fav'));
  }

  function setView(v) {
    state.view = v;
    if (v === 'fav') state.cat = 'Todas';
    updateNav();
    renderChips();
    renderGrid();
    renderFavRail();
    if (location.hash !== '#/' && location.hash !== '') location.hash = '#/';
    $('#library').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function markRecent(g) {
    state.recent = [{ id: g.id, t: Date.now() }].concat(state.recent.filter(r => r.id !== g.id)).slice(0, 24);
    LS.set('recent', state.recent);
    renderRecentRail();
  }

  /* ---------------- player ---------------- */

  let rufflePlayer = null;
  let openSeq = 0;

  /* ---------------- controles na tela ----------------
     Muitos jogos do Friv só respondem ao teclado. Em vez de esperar um teclado
     físico, os botões da tela emitem KeyboardEvent no player do Ruffle — a mesma
     via que o teclado virtual do próprio Ruffle usa. */
  const PAD_KEYS = {
    ArrowUp: ['ArrowUp', 38],
    ArrowDown: ['ArrowDown', 40],
    ArrowLeft: ['ArrowLeft', 37],
    ArrowRight: ['ArrowRight', 39],
    Space: [' ', 32],
    Enter: ['Enter', 13],
    ControlLeft: ['Control', 17],
    KeyZ: ['z', 90],
    KeyX: ['x', 88],
    KeyA: ['a', 65],
    KeyS: ['s', 83],
    KeyD: ['d', 68]
  };

  function padKey(code, down) {
    const p = $('#stage ruffle-player');
    const info = PAD_KEYS[code];
    if (!p || !info) return;
    try { p.focus({ preventScroll: true }); } catch (e) { /* noop */ }
    const ev = new KeyboardEvent(down ? 'keydown' : 'keyup', {
      key: info[0], code, bubbles: true, cancelable: true, composed: true
    });
    Object.defineProperty(ev, 'keyCode', { get: () => info[1] });
    Object.defineProperty(ev, 'which', { get: () => info[1] });
    ev.fcrPad = true;
    /* Dispara dentro do shadow root: o evento sobe (composed) e alcança ouvintes
       do próprio Ruffle, do host, do documento e da janela de uma só vez. */
    const sr = p.shadowRoot;
    const inner = sr && (sr.querySelector('ruffle-container') || sr.querySelector('ruffle-stage') || sr.querySelector('canvas'));
    (inner || p).dispatchEvent(ev);
  }

  function padOn() {
    if (state.pad === null) return window.matchMedia('(pointer: coarse)').matches;
    return !!state.pad;
  }

  function syncPad() {
    const pad = $('#touchpad');
    const btn = $('#player-pad');
    const on = !!state.current && state.current.kind === 'flash' && padOn();
    pad.hidden = !on;
    btn.hidden = !state.current || state.current.kind !== 'flash';
    btn.classList.toggle('on', padOn());
    btn.setAttribute('aria-pressed', String(padOn()));
  }

  /* URL absoluta a partir do documento: independe de /index.html, de hash routing
     e de a página ter sido aberta em http://, file:// ou dentro do app desktop. */
  function gameUrl(g) {
    const rel = 'games/' + g.file.split('/').map(encodeURIComponent).join('/');
    return new URL(rel, document.baseURI).href;
  }

  function clearStage() {
    const stage = $('#stage');
    [...stage.querySelectorAll('ruffle-player, iframe, ruffle-embed')].forEach(n => n.remove());
    if (rufflePlayer) { try { rufflePlayer.destroy(); } catch (e) {} rufflePlayer = null; }
  }

  /* HEAD antes de criar o player: se o arquivo não responde, mostra o motivo real
     (caminho + status HTTP) em vez de deixar o Ruffle exibir erro genérico. */
  async function probe(url) {
    if (!/^https?:/i.test(location.protocol)) return { ok: true, checked: false };
    try {
      const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      if (r.status === 405 || r.status === 501) return { ok: true, checked: false };
      return { ok: r.ok, checked: true, status: r.status, size: Number(r.headers.get('content-length') || 0) };
    } catch (e) {
      return { ok: true, checked: false };
    }
  }

  async function openGame(id, opts = {}) {
    const g = BY_ID.get(id);
    if (!g) { location.hash = '#/'; return; }
    state.current = g;
    markRecent(g);

    const token = ++openSeq;
    const live = () => token === openSeq;
    const player = $('#player');
    player.hidden = false;
    document.body.style.overflow = 'hidden';
    if (location.hash !== '#/jogo/' + id) history.pushState(null, '', '#/jogo/' + id);

    $('#player-name').textContent = g.title;
    $('#player-desc').textContent = g.desc || (g.cats.join(' · ') || '');
    $('#player-fav').classList.toggle('on', state.favs.has(g.id));

    const stage = $('#stage');
    const loading = $('#stage-loading');
    const error = $('#stage-error');
    loading.classList.remove('hide');
    loading.hidden = false;
    error.hidden = true;
    $('#stage-error-detail').textContent = '';
    clearStage();

    const url = gameUrl(g);
    const shown = decodeURIComponent(url).replace(/^.*\/games\//, 'games/');

    let settled = false;
    const done = () => {
      if (settled || !live()) return;
      settled = true;
      loading.classList.add('hide');
      setTimeout(() => { if (settled) loading.hidden = true; }, 320);
    };
    const fail = detail => {
      if (settled || !live()) return;
      settled = true;
      loading.hidden = true;
      error.hidden = false;
      $('#stage-error-detail').textContent = detail || '';
    };

    const notFound = status => fail(shown + ' — o servidor respondeu HTTP ' + status + '; o arquivo do jogo não foi encontrado.');

    /* Sem internet, um jogo que nunca foi aberto não está no cache do service
       worker: avisa isso em vez de mostrar o erro genérico do Ruffle. */
    const offlineHint = () => navigator.onLine === false
      ? '\n\nVocê está offline: este jogo ainda não foi aberto com internet, então não está guardado neste dispositivo. Os jogos já abertos continuam funcionando offline.'
      : '';

    const seen = await probe(url);
    if (!live()) return;
    if (seen.checked && !seen.ok) return notFound(seen.status);

    /* Offline, confere o cache antes de montar o player: assim o aviso é claro
       em vez de depender do erro do Ruffle. */
    if (navigator.onLine === false && window.caches) {
      let cached = null;
      try { cached = await caches.match(url); } catch (e) { /* sem Cache API */ }
      if (!cached) return fail(shown + ' — você está offline e este jogo nunca foi aberto com internet, então ele não está guardado neste dispositivo. Os jogos já abertos continuam funcionando offline.');
    }

    if (g.kind === 'flash') {
      const ruffle = window.RufflePlayer && window.RufflePlayer.newest && window.RufflePlayer.newest();
      if (!ruffle) return fail('O Ruffle não inicializou. Recarregue a página e tente de novo.');
      /* Alguns SWFs carregam arquivos ao lado de si mesmos (níveis, sons, músicas),
         como o Power Pamplona com a pasta content/. Sem isso o Ruffle resolve
         esses caminhos a partir da página e os arquivos dão 404. */
      const dir = g.file.includes('/') ? g.file.slice(0, g.file.lastIndexOf('/') + 1) : '';
      if (window.RufflePlayer.config) window.RufflePlayer.config.base = new URL('games/' + dir, document.baseURI).href;
      const p = ruffle.createPlayer();
      p.id = 'ruffle-' + g.id;
      p.style.width = '100%';
      p.style.height = '100%';
      p.addEventListener('loadedmetadata', done);
      p.addEventListener('loadeddata', done);
      p.addEventListener('error', () => fail(shown + ' — o Ruffle não conseguiu abrir este SWF (arquivo inválido ou corrompido).' + offlineHint()));
      stage.appendChild(p);
      rufflePlayer = p;
      const timeout = setTimeout(() => fail(shown + ' — o Ruffle não terminou de carregar o arquivo em 30 s.'), 30000);
      try {
        await p.load(url);
        clearTimeout(timeout);
        if (live()) done();
      } catch (err) {
        clearTimeout(timeout);
        console.error('falha ao carregar ' + url, err);
        fail(shown + ' — falha ao carregar: ' + (err && err.message ? err.message : String(err)) + offlineHint());
      }
    } else {
      const frame = document.createElement('iframe');
      frame.src = url;
      frame.title = g.title;
      frame.allow = 'autoplay; fullscreen; gamepad; clipboard-write';
      frame.addEventListener('load', done);
      frame.addEventListener('error', () => fail(shown + ' — o navegador não conseguiu abrir o arquivo do jogo.'));
      stage.appendChild(frame);
      setTimeout(() => fail(shown + ' — o jogo HTML5 não terminou de carregar em 30 s.'), 30000);
    }
    syncPad();
    if (opts.autoplay) document.activeElement && document.activeElement.blur();
  }

  function closePlayer(opts = {}) {
    if (!state.current) return;
    openSeq++;
    clearStage();
    state.current = null;
    $('#player').hidden = true;
    document.body.style.overflow = '';
    syncPad();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (!opts.keepHash) history.pushState(null, '', '#/');
  }

  function fullscreen() {
    const player = $('#player');
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    if (player.requestFullscreen) player.requestFullscreen().catch(() => {});
  }

  function randomGame() {
    const pool = GAMES.filter(g => !state.current || g.id !== state.current.id);
    const g = pool[Math.floor(Math.random() * pool.length)];
    openGame(g.id);
  }

  /* ---------------- routing ---------------- */

  function route() {
    const hash = location.hash || '#/';
    const m = hash.match(/^#\/jogo\/(.+)$/);
    if (m) {
      const id = decodeURIComponent(m[1]);
      /* No Chromium, mudar location.hash dispara popstate E hashchange: sem esta
         guarda o jogo é aberto duas vezes (dois players, download duplicado). */
      if (state.current && state.current.id === id) return;
      openGame(id);
    } else if (state.current) closePlayer({ keepHash: true });
  }

  /* ---------------- init ---------------- */

  function init() {
    $('#hero-count').textContent = GAMES.length;
    $('#about-count').textContent = GAMES.length;
    $('#stat-flash').textContent = GAMES.filter(g => g.kind === 'flash').length;
    $('#stat-html').textContent = GAMES.filter(g => g.kind === 'html').length;

    renderChips();
    renderGrid();
    renderFavRail();
    renderRecentRail();
    updateNav();

    document.querySelectorAll('[data-thumb]').forEach(img => {
      img.src = 'thumbs/' + img.dataset.thumb + '.webp';
      img.addEventListener('error', () => { img.parentElement.style.display = 'none'; });
    });

    const search = $('#q');
    let t = null;
    search.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        state.query = search.value;
        renderGrid();
      }, 120);
    });
    search.addEventListener('keydown', e => {
      if (e.key === 'Escape') { search.value = ''; state.query = ''; renderGrid(); search.blur(); }
    });

    $('#nav-all').addEventListener('click', () => setView('all'));
    $('#nav-fav').addEventListener('click', () => setView('fav'));
    $('#btn-random').addEventListener('click', randomGame);
    $('#btn-play-random').addEventListener('click', randomGame);
    $('#btn-resume').addEventListener('click', e => openGame(e.currentTarget.dataset.id));
    $('#clear-recent').addEventListener('click', () => {
      state.recent = [];
      LS.set('recent', []);
      renderRecentRail();
    });

    $('#player-back').addEventListener('click', () => closePlayer());
    $('#player-reload').addEventListener('click', () => state.current && openGame(state.current.id));
    $('#player-next').addEventListener('click', randomGame);
    $('#player-full').addEventListener('click', fullscreen);
    $('#player-fav').addEventListener('click', () => state.current && toggleFav(state.current.id));

    $('#player-pad').addEventListener('click', () => {
      state.pad = !padOn();
      LS.set('pad', state.pad);
      syncPad();
    });

    document.querySelectorAll('#touchpad .pad-btn').forEach(btn => {
      const code = btn.dataset.key;
      const release = () => { if (!btn.classList.contains('is-down')) return; btn.classList.remove('is-down'); padKey(code, false); };
      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch (_) { /* noop */ } }
        btn.classList.add('is-down');
        padKey(code, true);
      });
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('contextmenu', e => e.preventDefault());
    });

    $('#btn-about').addEventListener('click', () => { $('#about').hidden = false; });
    $('#about').addEventListener('click', e => {
      if (e.target.id === 'about' || e.target.hasAttribute('data-close')) $('#about').hidden = true;
    });

    document.addEventListener('keydown', e => {
      if (e.fcrPad) return;
      const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
      if (e.key === '/' && !typing) { e.preventDefault(); search.focus(); return; }
      if (e.key === 'Escape') {
        if (!$('#about').hidden) { $('#about').hidden = true; return; }
        if (state.current) closePlayer();
        return;
      }
      if (state.current && (e.key === 'f' || e.key === 'F') && !typing) { e.preventDefault(); fullscreen(); }
      if (!state.current && !typing && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const cards = [...document.querySelectorAll('#grid .card')];
        if (!cards.length) return;
        const i = cards.indexOf(document.activeElement);
        if (i === -1) return;
        e.preventDefault();
        const next = cards[Math.max(0, Math.min(cards.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)))];
        cards.forEach(c => (c.tabIndex = -1));
        next.tabIndex = 0;
        next.focus();
      }
      if (!state.current && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        const cards = [...document.querySelectorAll('#grid .card')];
        if (!cards.length) return;
        const i = cards.indexOf(document.activeElement);
        if (i === -1) return;
        const cols = getComputedStyle($('#grid')).gridTemplateColumns.split(' ').length || 1;
        e.preventDefault();
        const next = cards[Math.max(0, Math.min(cards.length - 1, i + (e.key === 'ArrowDown' ? cols : -cols)))];
        cards.forEach(c => (c.tabIndex = -1));
        next.tabIndex = 0;
        next.focus();
      }
      if (!state.current && e.key === 'Enter' && document.activeElement.classList.contains('card')) {
        e.preventDefault();
        document.activeElement.click();
      }
    });

    window.addEventListener('hashchange', route);
    window.addEventListener('popstate', route);
    if (location.hash.startsWith('#/jogo/')) route();

    const splash = $('#splash');
    setTimeout(() => {
      splash.classList.add('gone');
      setTimeout(() => splash.remove(), 600);
    }, 320);

    const meta = $('#about-meta');
    if (meta) meta.textContent = GAMES.length + ' jogos · Ruffle ' + ((window.RufflePlayer && window.RufflePlayer.version) || '0.8') + ' · catálogo local';

    const inElectron = /Electron/i.test(navigator.userAgent);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !inElectron) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    let installEvent = null;
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      installEvent = e;
      const btn = $('#btn-install');
      if (btn) btn.hidden = false;
    });
    const installBtn = $('#btn-install');
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!installEvent) return;
        installEvent.prompt();
        await installEvent.userChoice.catch(() => {});
        installEvent = null;
        installBtn.hidden = true;
      });
    }
  }

  window.fcrBack = function () {
    if (!$('#about').hidden) { $('#about').hidden = true; return true; }
    if (state.current) { closePlayer(); return true; }
    return false;
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
