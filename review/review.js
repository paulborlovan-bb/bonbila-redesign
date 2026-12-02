/* Design review: shows a prototype in a device frame and lets people pin notes on it.
   The page must sit on the same origin as the prototype (it reads the frame's DOM).
   Config comes from window.REVIEW (see README.md). No dependencies. */
(() => {
  'use strict';
  const C = window.REVIEW;
  const qp = new URLSearchParams(location.search);
  const UI = qp.get('ui') || C.ui || 'en';

  /* ---------- text ---------- */
  const STR = {
    ro: {
      review: 'Review', page: 'Pagina', otherPage: 'Altă pagină', device: 'Dispozitiv', lang: 'Limba',
      dev: { desktop: 'Desktop', tablet: 'Tabletă', phone: 'Telefon' },
      comment: 'Comentează', commenting: 'Comentezi', notes: 'Note',
      hintMouse: 'Click pe orice element ca să lași o notă. Esc ca să ieși.',
      hintTouch: 'Atinge orice element ca să lași o notă.',
      thisPage: 'Pagina aceasta', all: 'Toate', showResolved: 'Arată și notele rezolvate', open: n => `${n} ${n === 1 ? 'deschisă' : 'deschise'}`,
      newNote: 'Notă nouă', on: 'Pe', yourName: 'Numele tău', namePh: 'ex. Ana', notePh: 'Ce ai schimba aici?',
      save: 'Salvează nota', saving: 'Se salvează…', saved: n => `Nota #${n} e salvată.`, cancel: 'Renunță', needText: 'Scrie nota mai întâi.', needName: 'Scrie-ți numele, apare lângă note.',
      reply: 'Răspunde', replyPh: 'Scrie un răspuns', send: 'Trimite', resolve: 'Marchează rezolvat', reopen: 'Redeschide', del: 'Șterge',
      delQ: n => `Ștergi nota #${n}? Nu se poate anula.`, delReplyQ: 'Ștergi răspunsul? Nu se poate anula.',
      resolved: 'Rezolvat', designer: 'designer',
      emptyPage: d => `Nicio notă pe această pagină, pe ${d}.`, emptyHow: 'Apasă „Comentează”, apoi click pe elementul la care te referi.', emptyHowTouch: 'Apasă butonul roz, apoi atinge elementul la care te referi.',
      emptyAll: 'Încă nu există note.', elsewhere: 'Note pe această pagină pe alte dispozitive:',
      hidden: 'Elementul nu se vede acum, poate e într-un meniu închis sau în altă stare a paginii.',
      moved: 'Elementul s-a schimbat de la notă; pinul e pus aproximativ.',
      writingAs: 'Scrii ca', changeName: 'Schimbă numele', namePrompt: 'Numele tău (apare lângă note):',
      export: 'Exportă notele', errSave: 'Nu s-a salvat. Verifică internetul și încearcă din nou.',
      errLoad: 'Notele nu se pot încărca acum. Reîncercăm automat.',
      badKeyT: 'Link incomplet', badKey: 'Acestui link îi lipsește cheia de review. Cere linkul complet de la cine ți l-a trimis.',
      introT: 'Cum lași o notă', intro: ['Alege sus pagina, dispozitivul și limba.', 'Apasă „Comentează” (sau tasta C).', 'Dă click pe elementul la care te referi și scrie nota.'],
      introNote: 'O notă apare doar pe dispozitivul pe care a fost lăsată, așa e clar dacă e vorba de telefon sau de desktop.', gotIt: 'Am înțeles',
      introTouch: ['Alege sus pagina.', 'Apasă butonul roz cu bulă de mesaj.', 'Atinge elementul la care te referi și scrie nota.'],
      introPhone: 'Notele lăsate de pe telefon apar la vizualizarea pentru telefon.',
      kind: { link: 'linkul', button: 'butonul', field: 'câmpul', image: 'imaginea', heading: 'titlul', label: 'eticheta', text: 'textul', area: 'zona' },
      locale: 'ro-RO', close: 'Închide', frame: 'Prototipul',
    },
    en: {
      review: 'Review', page: 'Page', otherPage: 'Other page', device: 'Device', lang: 'Language',
      dev: { desktop: 'Desktop', tablet: 'Tablet', phone: 'Phone' },
      comment: 'Comment', commenting: 'Commenting', notes: 'Notes',
      hintMouse: 'Click any element to leave a note. Esc to stop.',
      hintTouch: 'Tap any element to leave a note.',
      thisPage: 'This page', all: 'All', showResolved: 'Show resolved notes too', open: n => `${n} open`,
      newNote: 'New note', on: 'On', yourName: 'Your name', namePh: 'e.g. Ana', notePh: 'What would you change here?',
      save: 'Save note', saving: 'Saving…', saved: n => `Note #${n} saved.`, cancel: 'Cancel', needText: 'Write the note first.', needName: 'Add your name, it shows next to your notes.',
      reply: 'Reply', replyPh: 'Write a reply', send: 'Send', resolve: 'Mark resolved', reopen: 'Reopen', del: 'Delete',
      delQ: n => `Delete note #${n}? This can't be undone.`, delReplyQ: "Delete this reply? This can't be undone.",
      resolved: 'Resolved', designer: 'designer',
      emptyPage: d => `No notes on this page on ${d}.`, emptyHow: 'Press “Comment”, then click the element you mean.', emptyHowTouch: 'Press the pink button, then tap the element you mean.',
      emptyAll: 'No notes yet.', elsewhere: 'Notes on this page on other devices:',
      hidden: "The element isn't visible right now, it may sit in a closed menu or another state of the page.",
      moved: 'The element changed since the note; the pin is placed roughly.',
      writingAs: 'Writing as', changeName: 'Change name', namePrompt: 'Your name (shown next to your notes):',
      export: 'Export notes', errSave: "Not saved. Check the connection and try again.",
      errLoad: "Notes can't load right now. Retrying automatically.",
      badKeyT: 'Incomplete link', badKey: 'This review link is missing its key. Ask whoever sent it for the full link.',
      introT: 'How to leave a note', intro: ['Pick the page, device and language at the top.', 'Press “Comment” (or the C key).', 'Click the element you mean and write the note.'],
      introNote: 'A note shows only on the device it was left on, so it is clear whether it is about phone or desktop.', gotIt: 'Got it',
      introTouch: ['Pick the page at the top.', 'Press the pink speech-bubble button.', 'Tap the element you mean and write the note.'],
      introPhone: 'Notes left from a phone show in the phone view.',
      kind: { link: 'link', button: 'button', field: 'field', image: 'image', heading: 'heading', label: 'label', text: 'text', area: 'area' },
      locale: 'en-GB', close: 'Close', frame: 'Prototype',
    },
  };
  const T = STR[UI] || STR.en;
  document.documentElement.lang = UI;

  /* ---------- state ---------- */
  const DEV = { desktop: { w: 1440, h: 0 }, tablet: { w: 834, h: 1112 }, phone: { w: 390, h: 844 } };
  const store = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  const keyName = 'rv_key_' + C.project;
  const key = qp.get('k') || store.get(keyName, '');
  if (qp.get('k')) store.set(keyName, qp.get('k'));
  let owner = store.get('rv_owner');
  if (!owner) { owner = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); store.set('rv_owner', owner); }
  const mqMobile = matchMedia('(max-width: 759px)');
  const mqDock = matchMedia('(min-width: 1100px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const S = {
    role: 'client', notes: [], replies: [], loaded: false, offline: false,
    device: DEV[qp.get('d')] ? qp.get('d') : 'desktop', lang: C.langs[qp.get('l')] !== undefined ? qp.get('l') : C.defaultLang,
    page: qp.get('p') || C.pages[0].p, href: '',
    mode: 'browse', scope: 'page', showResolved: false, sel: null, draft: null, saving: false,
    replying: null, replyText: {}, hidden: new Set(), approx: new Set(),
    name: store.get('rv_name', ''), panel: mqDock.matches || store.get('rv_intro') !== '1', pendingFocus: qp.get('n') ? +qp.get('n') : null,
  };
  const isMobile = () => mqMobile.matches;
  const curDevice = () => isMobile() ? 'phone' : S.device;
  const baseURL = new URL(C.base, location.href);

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }
  const ICON = {
    desktop: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/></svg>',
    tablet: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M5 19V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8z"/></svg>',
    notes: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };
  const icon = n => { const s = h('span', { class: 'rv-ico', 'aria-hidden': 'true' }); s.innerHTML = ICON[n]; return s; };
  const fmtTime = iso => new Intl.DateTimeFormat(T.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const pageLabel = p => (C.pages.find(x => x.p === p) || {})[UI] || p;
  const hintText = hint => {
    if (!hint) return '';
    const [kind, text] = hint.includes('|') ? hint.split('|') : ['area', hint];
    const k = T.kind[kind] || kind, q = UI === 'ro' ? ['„', '”'] : ['“', '”'];
    return text ? `${k} ${q[0]}${text}${q[1]}` : k;
  };
  const inView = n => n.page === S.page && n.lang === S.lang && n.device === curDevice();
  const visible = n => S.showResolved || n.status !== 'resolved';
  const noteById = id => S.notes.find(n => n.id === id);

  async function api(path, opts = {}) {
    const r = await fetch(C.api + path, {
      method: opts.method || 'GET',
      headers: { 'X-Review-Key': key, 'X-Review-Owner': owner, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.error || String(r.status)), { status: r.status });
    return d;
  }

  /* ---------- layout ---------- */
  const pageSel = h('select', { id: 'rv-page', 'aria-label': T.page });
  const devSeg = h('div', { class: 'rv-seg rv-seg--dev', role: 'group', 'aria-label': T.device },
    Object.keys(DEV).map(d => h('button', { type: 'button', 'data-dev': d, title: `${T.dev[d]} ${DEV[d].w}px`, onclick: () => setDevice(d) }, icon(d), h('span', { text: T.dev[d] }))));
  const langSeg = h('div', { class: 'rv-seg rv-seg--lang', role: 'group', 'aria-label': T.lang },
    Object.keys(C.langs).map(l => h('button', { type: 'button', 'data-lang': l, onclick: () => go(l, S.page) }, l.toUpperCase())));
  const zoomEl = h('span', { class: 'rv-zoom', 'aria-live': 'polite' });
  const modeBtn = h('button', { type: 'button', class: 'rv-mode', 'aria-pressed': 'false', onclick: () => setMode(S.mode === 'comment' ? 'browse' : 'comment') },
    icon('pin'), h('span', { class: 'rv-mode__t', text: T.comment }), touch ? null : h('kbd', { text: 'C' }));
  const countEl = h('span', { class: 'rv-count', text: '0' });
  const notesBtn = h('button', { type: 'button', class: 'rv-notesbtn', 'aria-expanded': 'false', onclick: () => setPanel(!S.panel) }, icon('notes'), h('span', { class: 'rv-notesbtn__t', text: T.notes }), countEl);
  const bar = h('header', { class: 'rv-bar' },
    h('div', { class: 'rv-brand' }, h('b', { text: C.title }), h('span', { text: T.review })),
    h('div', { class: 'rv-ctrls' }, pageSel, devSeg, langSeg, zoomEl),
    h('div', { class: 'rv-acts' }, modeBtn, notesBtn));

  const iframe = h('iframe', { title: T.frame });
  const frame = h('div', { class: 'rv-frame' }, iframe);
  const sizer = h('div', { class: 'rv-sizer' }, frame);
  const hintbar = h('div', { class: 'rv-hintbar', role: 'status' }, touch ? T.hintTouch : T.hintMouse);
  const toastEl = h('div', { class: 'rv-toast', role: 'alert' });
  const stage = h('main', { class: 'rv-stage' }, sizer, hintbar, toastEl);

  const tabs = h('div', { class: 'rv-tabs', role: 'tablist' },
    ['page', 'all'].map(s => h('button', { type: 'button', role: 'tab', 'data-scope': s, onclick: () => { S.scope = s; renderPanel(); } })));
  const resolvedChk = h('input', { type: 'checkbox', id: 'rv-res', onchange: e => { S.showResolved = e.target.checked; renderPanel(); syncPins(); } });
  const composer = h('div', { class: 'rv-composer' });
  const intro = h('div', { class: 'rv-intro' });
  const list = h('div', { class: 'rv-list' });
  const foot = h('footer', { class: 'rv-foot' });
  const panel = h('aside', { class: 'rv-panel', 'aria-label': T.notes },
    h('div', { class: 'rv-phead' },
      h('div', { class: 'rv-phead__top' }, h('h2', { text: T.notes }), h('span', { class: 'rv-open' }),
        h('button', { type: 'button', class: 'rv-x', 'aria-label': T.close, onclick: () => setPanel(false) }, icon('close'))),
      tabs, h('label', { class: 'rv-check', for: 'rv-res' }, resolvedChk, T.showResolved)),
    h('div', { class: 'rv-pbody' }, intro, composer, list), foot);
  const app = h('div', { class: 'rv' }, bar, stage, panel);
  document.body.append(app);

  function layout() {
    const mob = isMobile();
    app.classList.toggle('is-mobile', mob);
    app.classList.toggle('is-dock', mqDock.matches);
    frame.dataset.device = curDevice();
    const st = stage.getBoundingClientRect();
    if (mob) {
      Object.assign(sizer.style, { width: st.width + 'px', height: st.height + 'px' });
      Object.assign(frame.style, { width: st.width + 'px', height: st.height + 'px', transform: 'none' });
      zoomEl.textContent = '';
      return;
    }
    const d = DEV[S.device], pad = S.device === 'desktop' ? 20 : 36;
    const aw = st.width - pad * 2, ah = st.height - pad * 2;
    let s = Math.min(1, aw / d.w), fh = d.h;
    if (fh) s = Math.min(s, ah / fh); else fh = ah / s;
    Object.assign(sizer.style, { width: d.w * s + 'px', height: fh * s + 'px' });
    Object.assign(frame.style, { width: d.w + 'px', height: fh + 'px', transform: `scale(${s})` });
    zoomEl.textContent = `${d.w} × ${Math.round(fh)}, ${Math.round(s * 100)}%`;
  }
  new ResizeObserver(layout).observe(stage);
  mqMobile.addEventListener('change', () => { layout(); renderAll(); });
  mqDock.addEventListener('change', () => { S.panel = mqDock.matches; renderBar(); layout(); });

  /* ---------- top bar ---------- */
  function renderBar() {
    const known = C.pages.some(x => x.p === S.page);
    pageSel.replaceChildren(
      ...C.pages.map(x => h('option', { value: x.p, selected: x.p === S.page }, x[UI] || x.p)),
      ...(known ? [] : [h('option', { value: S.page, selected: true }, `${T.otherPage}: ${S.page}`)]));
    devSeg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dev === S.device)));
    langSeg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    modeBtn.setAttribute('aria-pressed', String(S.mode === 'comment'));
    $('.rv-mode__t', modeBtn).textContent = S.mode === 'comment' ? T.commenting : T.comment;
    modeBtn.setAttribute('aria-label', T.comment);
    const open = S.notes.filter(n => n.status === 'open').length;
    countEl.textContent = open;
    notesBtn.setAttribute('aria-label', `${T.notes}: ${T.open(open)}`);
    notesBtn.setAttribute('aria-expanded', String(S.panel));
    app.classList.toggle('is-panel', S.panel);
    app.classList.toggle('is-comment', S.mode === 'comment');
  }
  pageSel.addEventListener('change', () => go(S.lang, pageSel.value));

  function syncUrl() {
    const u = new URL(location.href);
    u.searchParams.set('p', S.page); u.searchParams.set('l', S.lang); u.searchParams.set('d', S.device);
    const n = S.sel && noteById(S.sel);
    if (n) u.searchParams.set('n', n.n); else u.searchParams.delete('n');
    history.replaceState(null, '', u);
  }

  /* ---------- actions ---------- */
  function go(lang, page) {
    if (!dropDraft()) return;
    iframe.src = new URL((C.langs[lang] || '') + page, baseURL).href;
  }
  function setDevice(d) {
    if (d === S.device || !dropDraft()) return;
    S.device = d; layout(); renderAll(); syncUrl();
  }
  function setMode(m) {
    S.mode = m;
    if (m === 'comment' && isMobile()) setPanel(false);
    if (fdoc) fdoc.documentElement.toggleAttribute('data-rv-comment', m === 'comment');
    if (m === 'browse' && ov) ov.hl.hidden = true;
    renderBar();
  }
  function setPanel(open) { S.panel = open; renderBar(); if (mqDock.matches) layout(); }
  function dropDraft() {
    if (!S.draft) return true;
    const t = $('textarea', composer);
    if (t && t.value.trim() && !confirm(UI === 'ro' ? 'Renunți la nota începută?' : 'Discard the note you started?')) return false;
    S.draft = null; renderComposer(); syncPins();
    return true;
  }
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 4200);
  }

  /* ---------- notes data ---------- */
  let lastJson = '';
  async function load() {
    try {
      const d = await api('/api/notes');
      S.role = d.role; S.offline = false;
      const j = JSON.stringify([d.notes, d.replies]);
      if (j !== lastJson || !S.loaded) {
        lastJson = j; S.notes = d.notes; S.replies = d.replies; S.loaded = true;
        if (typeof S.pendingFocus === 'number') {
          const n = S.notes.find(x => x.n === S.pendingFocus);
          S.pendingFocus = null;
          if (n) { S.sel = n.id; if (ov) setTimeout(() => focusNote(n.id), 60); else S.pendingFocus = { id: n.id }; }
        }
        renderAll();
      }
    } catch (e) {
      if (e.status === 401) return badKey();
      if (!S.offline) toast(T.errLoad);
      S.offline = true;
    }
  }
  let lastLoad = 0;
  const poll = () => { if (document.visibilityState === 'visible' && !S.saving && Date.now() - lastLoad > 5000) { lastLoad = Date.now(); load(); } };
  setInterval(poll, 15000);
  addEventListener('focus', poll);

  function badKey() {
    app.replaceChildren(h('div', { class: 'rv-bad' }, h('h1', { text: T.badKeyT }), h('p', { text: T.badKey })));
  }

  async function saveDraft(e) {
    e.preventDefault();
    const f = e.target, text = f.elements.body.value.trim();
    const nameIn = f.elements.author, name = (nameIn ? nameIn.value : S.name).trim();
    const err = $('.rv-err', f);
    if (!text) { err.textContent = T.needText; f.elements.body.focus(); return; }
    if (!name) { err.textContent = T.needName; nameIn.focus(); return; }
    err.textContent = ''; S.saving = true;
    const btn = $('[type=submit]', f); btn.disabled = true; btn.textContent = T.saving;
    try {
      const { id: _d, ...pos } = S.draft;
      const { note } = await api('/api/notes', { method: 'POST', body: { ...pos, page: S.page, lang: S.lang, device: curDevice(), body: text, author: name } });
      if (name !== S.name) { S.name = name; store.set('rv_name', name); }
      S.notes.push(note); S.draft = null; S.sel = note.id; S.scope = 'page';
      renderAll();
      if (isMobile()) { setPanel(false); toast(T.saved(note.n)); }
      const card = list.querySelector(`[data-id="${note.id}"]`); if (card) card.scrollIntoView({ block: 'nearest' });
    } catch {
      err.textContent = T.errSave; btn.disabled = false; btn.textContent = T.save;
    } finally { S.saving = false; }
  }

  async function act(n, what) {
    try {
      if (what === 'resolve' || what === 'reopen') {
        const { note } = await api(`/api/notes/${n.id}`, { method: 'PATCH', body: { status: what === 'resolve' ? 'resolved' : 'open' } });
        Object.assign(n, note);
        if (what === 'resolve' && !S.showResolved && S.sel === n.id) S.sel = null;
      } else if (what === 'del') {
        if (!confirm(T.delQ(n.n))) return;
        await api(`/api/notes/${n.id}`, { method: 'DELETE' });
        S.notes = S.notes.filter(x => x.id !== n.id); S.replies = S.replies.filter(r => r.note !== n.id);
        if (S.sel === n.id) S.sel = null;
      }
      renderAll();
    } catch { toast(T.errSave); }
  }
  async function sendReply(n, f) {
    const text = f.elements.body.value.trim();
    if (!text) return;
    let name = S.name;
    if (!name) { name = (prompt(T.namePrompt) || '').trim(); if (!name) return; S.name = name; store.set('rv_name', name); }
    const btn = $('[type=submit]', f); btn.disabled = true;
    try {
      const { reply } = await api(`/api/notes/${n.id}/replies`, { method: 'POST', body: { body: text, author: name } });
      S.replies.push(reply); S.replyText[n.id] = ''; S.replying = null;
      renderPanel();
    } catch { btn.disabled = false; toast(T.errSave); }
  }
  async function delReply(r) {
    if (!confirm(T.delReplyQ)) return;
    try { await api(`/api/replies/${r.id}`, { method: 'DELETE' }); S.replies = S.replies.filter(x => x.id !== r.id); renderPanel(); }
    catch { toast(T.errSave); }
  }

  /* ---------- panel ---------- */
  function renderAll() { renderBar(); renderComposer(); renderPanel(); syncPins(); syncUrl(); }

  function renderIntro() {
    if (store.get('rv_intro') === '1' || S.draft) { intro.replaceChildren(); return; }
    const steps = touch ? (isMobile() ? T.introTouch : [T.intro[0], T.introTouch[1], T.introTouch[2]]) : T.intro;
    intro.replaceChildren(h('div', { class: 'rv-introcard' },
      h('h3', { text: T.introT }), h('ol', {}, steps.map(t => h('li', { text: t }))), h('p', { text: isMobile() ? T.introPhone : T.introNote }),
      h('button', { type: 'button', class: 'rv-btn rv-btn--ghost', onclick: () => { store.set('rv_intro', '1'); renderIntro(); if (!mqDock.matches) setPanel(false); } }, T.gotIt)));
  }

  function renderComposer() {
    if (!S.draft) { composer.replaceChildren(); delete composer.dataset.d; return; }
    if (composer.dataset.d === String(S.draft.id)) return;
    composer.dataset.d = S.draft.id;
    const old = $('textarea', composer), oldName = $('input', composer);
    const keep = old ? old.value : '', keepName = oldName ? oldName.value : '';
    const f = h('form', { class: 'rv-new', onsubmit: saveDraft, oninput: () => { $('.rv-err', f).textContent = ''; } },
      h('div', { class: 'rv-new__head' }, h('span', { class: 'rv-num rv-num--draft', text: '+' }), h('b', { text: T.newNote }),
        h('span', { class: 'rv-chip', text: `${T.dev[curDevice()]}, ${S.lang.toUpperCase()}` })),
      S.draft.hint ? h('p', { class: 'rv-on', text: `${T.on} ${hintText(S.draft.hint)}` }) : null,
      S.name ? null : h('label', { class: 'rv-field' }, h('span', { text: T.yourName }), h('input', { name: 'author', autocomplete: 'name', placeholder: T.namePh, maxlength: '60' })),
      h('textarea', { name: 'body', rows: '4', placeholder: T.notePh, maxlength: '4000', 'aria-label': T.newNote,
        onkeydown: e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); f.requestSubmit(); } } }),
      h('p', { class: 'rv-err', 'aria-live': 'polite' }),
      h('div', { class: 'rv-row' },
        h('button', { type: 'submit', class: 'rv-btn rv-btn--pri' }, T.save),
        h('button', { type: 'button', class: 'rv-btn rv-btn--ghost', onclick: () => { S.draft = null; renderComposer(); syncPins(); } }, T.cancel)));
    composer.replaceChildren(f);
    const ta = $('textarea', f); ta.value = keep;
    const ni = $('input', f); if (ni) ni.value = keepName;
    requestAnimationFrame(() => { (ni && !ni.value ? ni : ta).focus(); });
  }

  function noteCard(n) {
    const reps = S.replies.filter(r => r.note === n.id);
    const canDel = n.mine || S.role === 'owner';
    const here = inView(n);
    const card = h('article', { class: 'rv-note' + (S.sel === n.id ? ' is-sel' : '') + (n.status === 'resolved' ? ' is-res' : ''), 'data-id': n.id, tabindex: '0',
      onclick: e => { if (!e.target.closest('button, textarea, input, a, form')) focusNote(n.id); },
      onkeydown: e => { if (e.key === 'Enter' && e.target === card) focusNote(n.id); } },
      h('div', { class: 'rv-note__head' },
        h('span', { class: 'rv-num', text: n.n }),
        h('b', { text: n.author }), n.role === 'owner' ? h('span', { class: 'rv-tag', text: C.ownerLabel || T.designer }) : null,
        h('time', { datetime: n.created, text: fmtTime(n.created) })),
      h('div', { class: 'rv-meta' },
        S.scope === 'all' || !here ? h('span', { class: 'rv-chip', text: pageLabel(n.page) }) : null,
        h('span', { class: 'rv-chip' }, icon(n.device), T.dev[n.device]),
        h('span', { class: 'rv-chip', text: n.lang.toUpperCase() }),
        n.status === 'resolved' ? h('span', { class: 'rv-chip rv-chip--ok', text: T.resolved }) : null),
      n.hint ? h('p', { class: 'rv-on', text: `${T.on} ${hintText(n.hint)}` }) : null,
      h('p', { class: 'rv-body', text: n.body }),
      here && S.hidden.has(n.id) ? h('p', { class: 'rv-warn', text: T.hidden }) : null,
      here && S.approx.has(n.id) ? h('p', { class: 'rv-warn', text: T.moved }) : null,
      reps.length ? h('ul', { class: 'rv-replies' }, reps.map(r => h('li', {},
        h('div', { class: 'rv-note__head' }, h('b', { text: r.author }), r.role === 'owner' ? h('span', { class: 'rv-tag', text: C.ownerLabel || T.designer }) : null,
          h('time', { datetime: r.created, text: fmtTime(r.created) }),
          r.mine || S.role === 'owner' ? h('button', { type: 'button', class: 'rv-link rv-link--quiet', onclick: () => delReply(r) }, T.del) : null),
        h('p', { class: 'rv-body', text: r.body })))) : null,
      S.replying === n.id ? h('form', { class: 'rv-replyf', onsubmit: e => { e.preventDefault(); sendReply(n, e.target); } },
        h('textarea', { name: 'body', rows: '2', placeholder: T.replyPh, 'aria-label': T.replyPh, 'data-reply': n.id, maxlength: '4000',
          oninput: e => { S.replyText[n.id] = e.target.value; },
          onkeydown: e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); e.target.form.requestSubmit(); } if (e.key === 'Escape') { S.replying = null; renderPanel(); } } }),
        h('div', { class: 'rv-row' }, h('button', { type: 'submit', class: 'rv-btn rv-btn--pri rv-btn--sm' }, T.send),
          h('button', { type: 'button', class: 'rv-btn rv-btn--ghost rv-btn--sm', onclick: () => { S.replying = null; renderPanel(); } }, T.cancel))) : null,
      h('div', { class: 'rv-note__acts' },
        S.replying === n.id ? null : h('button', { type: 'button', class: 'rv-link', onclick: () => { S.replying = n.id; renderPanel(); const t = list.querySelector(`[data-reply="${n.id}"]`); if (t) t.focus(); } }, T.reply),
        h('button', { type: 'button', class: 'rv-link', onclick: () => act(n, n.status === 'resolved' ? 'reopen' : 'resolve') }, n.status === 'resolved' ? T.reopen : T.resolve),
        canDel ? h('button', { type: 'button', class: 'rv-link rv-link--quiet', onclick: () => act(n, 'del') }, T.del) : null));
    const ta = card.querySelector('[data-reply]'); if (ta) ta.value = S.replyText[n.id] || '';
    return card;
  }

  function renderPanel() {
    renderIntro();
    const focusId = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.reply : null;
    const open = S.notes.filter(n => n.status === 'open').length;
    $('.rv-open', panel).textContent = T.open(open);
    resolvedChk.checked = S.showResolved;
    const pageNotes = S.notes.filter(n => inView(n) && visible(n));
    const allNotes = S.notes.filter(visible);
    tabs.querySelectorAll('button').forEach(b => {
      const on = b.dataset.scope === S.scope;
      b.setAttribute('aria-selected', String(on));
      b.textContent = `${b.dataset.scope === 'page' ? T.thisPage : T.all} (${b.dataset.scope === 'page' ? pageNotes.length : allNotes.length})`;
    });
    const out = [];
    if (S.scope === 'page') {
      if (!pageNotes.length) out.push(h('div', { class: 'rv-empty' }, h('p', { text: T.emptyPage(T.dev[curDevice()]) }), h('p', { text: touch ? T.emptyHowTouch : T.emptyHow })));
      out.push(...pageNotes.map(noteCard));
      const other = {};
      for (const n of S.notes) if (n.page === S.page && n.lang === S.lang && n.device !== curDevice() && visible(n)) other[n.device] = (other[n.device] || 0) + 1;
      if (Object.keys(other).length && !isMobile()) out.push(h('div', { class: 'rv-else' }, h('p', { text: T.elsewhere }),
        h('div', { class: 'rv-row' }, Object.entries(other).map(([d, c]) => h('button', { type: 'button', class: 'rv-btn rv-btn--ghost rv-btn--sm', onclick: () => setDevice(d) }, icon(d), `${T.dev[d]} (${c})`)))));
    } else {
      if (!allNotes.length) out.push(h('div', { class: 'rv-empty' }, h('p', { text: T.emptyAll })));
      const groups = new Map();
      for (const n of allNotes) { const g = n.page; groups.set(g, [...(groups.get(g) || []), n]); }
      const order = [...groups.keys()].sort((a, b) => {
        const ia = C.pages.findIndex(x => x.p === a), ib = C.pages.findIndex(x => x.p === b);
        return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b);
      });
      for (const g of order) out.push(h('h3', { class: 'rv-group', text: pageLabel(g) }), ...groups.get(g).map(noteCard));
    }
    list.replaceChildren(...out);
    if (focusId) { const t = list.querySelector(`[data-reply="${focusId}"]`); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }
    foot.replaceChildren(...[
      h('span', {}, S.name ? `${T.writingAs} ${S.name}. ` : '', h('button', { type: 'button', class: 'rv-link', onclick: () => {
        const v = (prompt(T.namePrompt, S.name) || '').trim(); if (v) { S.name = v; store.set('rv_name', v); renderPanel(); renderComposer(); }
      } }, S.name ? T.changeName : T.yourName)),
      S.role === 'owner' ? h('a', { class: 'rv-link', href: `${C.api}/api/export.md?k=${encodeURIComponent(key)}`, target: '_blank', rel: 'noopener' }, T.export) : null].filter(Boolean));
    renderBar();
  }

  function focusNote(id) {
    const n = noteById(id);
    if (!n) return;
    S.sel = id;
    if (!S.panel && !isMobile()) setPanel(true);
    const sameDoc = n.page === S.page && n.lang === S.lang;
    if (n.device !== curDevice() && !isMobile()) { S.device = n.device; layout(); }
    if (!sameDoc) { S.pendingFocus = { id, hop: true }; renderAll(); go(n.lang, n.page); return; }
    renderAll();
    if (isMobile()) setPanel(false);
    requestAnimationFrame(() => requestAnimationFrame(() => revealPin(n)));
  }

  /* ---------- the frame: pins, comment mode ---------- */
  let fwin = null, fdoc = null, ov = null;
  const PIN_CSS = `
    :host{all:initial}
    .pin{position:absolute;left:0;top:0;pointer-events:auto;box-sizing:border-box;min-width:30px;height:30px;padding:0 9px;margin:0;
      border:2px solid #fff;border-radius:15px 15px 15px 3px;background:${C.pin || '#D3166F'};color:#fff;cursor:pointer;
      font:700 13px/26px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;text-align:center;
      box-shadow:0 2px 10px rgba(0,0,0,.35);transition:box-shadow .15s}
    .pin:hover,.pin:focus-visible{box-shadow:0 0 0 4px rgba(211,22,111,.35),0 2px 10px rgba(0,0,0,.35);outline:none}
    .pin.on{box-shadow:0 0 0 5px rgba(211,22,111,.45),0 3px 14px rgba(0,0,0,.45);z-index:2}
    .pin.res{background:#737985}
    .pin.approx{border-style:dashed}
    .pin.draft{background:#fff;color:${C.pin || '#D3166F'};border-color:${C.pin || '#D3166F'};z-index:3}
    .pin.pop{animation:pop .28s cubic-bezier(.2,.9,.3,1.3)}
    @keyframes pop{from{scale:.4;opacity:0}}
    .hl,.flash{position:absolute;left:0;top:0;pointer-events:none;box-sizing:border-box;border:2px solid ${C.pin || '#D3166F'};border-radius:4px;background:rgba(211,22,111,.07)}
    .flash{animation:fade 1.4s ease-out forwards}
    @keyframes fade{0%,55%{opacity:1}100%{opacity:0}}
    @media (prefers-reduced-motion:reduce){.pin.pop,.flash{animation:none}}
    [hidden]{display:none!important}`;

  function inject() {
    const host = fdoc.createElement('div');
    host.id = '__review';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden;contain:strict;';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${PIN_CSS}</style><div class="hl" hidden></div><div class="flash" hidden></div><div class="pins"></div>`;
    (fdoc.body || fdoc.documentElement).appendChild(host);
    const st = fdoc.createElement('style');
    st.id = '__review-style';
    // disabled fields and embedded frames swallow clicks, so in comment mode the click goes to their container
    st.textContent = 'html[data-rv-comment],html[data-rv-comment] *{cursor:crosshair!important}'
      + 'html[data-rv-comment] :disabled,html[data-rv-comment] iframe,html[data-rv-comment] embed,html[data-rv-comment] object{pointer-events:none!important}';
    fdoc.head.appendChild(st);
    ov = { host, root, hl: root.querySelector('.hl'), flash: root.querySelector('.flash'), pins: root.querySelector('.pins'), els: new Map(), btns: new Map() };
    fdoc.documentElement.toggleAttribute('data-rv-comment', S.mode === 'comment');
  }

  const ours = e => ov && e.composedPath && e.composedPath().includes(ov.host);
  function anchorOf(t) {
    if (!t || t.nodeType !== 1) return null;
    while (t.ownerSVGElement) t = t.ownerSVGElement;
    if (t === fdoc.documentElement) t = fdoc.body;
    return t;
  }
  // the element under the pointer, including a disabled field or embedded frame inside the container that got the event
  function pick(t, x, y) {
    const el = anchorOf(t);
    if (!el) return null;
    const inside = [...el.querySelectorAll(':disabled, iframe, embed, object')].find(d => {
      const r = d.getBoundingClientRect(); return r.width && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    return inside || el;
  }
  function selectorFor(el) {
    const parts = [];
    for (let e = el; e && e.nodeType === 1 && e !== fdoc.body && e !== fdoc.documentElement; e = e.parentElement) {
      if (e.id && !/\d{4,}/.test(e.id)) {
        try { if (fdoc.querySelectorAll('#' + CSS.escape(e.id)).length === 1) { parts.unshift('#' + CSS.escape(e.id)); return parts.join(' > '); } } catch {}
      }
      let s = e.localName;
      const p = e.parentElement;
      if (p) { const same = [...p.children].filter(c => c.localName === e.localName); if (same.length > 1) s += `:nth-of-type(${same.indexOf(e) + 1})`; }
      parts.unshift(s);
    }
    return ['body', ...parts].join(' > ');
  }
  function describe(el) {
    const t = el.closest('a,button,summary,input,select,textarea,label,img,h1,h2,h3,h4,h5,h6,[role=button]') || el;
    const tag = t.localName;
    const kind = { a: 'link', button: 'button', summary: 'button', input: 'field', select: 'field', textarea: 'field', img: 'image', label: 'label' }[tag]
      || (/^h\d$/.test(tag) ? 'heading' : t.getAttribute('role') === 'button' ? 'button' : (t.innerText || '').trim() && t.children.length < 3 ? 'text' : 'area');
    const txt = (t.getAttribute('aria-label') || t.getAttribute('alt') || t.getAttribute('placeholder') || (kind === 'area' ? '' : t.innerText) || '').replace(/\s+/g, ' ').trim();
    return kind + '|' + (txt.length > 60 ? txt.slice(0, 57) + '…' : txt);
  }

  function onFrameLoad() {
    ov = null; fwin = null; fdoc = null;
    let loc;
    try { fwin = iframe.contentWindow; fdoc = fwin.document; loc = fwin.location; if (!fdoc.body) throw 0; }
    catch { fwin = fdoc = null; return; }
    readLocation(loc);
    inject();
    const block = e => {
      if (S.mode !== 'comment' || ours(e)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.type === 'click') place(e);
    };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'auxclick', 'contextmenu', 'submit'].forEach(t => fwin.addEventListener(t, block, true));
    fwin.addEventListener('pointermove', e => {
      if (S.mode !== 'comment' || ours(e) || e.pointerType === 'touch') { if (ov && S.mode !== 'comment') ov.hl.hidden = true; return; }
      const el = pick(e.target, e.clientX, e.clientY); if (!el) return;
      box(ov.hl, el.getBoundingClientRect());
    }, true);
    fdoc.documentElement.addEventListener('mouseleave', () => { if (ov) ov.hl.hidden = true; });
    fwin.addEventListener('click', e => {
      if (S.mode === 'comment') return;
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank') return;
      const u = new URL(a.href, fwin.location.href);
      if (u.origin !== location.origin) { e.preventDefault(); open(u.href, '_blank', 'noopener'); }
    }, true);
    fwin.addEventListener('keydown', onKey, true);
    syncPins();
    if (S.pendingFocus && S.pendingFocus.id) {
      // a note link: go to the note's own page, language and device first (once), then show it
      const pf = S.pendingFocus, n = noteById(pf.id); S.pendingFocus = null;
      if (n) setTimeout(() => (pf.hop || (n.page === S.page && n.lang === S.lang)) ? (n.device !== curDevice() && !isMobile() ? focusNote(n.id) : revealPin(n)) : focusNote(n.id), 350);
    }
  }
  iframe.addEventListener('load', onFrameLoad);

  function readLocation(loc) {
    S.href = loc.href;
    let rest = loc.pathname, lang = C.defaultLang;
    if (loc.origin === baseURL.origin && rest.startsWith(baseURL.pathname)) {
      rest = rest.slice(baseURL.pathname.length);
      for (const [l, pre] of Object.entries(C.langs)) if (pre && rest.startsWith(pre)) { lang = l; rest = rest.slice(pre.length); break; }
    }
    if (rest === '' || rest.endsWith('/')) rest += 'index.html';
    const changed = S.page !== rest + loc.search || S.lang !== lang;
    S.page = rest + loc.search; S.lang = lang;
    if (changed) { S.draft = null; S.replying = null; }
    renderAll();
  }

  function box(el, r) {
    el.hidden = false;
    Object.assign(el.style, { transform: `translate(${r.left}px, ${r.top}px)`, width: r.width + 'px', height: r.height + 'px' });
  }

  function place(e) {
    const el = pick(e.target, e.clientX, e.clientY);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const fx = r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : 0.5;
    const fy = r.height ? Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) : 0.5;
    const sel = selectorFor(el);
    S.draft = { id: Date.now(), sel, fx, fy, px: e.clientX + fwin.scrollX, py: e.clientY + fwin.scrollY, vw: fwin.innerWidth, sy: Math.round(fwin.scrollY), hint: describe(el) };
    S.sel = null;
    if (!S.panel) setPanel(true);
    renderComposer(); renderPanel(); syncPins(true);
  }

  function pinTarget(n, key) {
    let el = ov.els.get(key);
    if (!el || !el.isConnected) { try { el = fdoc.querySelector(n.sel); } catch { el = null; } ov.els.set(key, el); }
    return el;
  }
  function pinPos(n, key) {
    const el = pinTarget(n, key);
    if (el) {
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return { hidden: true };
      return { x: r.left + n.fx * r.width, y: r.top + n.fy * r.height, el };
    }
    return { x: n.px - fwin.scrollX, y: n.py - fwin.scrollY, approx: true };
  }

  function syncPins(popDraft = false) {
    if (!ov) return;
    const want = new Map();
    for (const n of S.notes) if (inView(n) && visible(n)) want.set('n' + n.id, n);
    if (S.draft) want.set('draft', S.draft);
    for (const [k, b] of ov.btns) if (!want.has(k)) { b.remove(); ov.btns.delete(k); ov.els.delete(k); }
    for (const [k, n] of want) {
      let b = ov.btns.get(k);
      if (!b) {
        b = fdoc.createElement('button');
        b.type = 'button'; b.className = 'pin';
        if (k !== 'draft') b.addEventListener('click', ev => { ev.stopPropagation(); selectFromPin(n.id); });
        ov.pins.appendChild(b); ov.btns.set(k, b);
        if (k === 'draft' && popDraft && !reduce) b.classList.add('pop');
      }
      if (k === 'draft') { b.textContent = '+'; b.className = 'pin draft' + (popDraft ? ' pop' : ''); b.title = T.newNote; }
      else {
        b.textContent = n.n;
        b.classList.toggle('on', S.sel === n.id);
        b.classList.toggle('res', n.status === 'resolved');
        b.title = `#${n.n} ${n.author}: ${n.body.slice(0, 90)}`;
        b.setAttribute('aria-label', b.title);
      }
    }
    if (S.mode !== 'comment') ov.hl.hidden = true;
  }
  function selectFromPin(id) {
    S.sel = id; S.scope = 'page';
    if (!S.panel) setPanel(true);
    renderPanel(); syncPins(); syncUrl();
    const card = list.querySelector(`[data-id="${id}"]`);
    if (card) card.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    const n = noteById(id); if (n) flash(n);
  }
  function flash(n) {
    if (!ov) return;
    const p = pinPos(n, 'n' + n.id);
    if (!p.el) return;
    ov.flash.hidden = true; void ov.flash.offsetWidth;
    box(ov.flash, p.el.getBoundingClientRect());
    clearTimeout(flash.t); flash.t = setTimeout(() => { ov && (ov.flash.hidden = true); }, 1500);
  }
  function revealPin(n) {
    if (!ov || !fwin) return;
    const p = pinPos(n, 'n' + n.id);
    if (p.hidden) { renderPanel(); return; }
    const vh = fwin.innerHeight;
    if (p.y < 90 || p.y > vh - 90) {
      fwin.scrollTo({ top: Math.max(0, fwin.scrollY + p.y - vh / 2), behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(() => flash(n), reduce ? 0 : 450);
    } else flash(n);
  }

  /* every frame: keep pins on their elements, follow in-page URL changes */
  let lastHidden = '';
  function tick() {
    requestAnimationFrame(tick);
    if (!ov || !fdoc) return;
    if (!ov.host.isConnected) { (fdoc.body || fdoc.documentElement).appendChild(ov.host); }
    try { if (fwin.location.href !== S.href) readLocation(fwin.location); } catch { return; }
    const hid = [], approx = [];
    for (const [k, b] of ov.btns) {
      const n = k === 'draft' ? S.draft : noteById(+k.slice(1));
      if (!n) continue;
      const p = pinPos(n, k);
      if (p.hidden) { b.hidden = true; if (k !== 'draft') hid.push(n.id); continue; }
      b.hidden = false;
      b.style.transform = `translate(${Math.round(p.x)}px, calc(${Math.round(p.y)}px - 100%))`;
      b.classList.toggle('approx', !!p.approx);
      if (p.approx && k !== 'draft') approx.push(n.id);
    }
    const sig = hid.join() + '/' + approx.join();
    if (sig !== lastHidden) { lastHidden = sig; S.hidden = new Set(hid); S.approx = new Set(approx); renderPanel(); }
  }
  requestAnimationFrame(tick);

  /* ---------- keys ---------- */
  function onKey(e) {
    const t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
    if (e.key === 'Escape') {
      if (S.draft && !typing) { S.draft = null; renderComposer(); syncPins(); return; }
      if (S.mode === 'comment' && !typing) { setMode('browse'); return; }
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'c' || e.key === 'C') { e.preventDefault(); setMode(S.mode === 'comment' ? 'browse' : 'comment'); }
  }
  addEventListener('keydown', onKey);

  /* ---------- start ---------- */
  if (!key) { badKey(); return; }
  layout(); renderAll();
  iframe.src = new URL((C.langs[S.lang] || '') + S.page, baseURL).href;
  load();
})();
