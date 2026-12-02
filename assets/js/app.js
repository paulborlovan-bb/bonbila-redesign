/* Bonbila Auto – redesign prototype. Vanilla JS, no build step.
   Every component maps to an existing element of the WordPress site (see README → Component map). */
(() => {
'use strict';
const D = window.BB_DATA, I = window.BB_I18N;
const H = document.documentElement;
const LANG = ['de', 'en'].includes(H.lang) ? H.lang : 'ro';
const LANGS = ['ro', 'de', 'en'];
const LOC = { ro: 'ro-RO', de: 'de-DE', en: 'en-GB' }[LANG];
const EUR = LANG !== 'ro';          // DE and EN show euros (demo rate below)
const ROOT = H.dataset.root || '';
const PAGE = document.body.dataset.page;
const V2 = H.dataset.v === '2';            // version 2 (bold, dark): same pages in /v2/, own homepage + v2.css
const L = I[LANG];
const FREE_SHIP = 500;           // lei – as on redesign.bonbila.ro product pages
const SHIP_COST = 15;            // lei – courier, as in the orders on redesign.bonbila.ro
const YEAR_NOW = 2026;
const t = (k, v = {}) => String(L[k] ?? I.ro[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qs = (s, el = document) => el.querySelector(s);
const qsa = (s, el = document) => [...el.querySelectorAll(s)];
const img = p => ROOT + 'assets/img/' + p;
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const params = new URLSearchParams(location.search);
const fmt = n => n.toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const RATE = 5.09;                // demo only: DE and EN show € at 1 € = 5,09 lei (open question for Bonbila)
const CUR = EUR ? '€' : 'lei';
const conv = n => EUR ? n / RATE : n;
const money = n => LANG === 'en' ? CUR + fmt(conv(n)) : fmt(conv(n)) + ' ' + CUR;   // English puts the € first
const priceHTML = n => LANG === 'en' ? `<small>${CUR}</small>${fmt(conv(n))}` : `${fmt(conv(n))}<small> ${CUR}</small>`;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const link = (page, q = {}) => { const u = new URLSearchParams(); Object.entries(q).forEach(([k, v]) => { if (v != null && v !== '') u.set(k, v); }); const s = u.toString(); return page + (s ? '?' + s : ''); };

/* ---------- icons ---------- */
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  cart: '<circle cx="9.5" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/><path d="M2.5 3.5h2.3l2.5 11.7a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5l1.5-7.8H6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
  down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.2-9.3C1.7 7.5 3.8 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.2 0 5.3 3 4.2 6.2C19.5 15.4 12 20 12 20Z"/>',
  truck: '<path d="M2.5 6.5h11v9.5h-11zM13.5 9.5h4l3.5 3.5v3h-7.5"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  ret: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3Z"/>',
  wiper: '<path d="M2.5 17a13.5 13.5 0 0 1 19 0"/><path d="M12 19 6 8"/><circle cx="12" cy="19" r="1.3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M2.5 12h3M18.5 12h3M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5M8.5 7.5h7"/>',
  phone: '<path d="M5 3.5h3.5l2 5L8 10a11 11 0 0 0 6 6l1.5-2.5 5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5.5a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', checkc: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', alert: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4M12 17h.01"/>',
  filter: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  sort: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  list: '<rect x="4" y="4.5" width="6" height="6" rx="1.2"/><rect x="4" y="13.5" width="6" height="6" rx="1.2"/><path d="M13 7.5h7M13 16.5h7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 8 7.5 9 4.3-1 7.5-4.5 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  car: '<path d="M5 16.5H3v-4l2.2-5h11.3l3 5H21v4h-2"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/><path d="M9.5 16.5h5M5 12.5h15"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  store: '<path d="M4 10v10h16V10M3 6.5 5 3h14l2 3.5v1.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/>',
  box: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M12 3v18"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>', cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  logout: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>', sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
};
const icon = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n] || ''}</svg>`;
/* wiper mount types = the client's own pictures (bbw_prindere on redesign.bonbila.ro), in their order; files in assets/img/prinderi/.
   Small tiles, the picture grows on hover or keyboard focus (.mzoom) */
const MOUNTS = Object.freeze(['prindere-1', 'prindere-16', 'prindere-3', 'prindere-6', 'prindere-7', 'prindere-10', 'prindere-12', 'prindere-8', 'prindere-4', 'prindere-9', 'prindere-17', 'prindere-13', 'prindere-15', 'prindere-14', 'prindere-2', 'prindere-5']);
const mountName = v => `${t('mountN')} ${String(v).replace('prindere-', '')}`;
const mountImg = (v, lazy = true) => `<img src="${img('prinderi/' + v + '.webp')}" alt="" width="400" height="400" ${lazy ? 'loading="lazy" ' : ''}decoding="async">`;
const mountZoom = (v, n) => `<span class="mzoom" aria-hidden="true"><span class="mzoom__pic">${mountImg(v)}</span><b>${mountName(v)}</b>${n == null ? '' : `<small>${nprod(n)}</small>`}</span>`;

/* ---------- state ---------- */
let cart = store.get('bb_cart', null);
let garage = store.get('bb_garage', null);
let wish = store.get('bb_wish', []);
const PRODUCTS = D.products;
const byId = id => PRODUCTS.find(p => String(p.id) === String(id));
const pname = p => p[LANG] || p.ro;
const brandObj = n => D.brands.find(b => b.n === n);
const findGen = (make, model, slugOrName) => (D.gens[make + '|' + model] || []).find(g => g.slug === slugOrName || g.name === slugOrName);
const yearsLabel = (a, b) => `${a}–${b ?? t('present')}`;
const genShort = (make, genName) => `${make} ${String(genName).replace(/ - /g, ' ')}`;
const carLabel = c => c ? (c.gen ? genShort(c.make, c.gen) : `${c.make} ${c.model}`) : '';
const carYears = c => c && c.from ? yearsLabel(c.from, c.to) : '';
const fitsCar = (p, c) => !!(c && p.fits.some(f => f.make === c.make && f.model === c.model && (!c.gen || f.gen === c.gen)));
const modelsFor = (make, type) => {
  const all = (D.models[make] || []).map(m => m[0]);
  if (type === 'wipers' && D.wiperModels[make]) return D.wiperModels[make].map(String);
  return all;
};
const modelYears = (make, model) => { const m = (D.models[make] || []).find(x => x[0] === model); return m ? [m[1] || 1990, m[2] || YEAR_NOW] : [1990, YEAR_NOW]; };
const saveGarage = c => { garage = c; store.set('bb_garage', c); };
const wished = id => wish.includes(id);
const nprod = n => n === 1 ? `1 ${t('product1')}` : LANG === 'ro' && (n % 100 >= 20 || (n && n % 100 === 0)) ? `${n} de ${t('products')}` : `${n} ${t('products')}`;

function logo(make, cls = '') {
  const b = brandObj(make);
  if (b && b.logo) return `<span class="blogo ${cls}"><img src="${img('brands/' + b.logo + '.webp')}" alt="" width="66" height="42" loading="lazy" decoding="async"></span>`;
  const ini = String(make || '?').replace(/[^A-Za-z0-9]/g, '').slice(0, 2);
  return `<span class="blogo ${cls}"><span class="blogo__txt">${esc(ini)}</span></span>`;
}

/* seed a demo cart once, so cos.html / checkout.html are not empty when opened directly */
if (cart === null) {
  cart = [
    { key: '2172|ford-kuga-ii-2015', id: 2172, qty: 1, car: { make: 'Ford', model: 'Kuga', gen: 'Kuga - II', slug: 'ford--kuga--ii-dm2', from: 2012, to: null, year: 2015, vin: 'WF0AXXWPMAFJ48210' } },
    { key: '47|ford-kuga-ii-2015', id: 47, qty: 2, car: { make: 'Ford', model: 'Kuga', gen: 'Kuga - II', slug: 'ford--kuga--ii-dm2', from: 2012, to: null, year: 2015 } },
  ];
  store.set('bb_cart', cart);
}
const cartCount = () => cart.reduce((a, l) => a + l.qty, 0);
const cartTotal = () => cart.reduce((a, l) => { const p = byId(l.id); return a + (p ? p.price * l.qty : 0); }, 0);
const saveCart = () => { store.set('bb_cart', cart); updateCartUI(); };
/* discount code, demo: BONBILA10 = −10 % on the products (shipping is worked out on the subtotal) */
const COUPONS = { BONBILA10: 10 };
let coupon = store.get('bb_coupon', null);
const couponPct = () => (coupon && COUPONS[coupon]) || 0;
const discount = sub => Math.round(sub * couponPct()) / 100;
const discRow = sub => couponPct() ? `<div class="srow srow--disc"><span>${t('couponLine', { c: esc(coupon) })}</span><span>−${money(discount(sub))}</span></div>` : '';
const couponBox = () => couponPct()
  ? `<div class="coupon coupon--on">${icon('tag', 'ico--sm')}<span><b>${esc(coupon)}</b> −${couponPct()}%</span><button class="link" type="button" data-rmcoupon>${t('couponRm')}</button></div>`
  : `<form class="coupon" data-coupon novalidate><label class="sr-only" for="coupon">${t('coupon')}</label><input class="input" id="coupon" placeholder="${t('couponPh')}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn btn--soft" type="submit">${t('apply')}</button><p class="ferr" data-couponerr hidden></p></form>`;

/* ---------- shared UI ---------- */
/* Romanian at the root, German in de/, English in en/ – same file names and query */
function langHref(l) {
  const file = location.pathname.split('/').pop() || 'index.html';
  return (LANG === 'ro' ? '' : '../') + (l === 'ro' ? '' : l + '/') + file + location.search;
}
/* design versions side by side: v1 at the root, v2 (bold) in /v2/ – same file names and query */
function verHref(v2) { return ROOT + (v2 ? 'v2/' : '') + (LANG === 'ro' ? '' : LANG + '/') + (location.pathname.split('/').pop() || 'index.html') + location.search; }
/* hidden since the client picked v2 (2 Dec 2026); set SHOW_VERSIONS to true to bring the footer switch back */
const SHOW_VERSIONS = false;
function verSwitch() {
  return `<nav class="vswitch" aria-label="${t('v2Ver')}"><span>${t('v2Ver')}</span><a href="${V2 ? verHref(false) : '#'}" ${V2 ? '' : 'aria-current="true"'}>${t('v2V1')}</a><a href="${V2 ? '#' : verHref(true)}" ${V2 ? 'aria-current="true"' : ''}>${t('v2V2')}</a></nav>`;
}
function langSwitch() {
  return `<nav class="lang" aria-label="${t('language')}">${LANGS.map(l => `
    <a href="${l === LANG ? '#' : langHref(l)}" lang="${l}" hreflang="${l}" ${l === LANG ? 'aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</nav>`;
}
function garageChip() {
  if (!garage) return `<a class="garage garage--empty" href="index.html#finder" aria-label="${t('chooseCar')}">${icon('car')}<span class="garage__t">${t('chooseCar')}</span></a>`;
  const href = link('categorie.html', { vehicle_type: garage.type || 'wipers', vehicle_make: garage.make, vehicle_model: garage.model, vehicle_generation: garage.slug });
  return `<div class="garage"><a href="${href}" title="${t('myCar')}" aria-label="${t('myCar')}: ${esc(carLabel(garage))}">${logo(garage.make)}<span class="garage__t">${esc(carLabel(garage))} <small>${esc(carYears(garage))}</small></span></a>
    <button class="iconbtn" type="button" data-cleargarage aria-label="${t('removeCar')}">${icon('close', 'ico--sm')}</button></div>`;
}
const NAV = [
  ['navBulbs', 'bulb', link('categorie.html', { vehicle_type: 'bulbs' }), 'bulbs'],
  ['navWipers', 'wiper', link('categorie.html', { vehicle_type: 'wipers' }), 'wipers'],
  ['navParts', 'gear', 'index.html#request', 'parts'],
  ['navGuides', 'book', 'ghiduri.html', 'guides'],
  ['navContact', 'phone', 'contact.html', 'contact'],
];
function currentNav() { if (PAGE === 'contact') return 'contact'; if (PAGE === 'guides') return 'guides'; if (PAGE === 'account') return 'account'; if (PAGE === 'category' || PAGE === 'masini') return params.get('vehicle_type') || (params.get('q') ? '' : 'wipers'); if (PAGE === 'product') { const p = byId(params.get('id')); return p ? p.type : ''; } return ''; }

/* floating menu panels (desktop) and the car block they share with the phone menu */
const carHref = type => link('categorie.html', { vehicle_type: type, vehicle_make: garage.make, vehicle_model: garage.model, vehicle_generation: garage.slug });
function mmCar(type) {
  return `<p class="mm__h">${t('mmYourCar')}</p>` + (garage
    ? `<div class="mm__carbox">${logo(garage.make)}<div><b>${esc(carLabel(garage))}</b><small>${esc(carYears(garage))}</small></div></div><a class="btn btn--primary btn--sm" href="${carHref(type)}">${t('mmShowFor')}</a>`
    : `<p class="mm__txt">${t('mmPickD')}</p><a class="btn btn--primary btn--sm" href="index.html#finder">${t('chooseCar')}</a>`);
}
function megaBulbs() {
  const u = q => link('categorie.html', { vehicle_type: 'bulbs', ...q });
  return `<div class="mm" id="mm-bulbs" data-mmpanel hidden><div class="mm__grid">
    <div class="mm__col"><p class="mm__h">${t('bySocket')}</p>
      <div class="mm__socks">${['H7', 'H4', 'H1', 'H11', 'W5W'].map(v => `<a href="${u({ bulb: v })}">${v}</a>`).join('')}</div>
      <p class="mm__h">${t('fTech')}</p>
      <ul class="mm__links"><li><a href="${u({ tech: 'Halogen' })}">Halogen</a></li><li><a href="${u({ tech: 'LED' })}">LED</a></li></ul></div>
    <div class="mm__col mm__tiles">
      <a class="mm__tile" href="${u({ tech: 'Halogen' })}"><span class="mm__img"><img src="${img('cat/bec-halogen-h7-v1.webp')}" alt="" width="720" height="480" loading="lazy"></span><b>${t('catHalogen')}</b></a>
      <a class="mm__tile" href="${u({ tech: 'LED' })}"><span class="mm__img"><img src="${img('cat/bec-led-h7-v1.webp')}" alt="" width="720" height="480" loading="lazy"></span><b>${t('catLed')}</b></a></div>
    <div class="mm__col mm__car">${mmCar('bulbs')}</div>
  </div><div class="mm__foot"><a class="arrowlink" href="${u({})}">${t('lightAll')}</a></div></div>`;
}
function megaWipers() {
  const u = q => link('categorie.html', { vehicle_type: 'wipers', ...q });
  return `<div class="mm" id="mm-wipers" data-mmpanel hidden><div class="mm__grid">
    <div class="mm__col"><p class="mm__h">${t('brandsTitle')}</p>
      <div class="mm__logos">${D.popular.slice(0, 8).map(m => `<a href="${link('masini.html', { vehicle_make: m, vehicle_type: 'wipers' })}">${logo(m)}<span>${esc(m === 'Mercedes-Benz' ? 'Mercedes' : m === 'Volkswagen' ? 'VW' : m)}</span></a>`).join('')}</div></div>
    <div class="mm__col mm__tiles">
      <a class="mm__tile" href="${u({})}"><span class="mm__img"><img src="${img('cat/stergatoare-auto-v1.webp')}" alt="" width="720" height="480" loading="lazy"></span><b>${t('catWipers')}</b></a>
      <div><p class="mm__h">${t('fMaker')}</p><ul class="mm__links">${['Bosch', 'Valeo', 'SWF'].map(m => `<li><a href="${u({ maker: m })}">${m}</a></li>`).join('')}</ul></div></div>
    <div class="mm__col mm__car">${mmCar('wipers')}</div>
  </div><div class="mm__foot"><a class="arrowlink" href="${u({})}">${t('wipAll')}</a></div></div>`;
}

function header() {
  const cur = currentNav();
  const navBtn = (id, k) => `<li><button class="hnav__i" type="button" aria-expanded="false" aria-controls="mm-${id}" data-mm="${id}" ${cur === id ? 'aria-current="page"' : ''}>${t(k)}${icon('down')}</button></li>`;
  const plain = V2; // v2: menu items are plain links, no panels (as on redesign.bonbila.ro)
  const navLink = (id, k) => `<li><a class="hnav__i" href="${link('categorie.html', { vehicle_type: id })}" ${cur === id ? 'aria-current="page"' : ''}>${t(k)}</a></li>`;
  const popular = [['H7', { vehicle_type: 'bulbs', bulb: 'H7' }], ['AeroTwin', { q: 'AeroTwin' }], ['Dacia Logan', { q: 'Dacia Logan' }], ['VW Golf', { q: 'Golf' }], ['LED', { vehicle_type: 'bulbs', tech: 'LED' }]];
  return `<a class="skip" href="#main">${t('skip')}</a>
  <div class="topbar${V2 && PAGE === 'home' ? ' is-night' : ''}"><div class="wrap">
    <ul><li>${icon('truck')}${t('usp1')}</li><li>${icon('ret')}${t('usp2')}</li><li>${icon('headset')}${t('usp3')}</li></ul>
    <div class="topbar__right">${langSwitch()}<a href="tel:+40771147147">${icon('phone', 'ico--sm')}${t('phone')}</a><a href="mailto:${t('email')}">${icon('mail', 'ico--sm')}${t('email')}</a></div>
  </div></div>
  <header class="header" data-header>
    <div class="hbar">
      <a class="logo" href="index.html"><img src="${img('bonbila-logo-negative.png')}" alt="Bonbila Auto – ${t('home')}" width="149" height="44"></a>
      <nav class="hnav" aria-label="${t('shop')}"><ul>
        ${plain ? navLink('bulbs', 'navBulbs') + navLink('wipers', 'navWipers') : navBtn('bulbs', 'navBulbs') + navBtn('wipers', 'navWipers')}
        <li><a class="hnav__i" href="index.html#request">${t('navParts')}</a></li>
        <li class="hnav__more"><a class="hnav__i" href="ghiduri.html">${t('navGuides')}</a></li>
        ${V2 ? `<li><a class="hnav__i" href="contact.html" ${cur === 'contact' ? 'aria-current="page"' : ''}>${t('navContact')}</a></li>` : ''}
      </ul></nav>
      <button class="hsearch-btn" type="button" aria-expanded="false" aria-controls="hsearch" data-open-search aria-label="${t('searchLabel')}">${icon('search')}<span class="hs-l" aria-hidden="true">${t('searchPh')}</span><span class="hs-s" aria-hidden="true">${t('searchBtn')}</span></button>
      <div class="hright">
        ${V2 ? '' : `<span class="hgarage" data-garage>${garageChip()}</span>`}
        <a class="iconbtn hacc" href="cont.html" aria-label="${t('account')}" ${cur === 'account' ? 'aria-current="page"' : ''}>${icon('user')}</a>
        <a class="iconbtn cartbtn" href="cos.html" data-cartlink><span class="sr-only">${t('cart')}</span>${icon('cart')}<span class="count" data-cartcount>${cartCount()}</span></a>
        <button class="iconbtn menubtn" type="button" aria-label="${t('menu')}" aria-expanded="false" aria-controls="drawer" data-open-drawer>${icon('menu')}</button>
      </div>
      <div class="hsearch" id="hsearch" hidden>
        ${searchBox()}
        <div class="hsearch__hint"><span>${t('popSearch')}</span>${popular.map(([l, q]) => `<a href="${link(q.q ? 'magazin.html' : 'categorie.html', q)}">${l}</a>`).join('')}</div>
      </div>
      ${plain ? '' : megaBulbs() + megaWipers()}
    </div>
  </header>
  <div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="${t('menu')}" hidden>
    <div class="drawer__panel">
      <div class="drawer__head"><a class="logo" href="index.html"><img src="${img('bonbila-logo-negative.png')}" alt="Bonbila Auto – ${t('home')}" width="149" height="44"></a><button class="iconbtn" type="button" data-close-drawer aria-label="${t('close')}">${icon('close', 'ico--lg')}</button></div>
      <div class="drawer__cats">
        <a class="dcat" href="${link('categorie.html', { vehicle_type: 'bulbs' })}" ${cur === 'bulbs' ? 'aria-current="page"' : ''}><span class="dcat__img"><img src="${img('cat/bec-halogen-h7-v1.webp')}" alt="" width="720" height="480" loading="lazy"></span><b>${t('navBulbs')}</b></a>
        <a class="dcat" href="${link('categorie.html', { vehicle_type: 'wipers' })}" ${cur === 'wipers' ? 'aria-current="page"' : ''}><span class="dcat__img"><img src="${img('cat/stergatoare-auto-v1.webp')}" alt="" width="720" height="480" loading="lazy"></span><b>${t('navWipers')}</b></a>
      </div>
      ${V2 ? '' : `<div class="drawer__car">${mmCar('wipers')}</div>`}
      <div class="drawer__socks"><p class="mm__h">${t('bySocket')}</p><div class="mm__socks">${['H7', 'H4', 'H1', 'H11', 'W5W', 'LED'].map(v => `<a href="${link('categorie.html', { vehicle_type: 'bulbs', [v === 'LED' ? 'tech' : 'bulb']: v })}">${v}</a>`).join('')}</div></div>
      <nav class="drawer__nav" aria-label="${t('menu')}">
        <a href="index.html#request">${t('navParts')}${icon('right')}</a>
        <a href="ghiduri.html">${t('navGuides')}${icon('right')}</a>
        <a href="contact.html">${t('navContact')}${icon('right')}</a>
        <a href="cont.html">${t('account')}${icon('right')}</a>
      </nav>
      <div class="drawer__foot">
        ${langSwitch()}
        <a href="tel:+40771147147">${icon('phone', 'ico--sm')}${t('phone')}</a>
        <a href="mailto:${t('email')}">${icon('mail', 'ico--sm')}${t('email')}</a>
      </div>
    </div>
  </div>
  <div class="toast" role="status" aria-live="polite" data-toast></div>`;
}

/* header behaviour: scrolled state, menu panels (hover on desktop, click/keyboard everywhere), search panel, phone menu */
function bindHeader() {
  const hdr = qs('[data-header]'); if (!hdr) return;
  const onScroll = () => hdr.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const btns = qsa('[data-mm]', hdr), sBtn = qs('[data-open-search]', hdr), sPanel = qs('#hsearch', hdr);
  let openId = null, timer;
  const closeAll = (focusBack) => {
    if (openId) { const b = qs(`[data-mm="${openId}"]`, hdr); b.setAttribute('aria-expanded', 'false'); qs('#mm-' + openId).hidden = true; if (focusBack) b.focus(); openId = null; }
    if (!sPanel.hidden) { sPanel.hidden = true; sBtn.setAttribute('aria-expanded', 'false'); hdr.classList.remove('is-search'); if (focusBack) sBtn.focus(); }
  };
  const openMM = id => { if (openId === id) return; closeAll(false); openId = id; qs(`[data-mm="${id}"]`, hdr).setAttribute('aria-expanded', 'true'); qs('#mm-' + id).hidden = false; };
  btns.forEach(b => {
    b.addEventListener('click', () => { clearTimeout(timer); openId === b.dataset.mm ? closeAll(false) : openMM(b.dataset.mm); });
    b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => openMM(b.dataset.mm), openId ? 0 : 90); });
  });
  hdr.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && openId) { clearTimeout(timer); timer = setTimeout(() => closeAll(false), 220); } });
  hdr.addEventListener('pointerenter', () => clearTimeout(timer));
  sBtn.addEventListener('click', () => {
    if (!sPanel.hidden) { closeAll(false); return; }
    closeAll(false); sPanel.hidden = false; sBtn.setAttribute('aria-expanded', 'true'); hdr.classList.add('is-search'); qs('#q', sPanel).focus();
  });
  document.addEventListener('pointerdown', e => { if (!hdr.contains(e.target)) closeAll(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const d = qs('#drawer.is-open'); if (d) { qs('[data-close-drawer]', d).click(); return; }
    if (openId || !sPanel.hidden) closeAll(true);
  });
  // phone menu: floating panel with a simple focus trap
  const drawer = qs('#drawer'), mb = qs('[data-open-drawer]');
  const openDrawer = () => { closeAll(false); drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('is-open')); mb.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; setTimeout(() => qs('[data-close-drawer]', drawer).focus(), 60); };
  const closeDrawer = () => { drawer.classList.remove('is-open'); document.body.style.overflow = ''; setTimeout(() => { drawer.hidden = true; }, 260); mb.setAttribute('aria-expanded', 'false'); mb.focus(); };
  mb.addEventListener('click', openDrawer);
  drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('[data-close-drawer]')) closeDrawer(); else if (e.target.closest('a[href^="#"], a[href*="#"]')) { drawer.classList.remove('is-open'); document.body.style.overflow = ''; setTimeout(() => { drawer.hidden = true; }, 260); mb.setAttribute('aria-expanded', 'false'); } });
  drawer.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = qsa('a[href],button', drawer).filter(x => x.offsetParent !== null); const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
}

function searchBox() {
  return `<form class="search" role="search" action="magazin.html" data-search>
    <label class="sr-only" for="q">${t('searchLabel')}</label>
    <div class="search__box">${icon('search')}
      <input id="q" name="q" type="search" placeholder="${t('searchPh')}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="suggest" aria-autocomplete="list" value="${esc(params.get('q') || '')}">
      <button class="search__btn" type="submit" aria-label="${t('searchBtn')}">${icon('search', 'ico--sm')}<span>${t('searchBtn')}</span></button>
    </div>
    <div class="suggest" id="suggest" role="listbox" aria-label="${t('searchLabel')}" hidden></div>
  </form>`;
}

function footer() {
  return `<footer class="footer is-night" data-room="night" id="contact">
    <div class="wrap footer__top">
      <div class="footer__brand">
        <img src="${img('bonbila-logo-negative.png')}" alt="Bonbila Auto" width="149" height="44" loading="lazy">
        <p>${t('footAbout')}</p>
        <div class="footer__contact">
          <a href="tel:+40771147147">${icon('phone')}${t('phone')}</a>
          <a href="tel:+40771148148">${icon('phone')}${t('phone2')}</a>
          <a href="mailto:${t('email')}">${icon('mail')}${t('email')}</a>
          <span>${icon('pin')}${t('address')}</span>
        </div>
      </div>
      <div><h3>${t('footInfo')}</h3><ul><li><a href="info.html?p=about">${t('fAbout')}</a></li><li><a href="ghiduri.html">${t('navGuides')}</a></li><li><a href="info.html?p=privacy">${t('fPrivacy')}</a></li><li><a href="info.html?p=terms">${t('fTerms')}</a></li><li><a href="info.html?p=cookies">${t('fCookies')}</a></li><li><button class="footer__lnk" type="button" data-ckopen>${t('ckSettings')}</button></li></ul></div>
      <div><h3>${t('footOrders')}</h3><ul><li><a href="info.html?p=shipping">${t('fShip')}</a></li><li><a href="info.html?p=payment">${t('fPay')}</a></li><li><a href="info.html?p=returns">${t('fRetPol')}</a></li><li><a href="cont.html?panel=returns">${t('fReturn')}</a></li><li><a href="cont.html">${t('fAccount')}</a></li><li><a href="index.html#request">${t('navParts')}</a></li><li><a href="contact.html">${t('navContact')}</a></li></ul></div>
      <div><h3>${t('language')}</h3>${langSwitch()}
        <div class="footer__pay" aria-label="${t('fPay')}"><span class="paymark">VISA</span><span class="paymark">Mastercard</span><span class="paymark">Apple Pay</span><span class="paymark">Google Pay</span><span class="paymark">${{ ro: 'Ramburs', de: 'Nachnahme', en: 'Cash on delivery' }[LANG]}</span></div>
        <div class="footer__legal mt16"><a href="https://anpc.ro/ce-este-sal/" rel="noopener">${t('anpc')}</a><a href="https://ec.europa.eu/consumers/odr" rel="noopener">${t('sol')}</a></div>
      </div>
    </div>
    <div class="wrap footer__bottom"><span>${t('rights')}</span>${SHOW_VERSIONS ? verSwitch() : ''}<span>${t('odbl', { a: '<a href="https://github.com/gor3a/vehicle-makes-models" rel="noopener">vehicle-makes-models</a>' })}</span></div>
  </footer>
  <a class="wa" href="https://wa.me/40771147147" rel="noopener" aria-label="${t('waAria')}"><span class="wa__t"><small>${t('waAsk')}</small><b>${t('waTalk')}</b></span><span class="wa__b">${WA_ICON}</span></a>`;
}
const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.24-1.37A9.93 9.93 0 1 0 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.82.83-3.03-.2-.31a8.24 8.24 0 1 1 6.97 3.85Zm4.52-6.17c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.16-.29.18-.54.06a6.76 6.76 0 0 1-3.38-2.96c-.26-.44.25-.41.73-1.37.08-.16.04-.3-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.41-.56-.42h-.48a.92.92 0 0 0-.67.31 2.8 2.8 0 0 0-.87 2.08 4.87 4.87 0 0 0 1.02 2.58c.13.16 1.76 2.69 4.27 3.77 1.59.69 2.2.75 3 .63.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.11-.22-.17-.47-.29Z"/></svg>';

/* ---------- product details: wiper lengths as dimension lines, bulbs as socket + light colour ---------- */
const kColor = k => k < 3600 ? '#FFC46B' : k < 4600 ? '#FFE9C4' : k < 5600 ? '#F1F3F8' : '#D3E1FF';
const kPos = k => Math.max(0, Math.min(100, (k - 2700) / 40)) + '%';   // scale runs 2700 K → 6700 K
const kName = k => t(k < 4000 ? 'kWarm' : k < 5000 ? 'kNeutral' : 'kCool');
const dimRow = (n, lab = '') => `<span class="dim" style="--k:${Math.min(1, n / 750).toFixed(3)}">${lab ? `<span>${lab}</span>` : ''}<i></i><span><b>${n}</b> mm</span></span>`;
function pdetail(p) {
  const A = p.attrs;
  if (p.type === 'wipers') {
    const a = parseInt(A.len1), b = parseInt(A.len2);
    if (!a) return '';
    return `<span class="dims" role="img" aria-label="${esc(t('lensAria', { a: A.len1, b: A.len2 || '–' }))}">${dimRow(a)}${b ? dimRow(b) : ''}</span>`;
  }
  const k = parseInt(A.kelvin);
  return `<span class="pmeta">${A.bulb ? `<span class="sock">${esc(A.bulb)}</span>` : ''}${k ? `<span class="kel" style="--kc:${kColor(k)}">${k}K</span>` : ''}${A.watt ? `<span>${esc(A.watt)}</span>` : ''}</span>`;
}
function pgfx(p) {
  const A = p.attrs;
  if (p.type === 'wipers') {
    const a = parseInt(A.len1), b = parseInt(A.len2);
    if (!a) return '';
    return `<div class="pgfx"><span class="dims" role="img" aria-label="${esc(t('lensAria', { a: A.len1, b: A.len2 || '–' }))}">${dimRow(a, t('dimDriver'))}${b ? dimRow(b, t('dimPass')) : ''}</span></div>`;
  }
  const k = parseInt(A.kelvin);
  return `<div class="pgfx"><div class="pgfx__row"><span class="sock">${esc(A.bulb || '')}</span>
    ${k ? `<div class="pgfx__k" role="img" aria-label="${esc(t('spKelvin') + ': ' + k + ' K, ' + kName(k))}"><div class="kscale__bar"><i style="--x:${kPos(k)};--kc:${kColor(k)}"></i></div><p><b>${k}K</b><span>${kName(k)}</span></p></div>`
        : `<div class="pgfx__k"><p><b>${esc(A.tech || '')}</b><span>${esc([A.watt, A.volt].filter(Boolean).join(', '))}</span></p></div>`}</div></div>`;
}

/* ---------- product card ---------- */
function card(p, opt = {}) {
  const c = opt.car;
  const sale = p.reg > p.price, pct = sale ? Math.round((1 - p.price / p.reg) * 100) : 0;
  const out = p.stock === 'out';
  const nm = esc(pname(p));
  const fit = c && p.fits.length && fitsCar(p, c) ? `<span class="pcard__fit">${icon('check')}${esc(t('fitsOn', { car: carLabel(c) }))}</span>` : '';
  return `<article class="pcard">
    <div class="pcard__img"><img src="${img(p.imgs[0])}" alt="" width="600" height="600" loading="lazy" decoding="async">
      <div class="pcard__tags">${sale ? `<span class="badge badge--sale">−${pct}%</span>` : ''}${p.attrs.tech === 'LED' ? '<span class="badge badge--brand">LED</span>' : ''}</div></div>
    <button class="iconbtn iconbtn--white pcard__fav" type="button" data-fav="${p.id}" aria-pressed="${wished(p.id)}" aria-label="${t('fav')}: ${nm}">${icon('heart')}</button>
    <div class="pcard__body">
      <span class="pcard__brand">${esc(p.brand)}</span>
      <a class="pcard__name" href="${link('produs.html', { id: p.id })}">${nm}</a>
      ${pdetail(p)}
      <span class="pcard__sku">${t('code')}: ${esc(p.sku)}</span>
      ${fit}
      <span class="stock stock--${p.stock}">${t('st_' + p.stock)}</span>
      <div class="pcard__foot">
        <span class="price${sale ? ' price--sale' : ''}">${sale ? `<del><span class="sr-only">${{ ro: 'Preț inițial', de: 'Alter Preis', en: 'Original price' }[LANG]}: </span>${money(p.reg)}</del>` : ''}${priceHTML(p.price)}</span>
        ${out ? `<a class="addbtn addbtn--ghost" href="${link('produs.html', { id: p.id })}" aria-label="${t('view')}: ${nm}">${icon('right')}</a>`
              : `<button class="addbtn" type="button" data-add="${p.id}" aria-label="${t('add')}: ${nm}">${icon('plus')}</button>`}
      </div>
    </div>
  </article>`;
}

/* ---------- vehicle finder (home hero + category bar) ---------- */
function brandCombo(id, make) {
  return `<div class="combo" data-combo="${id}">
    <button class="combo__btn" type="button" id="${id}-btn" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}-lbl ${id}-btn">
      ${make ? logo(make) + `<span>${esc(make)}</span>` : `<span class="ph">${t('brandPh')}</span>`}</button>
    <div class="combo__pop" hidden>
      <div class="search__box">${icon('search', 'ico--sm')}<input type="text" role="combobox" aria-expanded="true" aria-controls="${id}-list" aria-autocomplete="list" placeholder="${t('brandSearch')}" aria-label="${t('brandSearch')}" autocomplete="off"></div>
      <div class="combo__list" id="${id}-list" role="listbox" aria-label="${t('brandPh')}"></div>
    </div>
    <input type="hidden" name="vehicle_make" value="${esc(make || '')}">
  </div>`;
}
function modelOptions(make, type, model) {
  const ms = make ? modelsFor(make, type) : [];
  return `<option value="">${t('modelPh')}</option>` + ms.map(m => `<option ${m === model ? 'selected' : ''}>${esc(m)}</option>`).join('');
}
function finderHome(o = {}) {
  const type = 'wipers';
  const pop = D.popular.slice(0, 8);
  const lbl = (n, id, k) => `<div class="finder__label"><span id="${id}"><span class="num">${n}</span>${t(k)}</span></div>`;
  const go = `<button class="btn btn--primary btn--lg${o.big ? ' finder__go' : ' btn--block'}" type="button" data-go>${t('pickCar')}</button>`;
  return `<div class="finder${o.big ? ' finder--big' : ''}" id="finder" data-finder data-type="${type}">
    ${o.big ? `<div class="finder__top"><h2 class="finder__title">${icon('wiper')}${t('v2FTitle')}</h2><a class="pill" href="${link('categorie.html', { vehicle_type: 'wipers' })}">${t('wipAll')}${icon('right', 'ico--sm')}</a></div>`
    : `<div class="tabs" role="tablist" aria-label="${t('finderTabs')}">
      <button role="tab" type="button" aria-selected="true" data-type="wipers">${icon('wiper')}${t('tabWipers')}</button>
      <button role="tab" type="button" aria-selected="false" data-type="bulbs">${icon('bulb')}${t('tabBulbs')}</button>
    </div>`}
    <div class="finder__step">
      ${lbl(1, 'hf-lbl', 'step1')}
      <div class="logos" role="group" aria-labelledby="hf-lbl">${pop.map(m => `<button type="button" data-pick="${esc(m)}" aria-pressed="false">${logo(m)}<span>${esc(m === 'Mercedes-Benz' ? 'Mercedes' : m === 'Volkswagen' ? 'VW' : m)}</span></button>`).join('')}</div>
      ${o.big ? lbl(2, 'hf-lbl2', 'step2') : ''}
      <div class="finder__fields">
        ${brandCombo('hf', '')}
        <div class="field"><label class="sr-only" for="hf-model">${t('step2')}</label>
          <div class="selwrap" data-modelwrap><select class="select" id="hf-model" name="vehicle_model" disabled aria-describedby="hf-err">${modelOptions('', type)}</select></div></div>
        ${o.big ? go : ''}
      </div>
    </div>
    ${o.big ? '' : go}
    <p class="ferr finder__err" id="hf-err" role="alert" hidden>${t('needBrandModel')}</p>
    ${garage && !o.big ? `<div class="lastcar">${logo(garage.make)}<div><small>${t('lastCar')}</small><b>${esc(carLabel(garage))}</b> <span class="muted">${esc(carYears(garage))}</span></div>
      <a class="btn btn--dark btn--sm" href="${link('categorie.html', { vehicle_type: garage.type || 'wipers', vehicle_make: garage.make, vehicle_model: garage.model, vehicle_generation: garage.slug })}">${t('seeProducts')}</a></div>` : ''}
  </div>`;
}

function bindCombo(root, onPick) {
  const btn = qs('.combo__btn', root), pop = qs('.combo__pop', root), inp = qs('input[type=text]', pop), list = qs('[role=listbox]', pop), hidden = qs('input[type=hidden]', root);
  const id = root.dataset.combo;
  let items = [], active = -1;
  const render = () => {
    const q = norm(inp.value);
    const all = D.brands.map(b => b.n);
    let html = '', idx = 0; items = [];
    const opt = m => { items.push(m); return `<div role="option" id="${id}-o${idx}" data-i="${idx++}" aria-selected="false" class="${m === hidden.value ? 'is-current' : ''}">${logo(m)}<span>${esc(m)}</span></div>`; };
    if (!q) {
      html += `<div class="grp" role="presentation">${t('popular')}</div>` + D.popular.filter(m => all.includes(m)).map(opt).join('');
      html += `<div class="grp" role="presentation">${t('allBrandsGrp')}</div>` + all.map(opt).join('');
    } else {
      const res = all.filter(m => norm(m).includes(q)).sort((a, b) => norm(a).indexOf(q) - norm(b).indexOf(q));
      html = res.length ? res.map(opt).join('') : `<div class="combo__none">${t('noBrand')}</div>`;
    }
    list.innerHTML = html; active = -1; inp.removeAttribute('aria-activedescendant');
  };
  const open = () => { pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); inp.value = ''; render(); inp.focus(); document.addEventListener('pointerdown', outside, true); };
  const close = (focus = true) => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); if (focus) btn.focus(); };
  const outside = e => { if (!root.contains(e.target)) close(false); };
  const setActive = i => { const opts = qsa('[role=option]', list); if (!opts.length) return; active = (i + opts.length) % opts.length; opts.forEach((o, k) => o.setAttribute('aria-selected', k === active)); inp.setAttribute('aria-activedescendant', opts[active].id); opts[active].scrollIntoView({ block: 'nearest' }); };
  const choose = m => { hidden.value = m; btn.innerHTML = logo(m) + `<span>${esc(m)}</span>`; close(); onPick(m); };
  btn.addEventListener('click', () => pop.hidden ? open() : close());
  inp.addEventListener('input', render);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); const i = active >= 0 ? active : (items.length === 1 ? 0 : -1); if (i >= 0) choose(items[i]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close(false);
  });
  list.addEventListener('click', e => { const o = e.target.closest('[role=option]'); if (o) choose(items[+o.dataset.i]); });
  return { set: m => { hidden.value = m || ''; btn.innerHTML = m ? logo(m) + `<span>${esc(m)}</span>` : `<span class="ph">${t('brandPh')}</span>`; }, get: () => hidden.value };
}

function bindFinder(root, opts = {}) {
  if (!root) return;
  let type = root.dataset.type || 'wipers';
  const sel = qs('select[name=vehicle_model]', root), wrap = qs('[data-modelwrap]', root), err = qs('.finder__err', root), yearSel = qs('select[name=vehicle_year]', root);
  const combo = bindCombo(qs('[data-combo]', root), m => setMake(m, true));
  const setMake = (m, focusModel) => {
    combo.set(m);
    qsa('[data-pick]', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === m));
    sel.innerHTML = modelOptions(m, type); sel.disabled = !m;
    const old = qs('.blogo', wrap); if (old) old.remove();
    if (m) wrap.insertAdjacentHTML('afterbegin', logo(m));
    if (yearSel) { yearSel.innerHTML = `<option value="">${t('yearPh')}</option>`; yearSel.disabled = true; }
    if (err) err.hidden = true;
    if (focusModel && m) sel.focus();
  };
  sel.addEventListener('change', () => {
    if (err) err.hidden = true;
    if (yearSel) {
      const [a, b] = modelYears(combo.get(), sel.value);
      yearSel.innerHTML = `<option value="">${t('yearPh')}</option>` + Array.from({ length: b - a + 1 }, (_, i) => b - i).map(y => `<option>${y}</option>`).join('');
      yearSel.disabled = !sel.value;
    }
  });
  qsa('[data-pick]', root).forEach(b => b.addEventListener('click', () => setMake(b.dataset.pick, true)));
  qsa('[role=tab]', root).forEach(tab => tab.addEventListener('click', () => {
    type = tab.dataset.type; root.dataset.type = type;
    qsa('[role=tab]', root).forEach(x => x.setAttribute('aria-selected', x === tab));
    const m = combo.get(), cur = sel.value; sel.innerHTML = modelOptions(m, type, cur);
  }));
  qsa('[role=tab]', root).forEach((tab, i, all) => tab.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; n.focus(); n.click(); }
  }));
  qs('[data-go]', root).addEventListener('click', () => {
    const make = combo.get(), model = sel.value;
    if (!make || !model) { err.hidden = false; (make ? sel : qs('.combo__btn', root)).setAttribute('aria-invalid', 'true'); (make ? sel : qs('.combo__btn', root)).focus(); return; }
    const year = yearSel && yearSel.value ? +yearSel.value : null;
    const gens = D.gens[make + '|' + model] || [];
    if (year && gens.length) {
      const hit = gens.filter(g => year >= g.from && year <= (g.to || YEAR_NOW));
      if (hit.length === 1) { location.href = link('categorie.html', { vehicle_type: type, vehicle_make: make, vehicle_model: model, vehicle_generation: hit[0].slug }); return; }
    }
    location.href = link('masini.html', { vehicle_make: make, vehicle_model: model, vehicle_type: type, year });
  });
  if (opts.make) { setMake(opts.make, false); }
  return { setMake };
}

/* ---------- search suggestions (logos for cars) ---------- */
function bindSearch() {
  const form = qs('[data-search]'); if (!form) return;
  const inp = qs('input', form), box = qs('#suggest', form);
  let active = -1, timer;
  const hl = (s, q) => { const i = norm(s).indexOf(q); return i < 0 || !q ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length)); };
  const run = () => {
    const raw = inp.value.trim(), q = norm(raw);
    if (q.length < 2) { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
    const cars = [];
    D.brands.forEach(b => { if (norm(b.n).startsWith(q) || norm(b.n) === q) cars.push({ make: b.n, model: null }); });
    Object.entries(D.models).forEach(([mk, ms]) => ms.forEach(m => { const full = norm(mk + ' ' + m[0]); if (norm(m[0]).startsWith(q) || full.startsWith(q) || (q.includes(' ') && full.includes(q))) cars.push({ make: mk, model: m[0] }); }));
    const carsTop = cars.sort((a, b) => (a.model ? 1 : 0) - (b.model ? 1 : 0) || (D.gens[b.make + '|' + b.model] ? 1 : 0) - (D.gens[a.make + '|' + a.model] ? 1 : 0)).slice(0, 5);
    const prods = PRODUCTS.filter(p => norm(pname(p) + ' ' + p.sku + ' ' + p.brand).includes(q)).slice(0, 5);
    let n = 0, html = '';
    if (carsTop.length) html += `<div role="group" aria-label="${t('sCars')}"><h3 aria-hidden="true">${t('sCars')}</h3>` + carsTop.map(c => {
      const href = c.model ? link('masini.html', { vehicle_make: c.make, vehicle_model: c.model, vehicle_type: 'wipers' }) : link('masini.html', { vehicle_make: c.make, vehicle_type: 'wipers' });
      return `<a role="option" id="sg${n++}" href="${href}" aria-selected="false"><span class="s-thumb" style="background:#fff;border:1px solid var(--line)">${logo(c.make)}</span><span class="s-main"><b>${hl(c.model ? c.make + ' ' + c.model : c.make, q)}</b><small>${c.model ? t('sCarHint') : t('sBrandHint')}</small></span>${icon('right')}</a>`;
    }).join('') + '</div>';
    if (prods.length) html += `<div role="group" aria-label="${t('sProducts')}"><h3 aria-hidden="true">${t('sProducts')}</h3>` + prods.map(p => `<a role="option" id="sg${n++}" href="${link('produs.html', { id: p.id })}" aria-selected="false"><span class="s-thumb"><img src="${img(p.imgs[0])}" alt="" width="44" height="44" loading="lazy"></span><span class="s-main"><b>${hl(pname(p), q)}</b><small>${t('code')}: ${esc(p.sku)}</small></span><span class="s-price">${money(p.price)}</span></a>`).join('') + '</div>';
    if (!html) html = `<p class="s-empty">${esc(t('sNone', { q: raw }))}</p>`;
    html += `<a role="option" id="sg${n++}" class="s-all" href="${link('magazin.html', { q: raw })}" aria-selected="false">${esc(t('sAll', { q: raw }))}</a>`;
    box.innerHTML = html; box.hidden = false; inp.setAttribute('aria-expanded', 'true'); active = -1; inp.removeAttribute('aria-activedescendant');
  };
  inp.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 90); });
  inp.addEventListener('focus', run);
  inp.addEventListener('keydown', e => {
    const opts = qsa('[role=option]', box);
    if (box.hidden || !opts.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length; opts.forEach((o, i) => o.setAttribute('aria-selected', i === active)); inp.setAttribute('aria-activedescendant', opts[active].id); opts[active].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); location.href = opts[active].getAttribute('href'); }
    else if (e.key === 'Escape') { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('pointerdown', e => { if (!form.contains(e.target)) { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); } });
}

/* ---------- toast / cart ui ---------- */
function toast(msg, ic = 'checkc') { const el = qs('[data-toast]'); if (!el) return; el.innerHTML = icon(ic) + esc(msg); el.classList.add('is-on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('is-on'), 2600); }
function updateCartUI() {
  qsa('[data-cartcount]').forEach(e => e.textContent = cartCount());
  qsa('[data-carttotal]').forEach(e => e.textContent = money(cartTotal()));
  qsa('[data-cartlink]').forEach(a => a.setAttribute('aria-label', `${t('cart')}: ${cartCount()} – ${money(cartTotal())}`));
}
function addToCart(p, qty, car) {
  const key = p.id + '|' + (car ? norm(car.make + ' ' + (car.gen || car.model) + ' ' + (car.year || '')).replace(/ /g, '-') : 'none');
  const ex = cart.find(l => l.key === key);
  if (ex) ex.qty += qty; else cart.push({ key, id: p.id, qty, car: car || null });
  saveCart();
}

/* ---------- modal helper (focus trap, Esc, return focus) ---------- */
let modalReturn = null;
function openModal(html, onReady) {
  let m = qs('#modal');
  if (!m) { document.body.insertAdjacentHTML('beforeend', '<div class="modal" id="modal" hidden><div class="modal__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"></div></div>'); m = qs('#modal');
    m.addEventListener('click', e => { if (e.target === m) closeModal(); });
    m.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
      if (e.key === 'Tab') { const f = qsa('button:not([disabled]),[href],input:not([type=hidden]):not([disabled]),select:not([disabled]),textarea,summary,[tabindex]:not([tabindex="-1"])', m).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
  }
  modalReturn = document.activeElement;
  qs('.modal__panel', m).innerHTML = html;
  m.hidden = false; document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => m.classList.add('is-open'));
  onReady && onReady(qs('.modal__panel', m));
}
function closeModal() {
  const m = qs('#modal'); if (!m) return;
  m.classList.remove('is-open'); document.body.style.overflow = '';
  setTimeout(() => { m.hidden = true; }, 250);
  if (modalReturn && document.contains(modalReturn)) modalReturn.focus();
}

/* ---------- vehicle confirmation (their bonbila-vehicle-confirmation / .bbvc-*) ---------- */
function confirmVehicle(p, { qty = 1, editKey = null } = {}) {
  const line = editKey ? cart.find(l => l.key === editKey) : null;
  let c = line && line.car ? { ...line.car } : (garage ? { ...garage } : (p.fits[0] ? { make: p.fits[0].make, model: p.fits[0].model, gen: p.fits[0].gen } : {}));
  const genObj = c.make && c.model ? findGen(c.make, c.model, c.gen) : null;
  if (genObj) { c.from = genObj.from; c.to = genObj.to; c.slug = genObj.slug; }
  const makes = D.brands.map(b => b.n);
  const html = `
    <div class="modal__head"><div><h2 id="modal-title">${editKey ? t('editCar') : t('cfTitle')}</h2><p>${t('cfLead')}</p></div>
      <button class="iconbtn iconbtn--line" type="button" data-x aria-label="${t('close')}">${icon('close')}</button></div>
    <form class="bbvc-form" novalidate>
      <div class="modal__body">
        <div class="modal__product"><span class="s-thumb"><img src="${img(p.imgs[0])}" alt="" width="56" height="56"></span><div><b>${esc(pname(p))}</b><small>${t('code')}: ${esc(p.sku)}${qty > 1 ? `, ${qty} ${t('piece')}` : ''}</small></div></div>
        <div class="grid2">
          <div class="field"><label for="cf-make">${t('cfMake')} <span class="req" aria-hidden="true">*</span></label>
            <div class="selwrap" data-lw>${c.make ? logo(c.make) : ''}<select class="select" id="cf-make" required aria-describedby="cf-make-e"><option value="">${t('cfChooseMake')}</option>${makes.map(m => `<option ${m === c.make ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></div>
            <span class="ferr" id="cf-make-e" hidden>${t('cfFill')}</span></div>
          <div class="field"><label for="cf-model">${t('cfModel')} <span class="req" aria-hidden="true">*</span></label>
            <select class="select" id="cf-model" required aria-describedby="cf-model-e"></select><span class="ferr" id="cf-model-e" hidden>${t('cfFill')}</span></div>
          <div class="field"><label for="cf-gen">${t('cfGen')} <span class="req" aria-hidden="true">*</span></label>
            <select class="select" id="cf-gen" required aria-describedby="cf-gen-e"></select><span class="ferr" id="cf-gen-e" hidden>${t('cfFill')}</span></div>
          <div class="field"><label for="cf-year">${t('cfYear')} <span class="req" aria-hidden="true">*</span></label>
            <select class="select" id="cf-year" required aria-describedby="cf-year-e"></select><span class="ferr" id="cf-year-e" hidden>${t('cfFill')}</span></div>
        </div>
        <div class="notice" data-mismatch hidden style="background:var(--bad-soft);color:var(--bad)">${icon('alert')}<span>${t('cfMismatch')}</span></div>
        <details class="optional" ${c.vin || c.photo ? 'open' : ''}>
          <summary>${icon('doc')}<span>${t('cfOptional')}<small>${t('cfOptionalD')}</small></span>${icon('plus')}</summary>
          <div class="optional__body">
            <div class="field"><label for="cf-vin">${t('cfVin')}</label><input class="input" id="cf-vin" maxlength="17" autocapitalize="characters" spellcheck="false" value="${esc(c.vin || '')}" aria-describedby="cf-vin-h cf-vin-e" placeholder="WF0AXXWPMAFJ48210" style="text-transform:uppercase;letter-spacing:.06em">
              <span class="fhelp" id="cf-vin-h">${t('cfVinHelp')}</span><span class="ferr" id="cf-vin-e" hidden>${t('cfVinErr')}</span></div>
            <div class="field"><span class="flabel">${t('cfPhoto')}</span>
              <div class="upload">
                <label class="btn btn--soft btn--sm mob">${icon('camera', 'ico--sm')}${t('cfShoot')}<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" data-photo></label>
                <label class="btn btn--soft btn--sm">${icon('upload', 'ico--sm')}${t('cfUpload')}<input type="file" accept="image/jpeg,image/png,image/webp" data-photo></label>
              </div>
              <div class="filepill" data-file ${c.photo ? '' : 'hidden'}>${icon('doc', 'ico--sm')}<span>${esc(c.photo || '')}</span><button class="iconbtn" type="button" data-rmphoto aria-label="${t('cfRemovePhoto')}">${icon('close', 'ico--sm')}</button></div>
              <span class="fhelp">${t('cfPhotoHelp')}</span></div>
          </div>
        </details>
        <p class="privacy">${icon('lock')}<span>${t('cfPrivacy')} ${t('cfRequired')}</span></p>
      </div>
      <div class="modal__foot">
        <button class="btn btn--primary btn--lg btn--block" type="submit">${editKey ? t('cfSave') : t('cfSubmit')}</button>
        <button class="btn btn--ghost btn--block" type="button" data-x>${t('cfCancel')}</button>
      </div>
    </form>`;
  openModal(html, panel => {
    const f = n => qs('#cf-' + n, panel);
    let photo = c.photo || '';
    const fillModels = () => { const ms = f('make').value ? modelsFor(f('make').value, p.type) : []; f('model').innerHTML = `<option value="">${t('cfChooseModel')}</option>` + ms.map(m => `<option ${m === c.model ? 'selected' : ''}>${esc(m)}</option>`).join(''); f('model').disabled = !ms.length; };
    const fillGens = () => {
      const mk = f('make').value, md = f('model').value, gens = D.gens[mk + '|' + md];
      if (!md) { f('gen').innerHTML = `<option value="">${t('cfChooseGen')}</option>`; f('gen').disabled = true; return; }
      if (gens) f('gen').innerHTML = `<option value="">${t('cfChooseGen')}</option>` + gens.map(g => `<option value="${esc(g.slug)}" ${g.name === c.gen ? 'selected' : ''}>${esc(g.name.replace(/ - /g, ' '))} (${yearsLabel(g.from, g.to)})</option>`).join('');
      else { const [a, b] = modelYears(mk, md); f('gen').innerHTML = `<option value="all" selected>${esc(md)} (${yearsLabel(a, b >= YEAR_NOW ? null : b)})</option>`; }
      f('gen').disabled = false;
    };
    const fillYears = () => {
      const mk = f('make').value, md = f('model').value, gs = f('gen').value; let a, b;
      const g = (D.gens[mk + '|' + md] || []).find(x => x.slug === gs);
      if (g) { a = g.from; b = g.to || YEAR_NOW; } else if (gs === 'all') { [a, b] = modelYears(mk, md); } else { f('year').innerHTML = `<option value="">${t('cfChooseYear')}</option>`; f('year').disabled = true; return; }
      f('year').innerHTML = `<option value="">${t('cfChooseYear')}</option>` + Array.from({ length: b - a + 1 }, (_, i) => b - i).map(y => `<option ${y === c.year ? 'selected' : ''}>${y}</option>`).join('');
      f('year').disabled = false;
    };
    const checkMismatch = () => {
      const mk = f('make').value, md = f('model').value, g = (D.gens[mk + '|' + md] || []).find(x => x.slug === f('gen').value);
      const bad = p.fits.length && mk && md && f('gen').value && !fitsCar(p, { make: mk, model: md, gen: g ? g.name : null });
      qs('[data-mismatch]', panel).hidden = !bad; return bad;
    };
    fillModels(); fillGens(); fillYears();
    f('make').addEventListener('change', () => { const w = qs('[data-lw]', panel); const o = qs('.blogo', w); if (o) o.remove(); if (f('make').value) w.insertAdjacentHTML('afterbegin', logo(f('make').value)); c.model = null; c.gen = null; fillModels(); fillGens(); fillYears(); checkMismatch(); });
    f('model').addEventListener('change', () => { c.gen = null; fillGens(); fillYears(); checkMismatch(); });
    f('gen').addEventListener('change', () => { fillYears(); checkMismatch(); });
    qsa('[data-photo]', panel).forEach(inp => inp.addEventListener('change', () => { const file = inp.files[0]; if (!file) return; photo = file.name; const pill = qs('[data-file]', panel); qs('span', pill).textContent = file.name; pill.hidden = false; }));
    qs('[data-rmphoto]', panel).addEventListener('click', () => { photo = ''; qs('[data-file]', panel).hidden = true; });
    qsa('[data-x]', panel).forEach(b => b.addEventListener('click', closeModal));
    checkMismatch();
    qs('form', panel).addEventListener('submit', e => {
      e.preventDefault();
      let first = null;
      ['make', 'model', 'gen', 'year'].forEach(n => { const ok = !!f(n).value; f(n).setAttribute('aria-invalid', !ok); qs('#cf-' + n + '-e', panel).hidden = ok; if (!ok && !first) first = f(n); });
      const vin = f('vin').value.trim().toUpperCase();
      const vinOk = !vin || /^[A-HJ-NPR-Z0-9]{17}$/.test(vin);
      f('vin').setAttribute('aria-invalid', !vinOk); qs('#cf-vin-e', panel).hidden = vinOk; if (!vinOk && !first) first = f('vin');
      if (first) { first.focus(); return; }
      if (checkMismatch()) { qs('[data-mismatch]', panel).scrollIntoView({ block: 'center' }); return; }
      const mk = f('make').value, md = f('model').value, g = (D.gens[mk + '|' + md] || []).find(x => x.slug === f('gen').value);
      const [ya, yb] = modelYears(mk, md);
      const car = { make: mk, model: md, gen: g ? g.name : null, slug: g ? g.slug : null, from: g ? g.from : ya, to: g ? g.to : (yb >= YEAR_NOW ? null : yb), year: +f('year').value, vin: vin || undefined, photo: photo || undefined, type: p.type };
      saveGarage({ make: car.make, model: car.model, gen: car.gen, slug: car.slug, from: car.from, to: car.to, type: p.type });
      if (editKey) { const l = cart.find(x => x.key === editKey); if (l) l.car = car; saveCart(); closeModal(); toast(t('cfSaved')); if (PAGE === 'cart') renderCart(); refreshGarage(); return; }
      addToCart(p, qty, car); refreshGarage();
      panel.innerHTML = `<div class="success"><span class="success__ico">${icon('check')}</span><h2 id="modal-title" tabindex="-1">${t('cfAdded')}</h2>
        <span class="carline">${logo(car.make)}${esc(carLabel(car))}, ${car.year}</span><p>${t('cfAddedD')}</p></div>
        <div class="modal__foot" style="position:static"><a class="btn btn--primary btn--lg btn--block" href="cos.html">${t('cfViewCart')}</a><button class="btn btn--ghost btn--block" type="button" data-x>${t('cfContinue')}</button></div>`;
      qs('[data-x]', panel).addEventListener('click', closeModal); qs('#modal-title', panel).focus();
    });
    setTimeout(() => (f('make').value ? (f('year').value ? qs('button[type=submit]', panel) : f('year').disabled ? f('model') : f('year')) : f('make')).focus(), 60);
  });
}

function handleAdd(id, qty = 1, opener) {
  const p = byId(id); if (!p) return;
  if (p.type === 'wipers') { confirmVehicle(p, { qty }); return; }
  addToCart(p, qty, garage ? { ...garage, year: undefined } : null);
  toast(`${t('toastAdded')}. ${t('total')}: ${money(cartTotal())}`);
  if (opener) { opener.animate([{ transform: 'scale(1)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 260 }); }
}
function refreshGarage() { const g = qs('[data-garage]'); if (g) g.innerHTML = garageChip(); qsa('.mm__car').forEach(el => { el.innerHTML = mmCar(el.closest('#mm-bulbs') ? 'bulbs' : 'wipers'); }); const dc = qs('.drawer__car'); if (dc) dc.innerHTML = mmCar('wipers'); }

/* ======================================================================
   PAGES
   ====================================================================== */
// category photos: real pixel size + a scale so all four objects read at the same visual size
// [width, height, scale in the v1 tiles, scale in the square v2 tiles]
const CAT_IMG = { 'stergatoare-auto-v1': [720, 480, .94, 1.3], 'bec-halogen-h7-v1': [720, 1080, 1.1, 1], 'bec-led-h7-v1': [720, 1080, 1.1, 1], 'disc-frana-etrier-v1': [720, 720, .88, .92] };
function homeParts() {
  const wipers = [2172, 1381, 1554, 1478].map(byId).filter(Boolean);
  const brandWall = D.popular.slice(0, 16);
  return {
  how: `
  <section class="section section--tight" aria-labelledby="how-h" style="padding-top:0"><div class="wrap">
    <div class="shead"><h2 id="how-h">${t('howTitle')}</h2></div>
    <ol class="steps">
      <li class="step"><span class="step__n" aria-hidden="true"></span><h3>${t('how1')}</h3><p>${t('how1d')}</p><span class="step__art">${['Dacia', 'Volkswagen', 'Ford'].map(m => logo(m, 'blogo--tile')).join('')}</span></li>
      <li class="step"><span class="step__n" aria-hidden="true"></span><h3>${t('how2')}</h3><p>${t('how2d')}</p><span class="step__art"><span class="badge">${icon('calendar', 'ico--sm')}2015</span><span class="badge">VIN</span></span></li>
      <li class="step"><span class="step__n" aria-hidden="true"></span><h3>${t('how3')}</h3><p>${t('how3d')}</p><span class="step__art"><span class="badge badge--ok">${icon('check', 'ico--sm')}OK</span></span></li>
    </ol>
  </div></section>`,
  wipers: `
  <section class="section" aria-labelledby="wip-h"><div class="wrap">
    <div class="shead"><div><h2 id="wip-h">${t('wipRailTitle')}</h2><p>${t('wipRailLead')}</p></div><a class="arrowlink" href="${link('categorie.html', { vehicle_type: 'wipers' })}">${t('wipAll')}</a></div>
    <div class="rail">${wipers.map(p => card(p, { car: garage })).join('')}</div>
  </div></section>`,
  brands: `
  <section class="section section--tight" aria-labelledby="brands-h" style="padding-top:0"><div class="wrap">
    <div class="shead"><div><h2 id="brands-h">${t('brandsTitle')}</h2><p>${t('brandsLead')}</p></div>
      <a class="btn btn--ghost" href="${link('masini.html', { vehicle_type: 'wipers' })}">${t('brandsAll', { n: D.brands.length })}</a></div>
    <div class="brandwall">${brandWall.map(m => `<a href="${link('masini.html', { vehicle_make: m, vehicle_type: 'wipers' })}" aria-label="${esc(m)}">${logo(m)}<span aria-hidden="true">${esc(m === 'Mercedes-Benz' ? 'Mercedes' : m)}</span></a>`).join('')}</div>
    <h3 class="subhead mt32">${t('makersTitle')}</h3>
    <div class="makers" aria-label="${t('makersTitle')}">${['BOSCH', 'OSRAM', 'PHILIPS', 'VALEO', 'HELLA', 'DENSO', 'SWF', 'TRICO', 'NEOLUX'].map(x => `<span>${x}</span>`).join('')}</div>
  </div></section>`,
  guides: `
  <section class="section section--tight" data-room="day" id="guides" aria-labelledby="guides-h"><div class="wrap">
    <div class="shead"><div><h2 id="guides-h">${t('guidesTitle')}</h2><p>${t('guidesLead')}</p></div><a class="arrowlink" href="ghiduri.html">${t('guidesAll')}</a></div>
    <div class="guides">${[['g1', 'bec-halogen-h7-v1'], ['g2', 'stergatoare-auto-v1'], ['g3', 'bec-led-h7-v1']].map(([k, im]) => `<a class="guide" href="ghiduri.html?g=${k}"><span class="guide__img"><img src="${img('cat/' + im + '.webp')}" alt="" loading="lazy" width="720" height="480"></span><div><h3>${t(k)}</h3><small>${t(k + 'm')}</small></div></a>`).join('')}</div>
    <p class="proto">${icon('info')}<span>${t('protoNote')}</span></p>
  </div></section>`,
  request: `
  <section class="section is-night reqsec" id="request" aria-labelledby="req-h"><div class="wrap request">
    <div><h2 id="req-h">${t('reqTitle')}</h2><p>${t('reqLead')}</p></div>
    <form data-reqform novalidate>
      <div class="field"><label for="rq-vin">${t('reqVin')}</label><input class="input" id="rq-vin" maxlength="17" autocapitalize="characters" spellcheck="false" placeholder="WF0AXXWPMAFJ48210" aria-describedby="rq-vin-h" style="text-transform:uppercase"><span class="fhelp" id="rq-vin-h">${t('reqVinHelp')}</span></div>
      <div class="row2"><div class="field"><label for="rq-part">${t('reqPart')}</label><input class="input" id="rq-part" placeholder="${t('reqPartPh')}"></div>
      <div class="field"><label for="rq-tel">${t('reqPhone')}</label><input class="input" id="rq-tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="07xx xxx xxx"></div></div>
      <button class="btn btn--primary btn--lg" type="submit">${t('reqSend')}</button>
    </form>
  </div></section>`,
  };
}

function pageHome() {
  if (V2) return pageHomeV2();
  const P = homeParts();
  const bulbs = [47, 56, 48, 59].map(byId).filter(Boolean);
  const cats = [
    ['catWipers', 'catWipersD', 'stergatoare-auto-v1', link('categorie.html', { vehicle_type: 'wipers' }), '1.400+'],
    ['catHalogen', 'catHalogenD', 'bec-halogen-h7-v1', link('categorie.html', { vehicle_type: 'bulbs', tech: 'Halogen' }), ''],
    ['catLed', 'catLedD', 'bec-led-h7-v1', link('categorie.html', { vehicle_type: 'bulbs', tech: 'LED' }), ''],
    ['catParts', 'catPartsD', 'disc-frana-etrier-v1', '#request', t('request')],
  ];
  const ticks = [[3200, 'Halogen', 'kWarm'], [4300, 'Xenon', 'kNeutral'], [6000, 'LED', 'kCool']];
  const sockets = [['H7', 'bulb'], ['H4', 'bulb'], ['H1', 'bulb'], ['H11', 'bulb'], ['W5W', 'bulb'], ['LED', 'tech']];
  return `
  <section class="hero" aria-labelledby="hero-h"><div class="wrap hero__grid">
    <div class="hero__copy">
      <span class="eyebrow">Bonbila Auto</span>
      <h1 id="hero-h">${t('heroTitle')}</h1>
      <p class="hero__lead">${t('heroLead')}</p>
      ${finderHome()}
    </div>
    <div class="hero__media">
      <picture aria-hidden="true"><source media="(min-width:1400px)" srcset="${img('hero-night-car.webp')}"><img src="${img('hero-night-car-800.webp')}" srcset="${img('hero-night-car-800.webp')} 800w, ${img('hero-night-car.webp')} 1600w" sizes="(min-width:1000px) 46vw, 100vw" alt="" width="1600" height="1067" fetchpriority="high"></picture>
      <div class="hero__float"><span class="badge">${icon('check', 'ico--sm')}${t('floatFit')}</span><span class="badge">${icon('shield', 'ico--sm')}${t('floatLed')}</span></div>
      <div class="hero__stats"><div class="stat"><b>1.400+</b><span>${t('statWipers')}</span></div><div class="stat"><b>${D.brands.length}</b><span>${t('statBrands')}</span></div><div class="stat"><b>14</b><span>${t('statReturn')}</span></div></div>
    </div>
  </div></section>

  <section class="section" aria-labelledby="cats-h"><div class="wrap">
    <div class="shead"><div><h2 id="cats-h">${t('catsTitle')}</h2><p>${t('catsLead')}</p></div></div>
    <div class="cats">${cats.map(([h, d, im, href]) => `<a class="cat" href="${href}">
      <span class="cat__img"><img src="${img('cat/' + im + '.webp')}" alt="" width="${CAT_IMG[im][0]}" height="${CAT_IMG[im][1]}" loading="lazy" style="--k:${CAT_IMG[im][2]}"></span>
      <span class="cat__body"><h3>${t(h)}</h3><small>${t(d)}</small></span></a>`).join('')}</div>
  </div></section>

  ${P.how}

  <section class="section is-night" aria-labelledby="light-h"><div class="wrap">
    <div class="shead"><div><h2 id="light-h">${t('lightTitle')}</h2><p>${t('lightLead')}</p></div><a class="btn btn--ghost" href="${link('categorie.html', { vehicle_type: 'bulbs' })}">${t('lightAll')}</a></div>
    <div class="kscale" role="img" aria-label="${t('kAria')}"><div class="kscale__bar"></div>
      <ul class="kscale__ticks" aria-hidden="true">${ticks.map(([k, n, d]) => `<li style="--x:${kPos(k)}"><b>${k}K</b><span>${n}</span><span>${t(d)}</span></li>`).join('')}</ul></div>
    <div class="sockets" role="group" aria-labelledby="sock-l"><span id="sock-l">${t('bySocket')}</span>${sockets.map(([v, k]) => `<a href="${link('categorie.html', { vehicle_type: 'bulbs', [k]: v })}">${v}</a>`).join('')}</div>
    <div class="rail">${bulbs.map(p => card(p, { car: garage })).join('')}</div>
  </div></section>

  ${P.wipers}

  ${P.brands}

  ${P.guides}

  ${P.request}`;
}

/* ---------- version 2 (bold) homepage: headlight hero, category tiles in the dark, light-colour slider ---------- */
const kTech = k => k < 3800 ? 'Halogen' : k < 5000 ? 'Xenon' : 'LED';
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
/* hero drawing: the windshield in front view as a technical drawing – both blades parked, the wiped area,
   Lungime 1 / Lungime 2 dimensions (the same two lengths the shop filters by) and a detail of the U-hook mount.
   Lines draw in once, then the blades make one wipe (SMIL, started from bindHeroDraw, skipped for reduced motion). */
function wiperDrawing() {
  const glass = 'M64 278L132 58Q137 46 150 45Q320 34 490 45Q503 46 508 58L576 278Q579 290 566 291Q320 304 74 291Q61 290 64 278Z';
  const frit = 'M77 274L141 65Q145 55 155 54Q320 44 485 54Q495 55 499 65L563 274Q565 282 556 282Q320 294 84 282Q75 282 77 274Z';
  // sector between two radii from angle a0 to a1 (degrees, counter-clockwise on screen) around (cx,cy)
  const sector = (cx, cy, r0, r1, a0, a1) => {
    const P = (r, a) => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(cy - r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
    return `M${P(r1, a0)}A${r1} ${r1} 0 0 0 ${P(r1, a1)}L${P(r0, a1)}A${r0} ${r0} 0 0 1 ${P(r0, a0)}Z`;
  };
  const arc = (cx, cy, r, a0, a1) => {
    const P = a => `${(cx + r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(cy - r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
    return `M${P(a0)}A${r} ${r} 0 0 0 ${P(a1)}`;
  };
  // one wiper in its own frame: pivot at 0,0, pointing right; blade from x0 over length len, arm to the blade middle
  const wiper = (x0, len, off, n) => `<g class="wd__wiper"><g data-wipe><animateTransform attributeName="transform" type="rotate" values="0;-${n === 1 ? 46 : 54};0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .25 1;.45 0 .25 1" dur="2.2s" begin="indefinite" fill="freeze"/>
      <path class="wd__arm" d="M0 0L${x0 + len / 2} ${-off + 4}"/>
      <rect class="wd__blade" x="${x0}" y="${-off - 3.5}" width="${len}" height="7" rx="3.5"/>
      <path class="wd__spine" d="M${x0 + 10} ${-off}H${x0 + len - 10}"/>
      <circle class="wd__pin" cx="${x0 + len / 2}" cy="${-off}" r="3.2"/>
    </g><circle class="wd__piv" r="7"/><circle class="wd__piv" r="2.2"/></g>`;
  // dimension line parallel to the blade, at local y, with extension lines and arrow heads
  const dim = (x0, len, off, y, label) => {
    const y0 = -off + (y < -off ? -6 : 6), y1 = y + (y < -off ? -5 : 5);
    return `<g class="wd__dim"><path d="M${x0} ${y0}V${y1}M${x0 + len} ${y0}V${y1}"/><path d="M${x0} ${y}H${x0 + len}" marker-start="url(#wd-ar)" marker-end="url(#wd-ar)"/>
      <text x="${x0 + len / 2}" y="${y + (y < -off ? -7 : 16)}" text-anchor="middle">${label}</text></g>`;
  };
  return `<svg class="wd" viewBox="0 24 640 312" focusable="false">
    <defs>
      <pattern id="wd-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="rgba(170,185,230,.07)" stroke-width="1"/></pattern>
      <radialGradient id="wd-fade" cx="50%" cy="50%" r="55%"><stop offset="40%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="wd-mask"><rect y="24" width="640" height="312" fill="url(#wd-fade)"/></mask>
      <clipPath id="wd-clip"><path d="${frit}"/></clipPath>
      <clipPath id="wd-lens"><circle cx="562" cy="118" r="52"/></clipPath>
      <marker id="wd-ar" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1.5L10 5L0 8.5Z" fill="#AEB6FF"/></marker>
    </defs>
    <rect y="24" width="640" height="312" fill="url(#wd-grid)" mask="url(#wd-mask)"/>
    <path class="wd__axis" d="M320 26V330"/>
    <g class="wd__wiped" clip-path="url(#wd-clip)">
      <path d="${sector(150, 306, 82, 317, 12, 104)}"/><path d="${sector(360, 308, 58, 207, 11, 96)}"/>
      <path class="wd__arc" d="${arc(150, 306, 317, 12, 104)}"/><path class="wd__arc" d="${arc(360, 308, 207, 11, 96)}"/>
    </g>
    <path class="wd__glass" d="${glass}" pathLength="1"/>
    <path class="wd__frit" d="${frit}"/>
    <path class="wd__hood" d="M14 312Q320 332 626 312" pathLength="1"/>
    <g transform="translate(150 306) rotate(-9)">${wiper(80, 236, 18, 1)}${dim(80, 236, 18, -44, t('fLen1'))}</g>
    <g transform="translate(360 308) rotate(-7)">${wiper(56, 150, 15, 2)}${dim(56, 150, 15, 6, t('fLen2'))}</g>
    <g class="wd__det">
      <circle class="wd__ring" cx="343" cy="257" r="13"/><path class="wd__lead" d="M354 250L520 152"/>
      <circle class="wd__lens" cx="562" cy="118" r="54"/>
      <g clip-path="url(#wd-lens)">
        <g transform="translate(562 124)">
          <rect class="wd__d-blade" x="-70" y="8" width="140" height="13" rx="4"/>
          <rect class="wd__d-adapt" x="-19" y="-4" width="38" height="13" rx="3"/>
          <path class="wd__d-arm" d="M-72 -20H6A11 11 0 0 1 6 2H-10"/>
          <circle class="wd__d-pin" cx="6" cy="-9" r="3.5"/>
        </g>
      </g>
      <text class="wd__t" x="562" y="194" text-anchor="middle">${t('v2DrawA')}</text>
      <text class="wd__t wd__t--sub" x="562" y="211" text-anchor="middle">${t('m_hook')}</text>
      <text class="wd__t wd__t--a" x="361" y="283">A</text>
    </g>
  </svg>`;
}
function bindHeroDraw() {
  const svg = qs('.wd'); if (!svg) return;
  // the WhatsApp label would sit on the finder's button: keep only the round button while the hero is on screen
  const hero = qs('.nhero');
  if (hero && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => document.body.classList.toggle('wa-quiet', e.intersectionRatio > .35), { threshold: [0, .35, .7, 1] }).observe(hero);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  svg.classList.add('is-drawing');
  setTimeout(() => qsa('[data-wipe] animateTransform', svg).forEach((a, i) => setTimeout(() => { try { a.beginElement(); } catch (e) {} }, i * 160)), 1100);
}

function pageHomeV2() {
  const P = homeParts();
  const bulbsAll = PRODUCTS.filter(p => p.type === 'bulbs'), wipersAll = PRODUCTS.filter(p => p.type === 'wipers');
  const cats = [
    ['wip', 'catWipers', 'catWipersD', 'stergatoare-auto-v1', link('categorie.html', { vehicle_type: 'wipers' }), wipersAll.length, []],
    ['led', 'catLed', 'catLedD', 'bec-led-h7-v1', link('categorie.html', { vehicle_type: 'bulbs', tech: 'LED' }), bulbsAll.filter(p => p.attrs.tech === 'LED').length, ['6000K', '16W', 'H7']],
    ['hal', 'catHalogen', 'catHalogenD', 'bec-halogen-h7-v1', link('categorie.html', { vehicle_type: 'bulbs', tech: 'Halogen' }), bulbsAll.filter(p => p.attrs.tech === 'Halogen').length, ['3200K', '55W']],
  ];
  const popular = [47, 56, 48, 59].map(byId).filter(Boolean);
  const k0 = 6000;
  const ticks = [[3200, 'Halogen'], [4300, 'Xenon'], [6000, 'LED']];
  const brandWall = D.popular.slice(0, 16);

  return `
  <section class="nhero" data-room="night" aria-labelledby="hero-h">
    <div class="wrap nhero__top is-night">
      <div class="nhero__in">
        <h1 class="nhero__h" id="hero-h">${t('v2Title')}</h1>
        <p class="nhero__lead">${t('v2LeadS')}</p>
      </div>
      <figure class="nhero__draw" aria-hidden="true">${wiperDrawing()}</figure>
    </div>
    <div class="wrap"><div class="ndash">${finderHome({ big: true })}</div></div>
  </section>

  ${sunBanner()}

  <section class="nsec nsec--req" data-room="day" id="request" aria-labelledby="req-h"><div class="wrap"><div class="nreq">
    <span class="nreq__obj" aria-hidden="true"><img src="${img('cat/disc-frana-etrier-v1.webp')}" alt="" width="720" height="720" loading="lazy"></span>
    <div class="nreq__copy"><p class="npill">${icon('search', 'ico--sm')}${t('catParts')}</p><h2 id="req-h">${t('reqTitle')}</h2><p>${t('reqLead')}</p>
      <ol class="nreq__steps">${[1, 2, 3].map(i => `<li><span aria-hidden="true">0${i}</span>${t('v2Rq' + i)}</li>`).join('')}</ol></div>
    <form class="nreq__form" data-reqform novalidate>
      <div class="field"><label for="rq-vin">${t('reqVin')}</label><input class="input" id="rq-vin" maxlength="17" autocapitalize="characters" spellcheck="false" placeholder="WF0AXXWPMAFJ48210" aria-describedby="rq-vin-h" style="text-transform:uppercase"><span class="fhelp" id="rq-vin-h">${t('reqVinHelp')}</span></div>
      <div class="row2"><div class="field"><label for="rq-part">${t('reqPart')}</label><input class="input" id="rq-part" placeholder="${t('reqPartPh')}"></div>
      <div class="field"><label for="rq-tel">${t('reqPhone')}</label><input class="input" id="rq-tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="07xx xxx xxx"></div></div>
      <button class="btn btn--primary btn--lg" type="submit">${t('reqSend')}</button>
    </form>
  </div></div></section>

  <section class="nsec" data-room="day" aria-labelledby="cats-h"><div class="wrap">
    <div class="nhead"><h2 id="cats-h">${t('v2BentoTitle')}</h2><p>${t('catsLead')}</p></div>
    <div class="bento">${cats.map(([k, h, d, im, href, n, chips]) => `<a class="bcard bcard--${k}" href="${href}">
      <span class="bcard__t"><h3>${t(h)}</h3><small>${t(d)}</small></span>
      ${chips.length ? `<span class="bcard__chips">${chips.map(c => `<span>${c}</span>`).join('')}</span>` : ''}
      <span class="bcard__img" aria-hidden="true"><img src="${img('cat/' + im + '.webp')}" alt="" width="${CAT_IMG[im][0]}" height="${CAT_IMG[im][1]}" loading="lazy"></span>
      <span class="bcard__foot"><span class="bcard__btn">${t('seeProducts')}${icon('right', 'ico--sm')}</span><small>${nprod(n)}</small></span></a>`).join('')}</div>
  </div></section>

  <section class="nsec nsec--pop" data-room="day" aria-labelledby="pop-h"><div class="wrap">
    <div class="nhead nhead--row"><div><h2 id="pop-h">${t('popTitle')}</h2></div><a class="btn btn--glass" href="magazin.html">${t('popAll')}${icon('right', 'ico--sm')}</a></div>
    <div class="rail">${popular.map(p => card(p, { car: garage })).join('')}</div>
  </div></section>

  <section class="nsec nsec--dark beam is-night" data-room="night" aria-labelledby="light-h" data-beam style="--kc:${kColor(k0)}"><div class="wrap">
    <div class="nhead"><h2 id="light-h">${t('v2LightTitle')}</h2><p>${t('v2LightLead')}</p></div>
    <div class="kwin">
      <div class="kwin__bar"><span class="kwin__t">${icon('bulb', 'ico--sm')}${t('v2KTitle')}</span>
        <div class="seg" role="group" aria-label="${t('v2KLabel')}">${ticks.map(([k, n]) => `<button type="button" data-kset="${k}" aria-pressed="${k === k0}">${n}</button>`).join('')}</div></div>
      <div class="kwin__body">
        <div class="beam__stage" aria-hidden="true">
          <span class="beam__cone"></span><span class="beam__spot"></span><span class="beam__lamp"></span>
          <span class="beam__floor"></span>
          <span class="beam__k"><span data-kval>${k0}</span>K</span>
        </div>
        <div class="kwin__side">
          <div class="beam__read"><b><span data-kval>${k0}</span><small>K</small></b><span data-kname>${cap(kName(k0))}. ${t('v2KTyp', { x: kTech(k0) })}</span></div>
          <div class="kslide">
            <label class="sr-only" for="kslider">${t('v2KLabel')}</label>
            <input type="range" id="kslider" min="2700" max="6700" step="100" value="${k0}" aria-valuetext="${k0} K, ${kName(k0)}" data-kslider>
            <ul class="kslide__ticks" aria-hidden="true">${ticks.map(([k, n]) => `<li style="--x:${kPos(k)}"><b>${k}K</b><span>${n}</span></li>`).join('')}</ul>
          </div>
          <a class="btn btn--primary btn--block" href="${link('categorie.html', { vehicle_type: 'bulbs', tech: 'LED' })}" data-kcta>${t('v2KShow', { x: 'LED' })}</a>
        </div>
      </div>
    </div>
  </div></section>

  <section class="nsec" data-room="day" aria-labelledby="how-h"><div class="wrap nhow">
    <div class="nhow__list"><h2 id="how-h">${t('howTitle')}</h2>
      <ol>${[1, 2, 3].map(i => `<li><span class="nhow__n" aria-hidden="true">0${i}</span><div><h3>${t('how' + i)}</h3><p>${t('how' + i + 'd')}</p></div></li>`).join('')}</ol></div>
  </div></section>

  <section class="nsec" data-room="day" aria-labelledby="brands-h"><div class="wrap">
    <div class="nhead nhead--row"><div><h2 id="brands-h">${t('brandsTitle')}</h2><p>${t('brandsLead')}</p></div>
      <a class="btn btn--glass" href="${link('masini.html', { vehicle_type: 'wipers' })}">${t('brandsAll', { n: D.brands.length })}</a></div>
    <div class="brandwall">${brandWall.map(m => `<a href="${link('masini.html', { vehicle_make: m, vehicle_type: 'wipers' })}" aria-label="${esc(m)}">${logo(m)}<span aria-hidden="true">${esc(m === 'Mercedes-Benz' ? 'Mercedes' : m)}</span></a>`).join('')}</div>
  </div></section>

  ${P.guides}
  <p class="nmark" aria-hidden="true">Bonbila</p>`;
}

/* Bonbila's own windshield sunshade (from their product photos and sketches): a silver cover laid on the
   outside of the windshield, straps closed inside the front doors, wipers lowered on top. Plays once in view;
   the three steps below the drawing replay it. */
const sunScene = () => `<svg class="nsun__svg" viewBox="0 0 600 420" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ss-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262E4A"/><stop offset=".6" stop-color="#12162C"/><stop offset="1" stop-color="#070912"/></linearGradient>
    <linearGradient id="ss-hood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A203A"/><stop offset="1" stop-color="#2B3456"/></linearGradient>
    <linearGradient id="ss-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3560"/><stop offset="1" stop-color="#0E1226"/></linearGradient>
    <radialGradient id="ss-hot" cx=".75" cy=".2" r=".9"><stop offset="0" stop-color="#FFE08A"/><stop offset=".45" stop-color="#FF9A1F"/><stop offset="1" stop-color="#E2541B"/></radialGradient>
    <linearGradient id="ss-silver" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#C7CDD8"/><stop offset=".22" stop-color="#F4F6FA"/><stop offset=".48" stop-color="#D3D8E1"/><stop offset=".7" stop-color="#F7F8FB"/><stop offset="1" stop-color="#BCC3CF"/></linearGradient>
    <linearGradient id="ss-led" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7C88FF"/><stop offset="1" stop-color="#C9D9FF"/></linearGradient>
    <linearGradient id="ss-hal" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFC20E"/><stop offset="1" stop-color="#FFE9A8"/></linearGradient>
    <filter id="ss-blur" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="ss-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
    <clipPath id="ss-ws"><path d="M204 74Q208 66 218 66H382Q392 66 396 74L452 190Q455 198 446 198H154Q145 198 148 190Z"/></clipPath>
    <clipPath id="ss-dc"><circle cx="70" cy="74" r="66"/></clipPath>
  </defs>
  <ellipse cx="300" cy="404" rx="262" ry="14" fill="#7A4A00" opacity=".22"/>
  <g class="ss-sun"><circle cx="540" cy="54" r="46" fill="#FFFBEA" opacity=".55" filter="url(#ss-soft)"/><circle cx="540" cy="54" r="22" fill="#FFFBEA"/></g>
  <path class="ss-in" d="M516 70 402 108M522 86 432 146M508 60 362 84" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9"/>
  <path d="M196 70Q202 50 222 48H378Q398 50 404 70Z" fill="url(#ss-body)"/>
  <path d="M194 66H406L474 202H126Z" fill="url(#ss-body)"/>
  <path d="M204 74Q208 66 218 66H382Q392 66 396 74L452 190Q455 198 446 198H154Q145 198 148 190Z" fill="url(#ss-glass)"/>
  <g clip-path="url(#ss-ws)">
    <path d="M140 182Q300 164 460 182V200H140Z" fill="#05070F" opacity=".85"/>
    <path d="M150 198 262 66H300L190 198Z" fill="#fff" opacity=".1"/>
    <path class="ss-heat" d="M140 60H460V200H140Z" fill="url(#ss-hot)" opacity=".8"/>
  </g>
  <path d="M128 176 92 168Q76 166 74 180L76 192Q78 200 90 198L130 190Z" fill="url(#ss-body)"/>
  <path d="M472 176 508 168Q524 166 526 180L524 192Q522 200 510 198L470 190Z" fill="url(#ss-body)"/>
  <path d="M126 202H474Q492 202 500 220L536 300Q540 310 528 312H72Q60 310 64 300L100 220Q108 202 126 202Z" fill="url(#ss-hood)"/>
  <path d="M226 206Q246 262 250 310M374 206Q354 262 350 310" stroke="#fff" stroke-opacity=".08" stroke-width="2" fill="none"/>
  <path d="M150 304Q214 236 330 214Q238 250 196 304Z" fill="#fff" opacity=".07"/>
  <path d="M64 304H536Q552 306 554 322L550 352Q548 368 530 370H70Q52 368 50 352L46 322Q48 306 64 304Z" fill="url(#ss-body)"/>
  <path d="M68 308 196 320Q203 322 199 328L193 333Q190 336 181 335L78 327Q64 325 68 308Z" fill="#7C88FF" filter="url(#ss-blur)" opacity=".9"/>
  <path d="M532 308 404 320Q397 322 401 328L407 333Q410 336 419 335L522 327Q536 325 532 308Z" fill="#FFC20E" filter="url(#ss-blur)" opacity=".9"/>
  <path d="M68 308 196 320Q203 322 199 328L193 333Q190 336 181 335L78 327Q64 325 68 308Z" fill="url(#ss-led)"/>
  <path d="M532 308 404 320Q397 322 401 328L407 333Q410 336 419 335L522 327Q536 325 532 308Z" fill="url(#ss-hal)"/>
  <path d="M216 324H384Q393 324 390 334L382 358Q379 366 369 366H231Q221 366 218 358L210 334Q207 324 216 324Z" fill="#04050B"/>
  <path d="M230 336H370M232 345H368M236 354H364" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>
  <circle cx="300" cy="345" r="7" fill="#FFC20E"/>
  <rect x="60" y="364" width="64" height="32" rx="8" fill="#05070F"/><rect x="476" y="364" width="64" height="32" rx="8" fill="#05070F"/>
  <g class="ss-cover">
    <path d="M188 62Q194 50 210 50H390Q406 50 412 62L470 196Q474 208 460 208H140Q126 208 130 196Z" fill="url(#ss-silver)" stroke="#8E97A8" stroke-width="1.5"/>
    <path d="M197 65Q202 57 214 57H386Q398 57 403 65L458 192Q461 201 451 201H149Q139 201 142 192Z" fill="none" stroke="#fff" stroke-opacity=".75" stroke-dasharray="3 4"/>
    <path d="M244 60Q272 124 248 206M338 54Q358 132 326 206M402 86Q420 146 448 198M196 96Q206 150 170 202" fill="none" stroke="#98A1B2" stroke-opacity=".4" stroke-width="2"/>
    <path d="M262 58Q292 124 270 206M354 56Q376 128 348 206" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/>
  </g>
  <g class="ss-straps" fill="none" stroke-linecap="round">
    <path pathLength="1" d="M164 118C140 122 122 134 112 154" stroke="#B9C0CC" stroke-width="8"/>
    <path pathLength="1" d="M436 118C460 122 478 134 488 154" stroke="#B9C0CC" stroke-width="8"/>
    <path d="M104 148 120 164M496 148 480 164" stroke="#05070F" stroke-width="3"/>
  </g>
  <circle class="ss-pin" cx="112" cy="154" r="10" fill="none" stroke="#0B0E1A" stroke-width="2"/>
  <circle class="ss-pin" cx="488" cy="154" r="10" fill="none" stroke="#0B0E1A" stroke-width="2"/>
  <g class="ss-w ss-w--l"><path d="M182 197 300 189" stroke="#05070F" stroke-width="5" stroke-linecap="round"/><path d="M200 199 298 193" stroke="#2B3046" stroke-width="2.5" stroke-linecap="round"/><circle cx="182" cy="197" r="6" fill="#05070F"/></g>
  <g class="ss-w ss-w--r"><path d="M312 197 430 189" stroke="#05070F" stroke-width="5" stroke-linecap="round"/><path d="M330 199 428 193" stroke="#2B3046" stroke-width="2.5" stroke-linecap="round"/><circle cx="312" cy="197" r="6" fill="#05070F"/></g>
  <g class="ss-out" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"><path d="M409 101l9-9M412 109h12M404 98v-12"/><path d="M439 139l9-9M442 147h12M434 136v-12"/><path d="M369 77l9-9M372 85h12M364 74v-12"/></g>
  <g class="ss-detail">
    <path d="M108 148 96 134" stroke="#0B0E1A" stroke-width="1.5" stroke-dasharray="3 3"/>
    <circle cx="70" cy="74" r="70" fill="#fff"/>
    <image href="${img('parasolar/chingi-detaliu.webp')}" x="4" y="8" width="132" height="132" clip-path="url(#ss-dc)" preserveAspectRatio="xMidYMid slice"/>
    <circle cx="70" cy="74" r="70" fill="none" stroke="#0B0E1A" stroke-width="2.5"/>
  </g>
</svg>`;

function bindBeam() {
  const sec = qs('[data-beam]'); if (!sec) return;
  const r = qs('[data-kslider]', sec), cta = qs('[data-kcta]', sec), nm = qs('[data-kname]', sec);
  const set = () => {
    const k = +r.value, tech = kTech(k);
    sec.style.setProperty('--kc', kColor(k));
    sec.style.setProperty('--kx', ((k - 2700) / 4000).toFixed(3));
    qsa('[data-kval]', sec).forEach(el => { el.textContent = k; });
    nm.textContent = `${cap(kName(k))}. ${t('v2KTyp', { x: tech })}`;
    r.setAttribute('aria-valuetext', `${k} K, ${kName(k)}`);
    cta.textContent = tech === 'Xenon' ? t('v2KAll') : t('v2KShow', { x: tech });
    cta.href = link('categorie.html', tech === 'Xenon' ? { vehicle_type: 'bulbs' } : { vehicle_type: 'bulbs', tech });
    qsa('[data-kset]', sec).forEach(b => b.setAttribute('aria-pressed', String(b.textContent === tech)));
  };
  r.addEventListener('input', set); set();
  qsa('[data-kset]', sec).forEach(b => b.addEventListener('click', () => { r.value = b.dataset.kset; set(); }));
}
/* sunshade banner: home (CTA opens parasolar.html) and the top of parasolar.html (CTA jumps to "notify me") */
const sunBanner = (page = false) => `
  <section class="nsec nsec--sun" data-room="day" id="parasolar" aria-labelledby="sun-h"><div class="wrap"><div class="nsun" data-sun>
    <div class="nsun__copy">
      <p class="nsun__tags"><span class="nsun__new">${t(page ? 'sunSoon' : 'v2SunNew')}</span><span class="nsun__by">${t('v2SunBy')}</span></p>
      <${page ? 'h1' : 'h2'} id="sun-h">${t('v2SunTitle')}</${page ? 'h1' : 'h2'}>
      <p class="nsun__lead">${t('v2SunLead')}</p>
      <ul class="nsun__f">${[['sun', 'v2SunF1'], ['car', 'v2SunF2'], ['lock', 'v2SunF3']].map(([ic, k]) => `<li><span>${icon(ic, 'ico--sm')}</span>${t(k)}</li>`).join('')}</ul>
      ${page ? `<a class="btn btn--ink btn--lg" href="#notify">${icon('mail', 'ico--sm')}${t('sunNotifyCta')}</a>` : `<a class="btn btn--ink btn--lg" href="parasolar.html">${t('v2SunCta')}${icon('right', 'ico--sm')}</a>`}
    </div>
    <figure class="nsun__art" aria-label="${t('v2SunName')}">
      ${sunScene()}
      <figcaption class="nsun__how"><span class="sr-only">${t('v2SunHow')}</span>
        <ol class="nsun__steps">${[1, 2, 3].map(i => `<li><button type="button" data-sun-step="${i}"><span class="nsun__sn" aria-hidden="true"><b>${i}</b>${icon('check', 'ico--sm')}</span>${t('v2SunS' + i)}</button></li>`).join('')}</ol>
        <button type="button" class="nsun__replay" data-sun-replay aria-label="${t('v2SunReplay')}" title="${t('v2SunReplay')}">${icon('ret', 'ico--sm')}</button>
      </figcaption>
    </figure>
  </div></div></section>`;
/* sunshade banner: the fitting plays once when the banner comes into view (data-s 0 → 4);
   the steps under the drawing jump to a step, the round button plays it again. */
function bindSun() {
  const b = qs('[data-sun]'); if (!b) return;
  const steps = qsa('[data-sun-step]', b);
  let timers = [];
  const set = n => {
    b.dataset.s = n;
    steps.forEach(x => { const i = +x.dataset.sunStep; x.toggleAttribute('data-done', i < n || n === 4); if (i === n && n < 4) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
  };
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const plan = list => { stop(); let at = 0; list.forEach(([n, wait]) => { at += wait; timers.push(setTimeout(() => set(n), at)); }); };
  const play = () => plan([[1, 250], [2, 1750], [3, 1600], [4, 900]]);
  steps.forEach(x => x.addEventListener('click', () => { const n = +x.dataset.sunStep; stop(); set(n); if (n === 3) plan([[4, 900]]); }));
  qs('[data-sun-replay]', b).addEventListener('click', () => { stop(); set(0); play(); });
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { set(4); return; }
  set(0);
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { play(); io.disconnect(); } }), { threshold: .55 });
  io.observe(qs('.nsun__svg', b));
}
/* Room switch, as on the GRIFFNER Concepts pages (chrome.js colorAt): the page takes the colour of the section under the middle
   of the screen. When a night/day boundary crosses the middle the whole screen switches; html eases to the new colour over
   .8 s (CSS), so the switch is smooth whatever the scroll speed, and 12 px of hysteresis stops it flickering on a boundary.
   Light home only; the subpages stay night. */
function bindRooms() {
  const els = qsa('[data-room]');
  if (H.dataset.theme !== 'light' || els.length < 2) return;
  const C = { night: '#04050A', day: '#F3F4F8' }, HY = 12;
  let shown = '', raf = 0;
  const paint = () => {
    raf = 0;
    const mid = innerHeight / 2, maxS = H.scrollHeight - innerHeight;
    let cur = els[0].dataset.room;
    for (let i = 1; i < els.length; i++) {
      const r = els[i].dataset.room; if (r === cur) continue;
      const top = els[i].getBoundingClientRect().top;
      /* the switch line is the middle of the screen, lower for a section the page cannot scroll up that far (the footer on a tall screen) */
      const y = Math.max(mid, top + scrollY - maxS + 40);
      if (y >= top + (shown === r ? -HY : HY)) { cur = r; continue; }
      break;
    }
    if (cur !== shown) { shown = cur; H.style.backgroundColor = C[cur]; H.dataset.roomNow = cur; }
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
  paint();
  requestAnimationFrame(() => { H.dataset.rooms = ''; });
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('load', ask);
}

function bindHome() {
  bindFinder(qs('[data-finder]'));
  bindBeam();
  bindSun();
  bindHeroDraw();
  bindRooms();
  const rf = qs('[data-reqform]'); rf && rf.addEventListener('submit', e => { e.preventDefault(); toast(t('reqSent')); rf.reset(); });
}

/* ---------- category ---------- */
const FILTERS = {
  wipers: [['maker', 'fMaker', p => p.brand], ['len1', 'fLen1', p => p.attrs.len1, 'chips'], ['len2', 'fLen2', p => p.attrs.len2, 'chips'], ['mount', 'fMount', p => p.attrs.mount, 'hidden']],
  bulbs: [['bulb', 'fBulb', p => p.attrs.bulb, 'chips'], ['tech', 'fTech', p => p.attrs.tech], ['maker', 'fMaker', p => p.brand], ['light', 'fLight', p => p.attrs.light, 'light']],
};
let CS = null; // category state
function catState() {
  const type = PAGE === 'shop' ? 'all' : params.get('vehicle_type') || (params.get('q') ? 'all' : 'wipers');
  const make = params.get('vehicle_make'), model = params.get('vehicle_model'), slug = params.get('vehicle_generation');
  let car = null;
  if (make && model) {
    const g = slug ? findGen(make, model, slug) : null;
    const [ya, yb] = modelYears(make, model);
    car = { make, model, gen: g ? g.name : null, slug: g ? g.slug : null, from: g ? g.from : ya, to: g ? g.to : (yb >= YEAR_NOW ? null : yb), type: type === 'all' ? 'wipers' : type };
    saveGarage(car);
  }
  const sel = {};
  ['tech', 'maker', 'bulb', 'len1'].forEach(k => { if (params.get(k)) sel[k] = new Set([params.get(k)]); });
  return { type, car, make: make && !model ? make : null, q: params.get('q') || '', sel, stock: false, pmin: '', pmax: '', sort: 'rec', page: 1, view: store.get('bb_view', matchMedia('(max-width:639px)').matches ? 'list' : 'grid') };
}
function baseList() {
  let list = PRODUCTS.filter(p => CS.type === 'all' || p.type === CS.type);
  if (CS.q) { const q = norm(CS.q); list = list.filter(p => norm(pname(p) + ' ' + p.sku + ' ' + p.brand + ' ' + p.fits.map(f => f.make + ' ' + f.model + ' ' + f.gen).join(' ')).includes(q)); }
  if (CS.car && CS.type === 'wipers') list = list.filter(p => fitsCar(p, CS.car));
  return list;
}
function filtered(list) {
  const defs = FILTERS[CS.type] || [];
  let out = list.filter(p => (!CS.stock || p.stock === 'instock') && defs.every(([k, , get]) => !CS.sel[k] || !CS.sel[k].size || CS.sel[k].has(get(p))));
  if (CS.pmin !== '') out = out.filter(p => conv(p.price) >= +CS.pmin);
  if (CS.pmax !== '') out = out.filter(p => conv(p.price) <= +CS.pmax);
  const s = CS.sort;
  if (s === 'asc') out.sort((a, b) => a.price - b.price); else if (s === 'desc') out.sort((a, b) => b.price - a.price); else if (s === 'name') out.sort((a, b) => pname(a).localeCompare(pname(b)));
  return out;
}
const valLabel = (k, v) => k === 'mount' ? mountName(v) : k === 'light' ? t('l_' + v) : k === 'qty' ? String(v).replace('buc.', t('piece')) : v;
function filtersHTML(idp) {
  const base = baseList(), defs = FILTERS[CS.type] || [];
  const groups = defs.map(([k, label, get, kind], gi) => {
    const counts = new Map(); base.forEach(p => { const v = get(p); if (v) counts.set(v, (counts.get(v) || 0) + 1); });
    let vals = [...counts.keys()];
    if (k === 'mount') vals = [...MOUNTS];
    if (k !== 'mount') vals.sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0) || String(a).localeCompare(String(b)));
    if (!vals.length || kind === 'hidden') return '';
    const on = CS.sel[k] || new Set();
    let body;
    if (kind === 'chips') body = `<div class="fchips">${vals.map(v => `<button type="button" class="chip chip--plain" data-f="${k}" data-v="${esc(v)}" aria-pressed="${on.has(v)}">${esc(valLabel(k, v))}</button>`).join('')}</div>`;
    else if (kind === 'mounts') body = `<div class="mounts">${vals.map(v => `<label class="mount"><input type="checkbox" data-f="${k}" value="${v}" ${on.has(v) ? 'checked' : ''} ${counts.get(v) ? '' : 'disabled'}><span class="mount__pic">${mountImg(v)}</span>${mountName(v)}</label>`).join('')}</div>`;
    else body = vals.map(v => `<label class="check"><input type="checkbox" data-f="${k}" value="${esc(v)}" ${on.has(v) ? 'checked' : ''}>${esc(valLabel(k, v))}<span class="count">${counts.get(v)}</span></label>`).join('');
    return `<details class="fgroup" ${gi < 3 || on.size ? 'open' : ''}><summary>${t(label)}${on.size ? `<span class="sel">${on.size}</span>` : ''}${icon('down')}</summary><div class="fgroup__body">${body}</div></details>`;
  }).join('');
  const extra = CS.type !== 'wipers'; // the wipers category on redesign.bonbila.ro filters by maker and the two lengths only
  return `<div class="filters__head"><h2>${t('filters')}</h2></div>
    ${extra ? `<div class="fgroup"><div class="fgroup__body" style="padding-top:8px"><label class="switch">${t('onlyStock')}<input type="checkbox" role="switch" data-stock ${CS.stock ? 'checked' : ''}></label></div></div>` : ''}
    ${groups}
    ${extra ? `<details class="fgroup" ${CS.pmin || CS.pmax ? 'open' : ''}><summary>${t('fPrice')}${icon('down')}</summary><div class="fgroup__body"><div class="range">
      <div class="field"><label for="${idp}pmin" class="sr-only">${t('min')}</label><input class="input" id="${idp}pmin" inputmode="numeric" placeholder="${t('min')}" value="${esc(CS.pmin)}" data-pmin></div>
      <div class="field"><label for="${idp}pmax" class="sr-only">${t('max')}</label><input class="input" id="${idp}pmax" inputmode="numeric" placeholder="${t('max')}" value="${esc(CS.pmax)}" data-pmax></div></div></div></details>` : ''}
    <button class="btn btn--ghost btn--block mt16" type="button" data-reset>${t('resetFilters')}</button>`;
}
function vbarHTML() {
  if (CS.car) {
    const g = CS.car.gen ? findGen(CS.car.make, CS.car.model, CS.car.gen) : null;
    return `<div class="vbar vbar--set"><div class="vbar__car">${g ? `<img class="car" src="${img('gens/' + g.img)}" alt="" width="120" height="80">` : ''}${logo(CS.car.make)}<div><small>${t('compatFor')}</small><b>${esc(carLabel(CS.car))}</b><small>${esc(carYears(CS.car))}</small></div></div>
      <div class="vbar__actions"><a class="btn btn--ghost btn--sm" href="${link('masini.html', { vehicle_make: CS.car.make, vehicle_model: CS.car.model, vehicle_type: CS.type })}">${icon('car', 'ico--sm')}${t('changeGen')}</a>
      <a class="btn btn--soft btn--sm" href="${link('categorie.html', { vehicle_type: CS.type })}" data-cleargarage-nav>${icon('close', 'ico--sm')}<span class="vb-t">${t('removeFilter')}</span></a></div></div>`;
  }
  return `<div class="vbar" data-finder data-type="${CS.type === 'all' ? 'wipers' : CS.type}"><p class="muted" style="font-size:14px">${t('vbarHint')}</p>
    <div class="vbar__fields">
      <div class="field"><span class="flabel" id="cf2-lbl">${t('brandPh')}</span>${brandCombo('cf2', '')}</div>
      <div class="field"><label class="flabel" for="cf2-model">${t('modelPh')}</label><div class="selwrap" data-modelwrap><select class="select" id="cf2-model" name="vehicle_model" disabled>${modelOptions('', CS.type)}</select></div></div>
      <div class="field"><label class="flabel" for="cf2-year">${t('yearPh')}</label><select class="select" id="cf2-year" name="vehicle_year" disabled><option value="">${t('yearPh')}</option></select></div>
      <button class="btn btn--primary btn--lg" type="button" data-go style="margin:0">${t('seeCompat')}</button>
    </div><p class="ferr finder__err" role="alert" hidden>${t('needBrandModel')}</p></div>`;
}
/* "Alege tipul de prindere": the mount types as a picture grid above the wipers list */
function mountGrid() {
  const base = baseList(), on = CS.sel.mount || new Set();
  const counts = {}; base.forEach(p => { counts[p.attrs.mount] = (counts[p.attrs.mount] || 0) + 1; });
  return `<section class="mountgrid" aria-labelledby="mg-h"><div class="mountgrid__head"><h2 id="mg-h">${t('mountPick')}</h2><p>${t('mountHint')}</p></div>
    <div class="mountgrid__g">${MOUNTS.map(v => `<button type="button" class="mtile" data-mount="${v}" aria-pressed="${on.has(v)}" aria-label="${mountName(v)}, ${nprod(counts[v] || 0)}" ${counts[v] ? '' : 'disabled'}><span class="mtile__pic">${mountImg(v, false)}</span>${mountZoom(v, counts[v] || 0)}</button>`).join('')}</div></section>`;
}
function pageCategory() {
  CS = catState();
  const shop = CS.type === 'all';
  const title = CS.q ? t('searchTitle', { q: CS.q }) : shop ? t('shopTitle') : CS.type === 'bulbs' ? t('bulbsTitle') : t('wipersTitle');
  const lead = CS.q || shop ? '' : CS.type === 'bulbs' ? t('bulbsLead') : t('wipersLead');
  const quick = CS.type === 'wipers' ? [['', t('qAll')], ['Bosch', 'Bosch'], ['Valeo', 'Valeo'], ['SWF', 'SWF']] : CS.type === 'bulbs' ? [['H1'], ['H4'], ['H7'], ['H11'], ['W5W'], ['LED']] : [];
  if (CS.q) CS.sort = 'rel';
  // search: matching cars as chips
  let carChips = '';
  if (CS.q) {
    const q = norm(CS.q), hits = [];
    Object.entries(D.models).forEach(([mk, ms]) => ms.forEach(m => { const full = norm(mk + ' ' + m[0]); if (norm(m[0]) === q || full.includes(q) || norm(mk) === q) hits.push([mk, m[0]]); }));
    carChips = hits.slice(0, 10).map(([mk, md]) => `<a class="chip" href="${link('masini.html', { vehicle_make: mk, vehicle_model: md, vehicle_type: 'wipers' })}">${logo(mk)}${esc(mk + ' ' + md)}</a>`).join('');
  }
  return `<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('homeCrumb')}</a>${icon('right')}${CS.q ? `<a href="magazin.html">${t('shopTitle')}</a>${icon('right')}` : ''}<span aria-current="page">${esc(title)}</span></nav>
    <div class="phead"><h1>${esc(title)}</h1>${lead ? `<p>${lead}</p>` : ''}</div>
    ${CS.q || shop ? '' : vbarHTML()}
    ${CS.type === 'wipers' && !CS.q ? `<div data-mountgrid>${mountGrid()}</div>` : ''}
    ${carChips ? `<div class="quick" aria-label="${t('sCars')}">${carChips}</div>` : ''}
    ${quick.length ? `<div class="quick" role="group" aria-label="${t('filters')}">${quick.map(([v, l]) => {
      const k = CS.type === 'wipers' ? 'maker' : (v === 'LED' ? 'tech' : 'bulb');
      const on = v ? !!(CS.sel[k] && CS.sel[k].has(v)) : !(CS.sel.maker && CS.sel.maker.size);
      return `<button type="button" class="chip chip--plain" data-quick="${k}" data-v="${esc(v)}" aria-pressed="${on}">${esc(l || v)}</button>`; }).join('')}</div>` : ''}
    <div class="shop${FILTERS[CS.type] ? '' : ' shop--full'}">
      ${FILTERS[CS.type] ? `<aside class="filters" aria-label="${t('filters')}" data-filters="d">${filtersHTML('d')}</aside>` : '<div></div>'}
      <div>
        <div class="toolbar">
          <p class="toolbar__count" aria-live="polite" data-count></p>
          <label class="sr-only" for="sort">${t('sort')}</label>
          <select class="select" id="sort" data-sort>${CS.q ? `<option value="rel">${t('sortRel')}</option>` : ''}<option value="rec">${t('sortRec')}</option><option value="asc">${t('sortAsc')}</option><option value="desc">${t('sortDesc')}</option><option value="name">${t('sortName')}</option></select>
          <div class="viewtog" role="group" aria-label="View"><button type="button" data-view="grid" aria-label="${t('viewGrid')}" aria-pressed="${CS.view === 'grid'}">${icon('grid', 'ico--sm')}</button><button type="button" data-view="list" aria-label="${t('viewList')}" aria-pressed="${CS.view === 'list'}">${icon('list', 'ico--sm')}</button></div>
          <div class="actives" data-actives></div>
        </div>
        <div data-results></div>
      </div>
    </div>
  </div>
  <div class="mbar mbar--m" data-mbar>
    ${FILTERS[CS.type] ? `<button class="btn btn--dark" type="button" data-openfilters>${icon('filter', 'ico--sm')}${t('filters')} <span data-fcount></span></button>` : ''}
    <button class="btn btn--ghost" type="button" data-opensort>${icon('sort', 'ico--sm')}${t('sort')}</button>
  </div>
  <div class="sheet" id="fsheet" role="dialog" aria-modal="true" aria-labelledby="fsheet-h" hidden><div class="sheet__panel"><div class="sheet__grab" aria-hidden="true"></div>
    <div class="sheet__head"><h2 id="fsheet-h">${t('filters')}</h2><button class="iconbtn" type="button" data-closesheet aria-label="${t('close')}">${icon('close', 'ico--lg')}</button></div>
    <div class="sheet__body"><div class="filters" data-filters="m"></div></div>
    <div class="sheet__foot"><button class="btn btn--ghost" type="button" data-reset>${t('resetFilters')}</button><button class="btn btn--primary" type="button" data-closesheet data-showbtn></button></div></div></div>
  <div class="sheet" id="ssheet" role="dialog" aria-modal="true" aria-labelledby="ssheet-h" hidden><div class="sheet__panel"><div class="sheet__grab" aria-hidden="true"></div>
    <div class="sheet__head"><h2 id="ssheet-h">${t('sort')}</h2><button class="iconbtn" type="button" data-closesheet aria-label="${t('close')}">${icon('close', 'ico--lg')}</button></div>
    <div class="sheet__body"><div class="sortlist" role="radiogroup" aria-labelledby="ssheet-h">${[...(CS.q ? [['rel', 'sortRel']] : []), ['rec', 'sortRec'], ['asc', 'sortAsc'], ['desc', 'sortDesc'], ['name', 'sortName']].map(([v, k]) => `<label class="check"><input type="radio" name="msort" value="${v}" ${CS.sort === v ? 'checked' : ''}>${t(k)}</label>`).join('')}</div>
      <p class="muted mt8" style="font-size:14px">${t('viewGrid')} / ${t('viewList')}</p><div class="viewtog mt8" role="group"><button type="button" data-view="grid" aria-label="${t('viewGrid')}" aria-pressed="${CS.view === 'grid'}">${icon('grid', 'ico--sm')}</button><button type="button" data-view="list" aria-label="${t('viewList')}" aria-pressed="${CS.view === 'list'}">${icon('list', 'ico--sm')}</button></div></div></div></div>`;
}
function renderResults() {
  const base = baseList(), list = filtered(base);
  const n = list.length, PER = 16, pages = Math.max(1, Math.ceil(n / PER));
  CS.page = Math.min(CS.page, pages);
  const from = (CS.page - 1) * PER;
  qs('[data-count]').textContent = n === 1 ? t('showing1') : n ? t('showing', { a: from + 1, b: Math.min(n, from + PER), n }) : '';
  const mg = qs('[data-mountgrid]'); if (mg) mg.innerHTML = mountGrid();
  const sb = qs('[data-showbtn]'); if (sb) sb.textContent = n === 1 ? t('show1') : t('showN', { n: nprod(n) });
  const active = [];
  Object.entries(CS.sel).forEach(([k, set]) => set.forEach(v => active.push(`<button type="button" class="chip chip--plain" data-rm="${k}" data-v="${esc(v)}">${esc(valLabel(k, v))} ${icon('close', 'ico--sm x')}</button>`)));
  if (CS.stock) active.push(`<button type="button" class="chip chip--plain" data-rm="stock">${t('onlyStock')} ${icon('close', 'ico--sm x')}</button>`);
  if (CS.pmin || CS.pmax) active.push(`<button type="button" class="chip chip--plain" data-rm="price">${esc((CS.pmin || 0) + '–' + (CS.pmax || '∞'))} ${CUR} ${icon('close', 'ico--sm x')}</button>`);
  qs('[data-actives]').innerHTML = active.join('');
  const fc = qs('[data-fcount]'); if (fc) fc.textContent = active.length ? `(${active.length})` : '';
  qsa('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === CS.view));
  const R = qs('[data-results]');
  if (!n) {
    const carTxt = CS.car && !base.length;
    R.innerHTML = `<div class="empty">${icon(carTxt ? 'car' : 'search', 'ico--lg')}<h3>${t('emptyTitle')}</h3><p>${carTxt ? esc(t('emptyCar', { car: carLabel(CS.car) })) : base.length ? t('emptyFilters') : t('shopEmpty')}</p>
      ${carTxt ? `<a class="btn btn--primary" href="index.html#request">${t('vinLink')}</a>` : `<button class="btn btn--ghost" type="button" data-reset>${t('resetFilters')}</button>`}</div>`;
  } else {
    const pg = i => i === CS.page ? `<span aria-current="page">${i}</span>` : `<button type="button" data-page="${i}" aria-label="${t('pageN', { n: i })}">${i}</button>`;
    R.innerHTML = `<div class="grid ${CS.view === 'list' ? 'grid--list' : ''}">${list.slice(from, from + PER).map(p => card(p, { car: CS.car })).join('')}</div>
      ${pages > 1 ? `<nav class="pager" aria-label="Pagination">${CS.page > 1 ? `<button type="button" data-page="${CS.page - 1}" aria-label="${t('pagePrev')}">${icon('left', 'ico--sm')}</button>` : ''}${Array.from({ length: pages }, (_, i) => pg(i + 1)).join('')}${CS.page < pages ? `<button type="button" data-page="${CS.page + 1}" aria-label="${t('pageNext')}">${icon('right', 'ico--sm')}</button>` : ''}</nav>` : ''}`;
  }
}
function renderFilters() { qsa('[data-filters]').forEach(el => { el.innerHTML = filtersHTML(el.dataset.filters); }); }
function bindCategory() {
  renderFilters(); renderResults();
  const vb = qs('.vbar[data-finder]'); if (vb) bindFinder(vb, { make: params.get('vehicle_make') && !params.get('vehicle_model') ? params.get('vehicle_make') : null });
  const main = qs('#main');
  const changed = (rf = true) => { CS.page = 1; if (rf) renderFilters(); renderResults(); syncQuick(); };
  const syncQuick = () => qsa('[data-quick]').forEach(b => { const k = b.dataset.quick, v = b.dataset.v; b.setAttribute('aria-pressed', v ? !!(CS.sel[k] && CS.sel[k].has(v)) : !(CS.sel[k] && CS.sel[k].size)); });
  main.addEventListener('change', e => {
    const el = e.target;
    if (el.matches('[data-f]')) { const k = el.dataset.f; CS.sel[k] = CS.sel[k] || new Set(); el.checked ? CS.sel[k].add(el.value) : CS.sel[k].delete(el.value); const keep = el.closest('[data-filters]')?.dataset.filters; changed(); refocus(keep, `[data-f="${k}"][value="${CSS.escape(el.value)}"]`); }
    else if (el.matches('[data-stock]')) { CS.stock = el.checked; const keep = el.closest('[data-filters]')?.dataset.filters; changed(); refocus(keep, '[data-stock]'); }
    else if (el.matches('[data-sort]')) { CS.sort = el.value; renderResults(); }
    else if (el.matches('[name=msort]')) { CS.sort = el.value; qs('[data-sort]').value = el.value; renderResults(); }
    else if (el.matches('[data-pmin],[data-pmax]')) { CS.pmin = qs('[data-pmin]', el.closest('[data-filters]')).value.replace(/\D/g, ''); CS.pmax = qs('[data-pmax]', el.closest('[data-filters]')).value.replace(/\D/g, ''); changed(); }
  });
  const refocus = (scope, sel) => { if (!scope) return; const el = qs(`[data-filters="${scope}"] ${sel}`); if (el) el.focus({ preventScroll: true }); };
  main.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return;
    if (b.matches('[data-page]')) { CS.page = +b.dataset.page; renderResults(); qs('.toolbar').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
    if (b.matches('[data-mount]')) { const v = b.dataset.mount; CS.sel.mount = CS.sel.mount && CS.sel.mount.has(v) ? new Set() : new Set([v]); changed(); const nb = qs(`[data-mount="${v}"]`); nb && nb.focus({ preventScroll: true }); return; }
    if (b.matches('[data-f]')) { const k = b.dataset.f, v = b.dataset.v; CS.sel[k] = CS.sel[k] || new Set(); CS.sel[k].has(v) ? CS.sel[k].delete(v) : CS.sel[k].add(v); const keep = b.closest('[data-filters]')?.dataset.filters; changed(); refocus(keep, `[data-f="${k}"][data-v="${CSS.escape(v)}"]`); }
    else if (b.matches('[data-quick]')) { const k = b.dataset.quick, v = b.dataset.v; if (!v) { CS.sel[k] = new Set(); } else { CS.sel[k] = CS.sel[k] && CS.sel[k].has(v) && CS.sel[k].size === 1 ? new Set() : new Set([v]); } changed(); }
    else if (b.matches('[data-rm]')) { const k = b.dataset.rm; if (k === 'stock') CS.stock = false; else if (k === 'price') { CS.pmin = CS.pmax = ''; } else CS.sel[k].delete(b.dataset.v); changed(); }
    else if (b.matches('[data-reset]')) { CS.sel = {}; CS.stock = false; CS.pmin = CS.pmax = ''; changed(); }
    else if (b.matches('[data-view]')) { CS.view = b.dataset.view; store.set('bb_view', CS.view); renderResults(); }
    else if (b.matches('[data-openfilters]')) openSheet('#fsheet', b);
    else if (b.matches('[data-opensort]')) openSheet('#ssheet', b);
    else if (b.matches('[data-closesheet]')) closeSheet(b.closest('.sheet'));
    else if (b.matches('[data-cleargarage-nav]')) { saveGarage(null); }
  });
}
let sheetReturn = null;
function openSheet(sel, opener) {
  const s = qs(sel); sheetReturn = opener; s.hidden = false; document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => s.classList.add('is-open'));
  setTimeout(() => qs('[data-closesheet]', s).focus(), 60);
  s.onclick = e => { if (e.target === s) closeSheet(s); };
  s.onkeydown = e => { if (e.key === 'Escape') closeSheet(s); if (e.key === 'Tab') { const f = qsa('button,input,select,summary,[href]', s).filter(x => x.offsetParent !== null && !x.disabled); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
}
function closeSheet(s) { s.classList.remove('is-open'); document.body.style.overflow = ''; setTimeout(() => { s.hidden = true; }, 260); if (sheetReturn) sheetReturn.focus(); }

/* ---------- generation picker (/masini/) ---------- */
/* Cars: Marcă → Mașina → Produse. A brand click (masini.html?vehicle_make=) shows every car of that brand on one page,
   oldest first (client's request, 2026-12-02); no brand shows every brand; brand + model still shows that model's generations. */
function carSteps(now, make, type) {
  const st = [
    ['stBrand', make && `${logo(make)}<span class="st-t">${esc(make)}</span>`, link('masini.html', { vehicle_type: type })],
    ['stCar'], ['stProducts']];
  return `<ol class="stepper mt16" aria-label="${t('chooseCar')}">${st.map(([k, done, href], i) => i < now
    ? `<li class="done"><a href="${href}"><span class="n">${icon('check', 'ico--sm')}</span>${done}</a></li>`
    : `<li${i === now ? ' class="now" aria-current="step"' : ''}><span class="n">${i + 1}</span><span class="st-t">${t(k)}</span></li>`).join('')}</ol>`;
}
const carCrumbs = (type, items) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<a href="${link('categorie.html', { vehicle_type: type })}">${type === 'bulbs' ? t('bulbsTitle') : t('wipersTitle')}</a>${items.map(([l, h]) => `${icon('right')}${h ? `<a href="${h}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`}`).join('')}</nav>`;
const carFind = (id, ph) => `<div class="cfind"><label class="sr-only" for="${id}">${ph}</label>${icon('search')}<input class="input" id="${id}" type="search" placeholder="${ph}" autocomplete="off" data-cfind></div>`;
function pageBrands(type) {
  document.title = `${t('brandsTitle')} – Bonbila Auto`;
  return `<div class="wrap">
    ${carCrumbs(type, [[t('stBrand')]])}
    ${carSteps(0, null, type)}
    <div class="genhead"><div><h1>${t('brandsTitle')}</h1><p>${t('brandsLead')}</p></div></div>
    ${carFind('cf-brand', t('brandSearch'))}
    <div class="brandwall brandwall--all" data-clist>${D.brands.map(b => `<a href="${link('masini.html', { vehicle_make: b.n, vehicle_type: type })}" data-ckey="${esc(b.n.toLowerCase())}" aria-label="${esc(b.n)}">${logo(b.n)}<span aria-hidden="true">${esc(b.n)}</span></a>`).join('')}</div>
    <p class="cnone" data-cnone hidden>${t('noBrand')}</p>
  </div>`;
}
/* every car of a brand: each generation we have, plus models without generation data, sorted by first year */
function brandCars(make, type) {
  const nz = v => String(v).toLowerCase().replace(/[^a-z0-9]/g, '');
  const yrs = Object.fromEntries((D.models[make] || []).map(([n, fr, to]) => [nz(n), [fr, to >= YEAR_NOW ? null : to]]));
  const out = [], seen = new Set();
  [...modelsFor(make, type), ...Object.keys(D.gens).filter(k => k.startsWith(make + '|')).map(k => k.slice(make.length + 1))].forEach(md => {
    if (seen.has(nz(md))) return; seen.add(nz(md));
    const gens = D.gens[make + '|' + md];
    if (gens) gens.forEach(g => out.push({ md, g, name: g.name.replace(/ - /g, ' '), from: g.from, to: g.to }));
    else { const y = yrs[nz(md)]; out.push({ md, name: md, from: y ? y[0] : null, to: y ? y[1] : null }); }
  });
  return out.sort((x, y) => (x.from ?? 9999) - (y.from ?? 9999) || x.name.localeCompare(y.name, undefined, { numeric: true }));
}
const ncars = n => n === 1 ? `1 ${t('car1')}` : LANG === 'ro' && (n % 100 >= 20 || (n && n % 100 === 0)) ? `${n} de ${t('cars')}` : `${n} ${t('cars')}`;
function pageBrandCars(make, type) {
  const cars = brandCars(make, type);
  const cnt = c => PRODUCTS.filter(p => p.type === type && fitsCar(p, { make, model: c.md, gen: c.g && c.g.name })).length;
  document.title = `${t('carsTitle', { make })} – Bonbila Auto`;
  return `<div class="wrap">
    ${carCrumbs(type, [[make]])}
    ${carSteps(1, make, type)}
    <div class="genhead">${logo(make)}<div><h1>${esc(t('carsTitle', { make }))}</h1><p>${t('carsLead', { n: ncars(cars.length) })}</p></div></div>
    ${carFind('cf-car', t('carsFind'))}
    <div class="gens gens--all" data-clist>${cars.map((c, i) => { const n = cnt(c);
      const href = link('categorie.html', c.g ? { vehicle_type: type, vehicle_make: make, vehicle_model: c.md, vehicle_generation: c.g.slug } : { vehicle_type: type, vehicle_make: make, vehicle_model: c.md });
      return `<a class="gen" href="${href}" data-ckey="${esc((c.name + ' ' + c.md).toLowerCase())}"${c.from ? ` data-from="${c.from}" data-to="${c.to || YEAR_NOW}"` : ''}>
        ${n ? `<span class="gen__count"><span class="badge badge--ok">${nprod(n)}</span></span>` : ''}
        <span class="gen__img${c.g ? '' : ' gen__img--none'}">${c.g ? `<img src="${img('gens/' + c.g.img)}" alt="" width="640" height="480" loading="${i < 8 ? 'eager' : 'lazy'}" decoding="async">` : logo(make)}</span>
        <span class="gen__body"><h2>${esc(c.name)}</h2>${c.from ? `<span class="gen__years">${icon('calendar', 'ico--sm')}${esc(yearsLabel(c.from, c.to))}</span>` : ''}</span></a>`; }).join('')}</div>
    <p class="cnone" data-cnone hidden>${t('carsNone')}</p>
    <div class="vinhelp">${icon('doc')}<p>${t('vinHelp')}</p><a class="btn btn--ghost btn--sm" href="index.html#request" style="margin-left:auto">${t('vinLink')}</a></div>
  </div>`;
}
function pageMasini() {
  const make = params.get('vehicle_make'), model = params.get('vehicle_model'), type = params.get('vehicle_type') || 'wipers', year = +params.get('year') || null;
  if (!make) return pageBrands(type);
  if (!model) return pageBrandCars(make, type);
  document.title = `${t('genTitle', { car: make + ' ' + model })} – Bonbila Auto`;
  const gens = D.gens[make + '|' + model];
  const car = `${make} ${model}`;
  const groups = gens ? [...new Set(gens.map(g => g.name.split(' - ')[0]))] : [];
  const cnt = g => PRODUCTS.filter(p => p.type === type && fitsCar(p, { make, model, gen: g.name })).length;
  const sorted = gens ? [...gens].sort((a, b) => year ? ((year >= b.from && year <= (b.to || YEAR_NOW)) - (year >= a.from && year <= (a.to || YEAR_NOW))) : 0) : [];
  return `<div class="wrap">
    ${carCrumbs(type, [[make, link('masini.html', { vehicle_make: make, vehicle_type: type })], [model]])}
    ${carSteps(1, make, type)}
    <div class="genhead">${logo(make)}<div><h1>${esc(t('genTitle', { car }))}</h1><p>${t('genLead')}</p></div></div>
    ${groups.length > 1 ? `<div class="quick" role="group" aria-label="${t('cfGen')}"><button type="button" class="chip chip--plain" data-grp="" aria-pressed="true">${t('genAll')} <span class="muted">${gens.length}</span></button>${groups.map(g => `<button type="button" class="chip chip--plain" data-grp="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('')}</div>` : ''}
    ${gens ? `<div class="gens">${sorted.map((g, i) => { const n = cnt(g); const yr = year && year >= g.from && year <= (g.to || YEAR_NOW);
      return `<a class="gen" data-g="${esc(g.name.split(' - ')[0])}" href="${link('categorie.html', { vehicle_type: type, vehicle_make: make, vehicle_model: model, vehicle_generation: g.slug })}">
        ${n || yr ? `<span class="gen__count">${yr ? `<span class="badge badge--brand">${icon('calendar', 'ico--sm')}${year}</span>` : ''} ${n ? `<span class="badge badge--ok">${nprod(n)}</span>` : ''}</span>` : ''}
        <span class="gen__img"><img src="${img('gens/' + g.img)}" alt="${esc(make + ' ' + g.name)}" width="640" height="480" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async"></span>
        <span class="gen__body"><small>${esc(make)}</small><h2>${esc(g.name)}</h2><span class="gen__years">${icon('calendar', 'ico--sm')}${esc(t('genYears', { y: yearsLabel(g.from, g.to) }))}</span>
        <span class="gen__cta"><span class="btn btn--primary"><span class="l">${t('genGo')}</span><span class="s">${t('genPick')}</span></span></span></span></a>`; }).join('')}</div>`
      : `<div class="empty mt16">${logo(make)}<p>${esc(t('genNoData', { car }))}</p><a class="btn btn--primary" href="${link('categorie.html', { vehicle_type: type, vehicle_make: make, vehicle_model: model })}">${esc(t('genContinue', { car }))}</a></div>`}
    <div class="vinhelp">${icon('doc')}<p>${t('vinHelp')}</p><a class="btn btn--ghost btn--sm" href="index.html#request" style="margin-left:auto">${t('vinLink')}</a></div>
  </div>`;
}
function bindMasini() {
  const cf = qs('[data-cfind]');
  if (cf) cf.addEventListener('input', () => {
    const q = cf.value.trim().toLowerCase(); let n = 0;
    const yr = /^(19|20)\d\d$/.test(q) ? +q : 0;
    qsa('[data-clist] [data-ckey]').forEach(el => { const on = !q || el.dataset.ckey.includes(q) || !!(yr && el.dataset.from && yr >= +el.dataset.from && yr <= +el.dataset.to); el.hidden = !on; n += on; });
    qs('[data-cnone]').hidden = n > 0;
  });
  qsa('[data-grp]').forEach(b => b.addEventListener('click', () => {
    qsa('[data-grp]').forEach(x => x.setAttribute('aria-pressed', x === b));
    qsa('.gen').forEach(g => { g.hidden = b.dataset.grp && g.dataset.g !== b.dataset.grp; });
  }));
}

/* ---------- product page ---------- */
function pageProduct() {
  const p = byId(params.get('id')) || byId(2172);
  document.title = `${pname(p)} – Bonbila Auto`;
  const sale = p.reg > p.price, pct = sale ? Math.round((1 - p.price / p.reg) * 100) : 0;
  const cat = p.type === 'bulbs' ? t('bulbsTitle') : t('wipersTitle');
  let fit;
  if (garage && p.fits.length && fitsCar(p, garage)) fit = `<div class="fitbox fitbox--ok">${logo(garage.make)}<div><small>${icon('check', 'ico--sm')} ${t('fitOk')}</small><b>${esc(carLabel(garage))} <span class="muted">${esc(carYears(garage))}</span></b></div><button class="btn btn--ghost btn--sm" type="button" data-pickcar>${t('changeCar')}</button></div>`;
  else if (garage && p.fits.length) fit = `<div class="fitbox fitbox--warn">${logo(garage.make)}<div><small>${t('fitWarn')}</small><b>${esc(carLabel(garage))}</b></div><a class="btn btn--ghost btn--sm" href="${link('categorie.html', { vehicle_type: p.type, vehicle_make: garage.make, vehicle_model: garage.model, vehicle_generation: garage.slug })}">${t('seeProducts')}</a></div>`;
  else fit = `<div class="fitbox">${icon('car', 'ico--lg')}<div><b>${t('fitAsk')}</b><small>${t('fitAskD')}</small></div><button class="btn btn--dark btn--sm" type="button" data-pickcar>${t('check')}</button></div>`;
  const A = p.attrs;
  const specs = p.type === 'wipers'
    ? [['spMaker', p.brand], ['spModel', A.model], ['spLen1', A.len1], ['spLen2', A.len2], ['spQty', valLabel('qty', A.qty)], ['spMount', A.mount && mountName(A.mount), A.mount && `<span class="mspec"><span class="mspec__pic">${mountImg(A.mount)}${mountZoom(A.mount)}</span>${mountName(A.mount)}</span>`], ['spCode', p.sku]]
    : [['spMaker', p.brand], ['spBulb', A.bulb], ['spTech', A.tech], ['spLight', t('l_' + A.light)], ['spWatt', A.watt], ['spVolt', A.volt], ['spKelvin', A.kelvin], ['spQty', valLabel('qty', A.qty)], ['spCode', p.sku]];
  const related = PRODUCTS.filter(x => x.id !== p.id && x.type === p.type).sort((a, b) => (b.brand === p.brand) - (a.brand === p.brand)).slice(0, 4);
  const imgs = p.imgs;
  return `<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<a href="${link('categorie.html', { vehicle_type: p.type })}">${cat}</a>${icon('right')}<span aria-current="page">${esc(pname(p))}</span></nav>
    <div class="pdp">
      <div class="gallery">
        <div class="gallery__main"><div class="gallery__track" data-track tabindex="0" aria-label="${esc(pname(p))}">${imgs.map((s, i) => `<figure><img src="${img(s)}" alt="${esc(pname(p))} – ${i + 1}/${imgs.length}" width="600" height="600" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></figure>`).join('')}</div>
          ${imgs.length > 1 ? `<span class="gallery__count" data-gcount aria-hidden="true">1 / ${imgs.length}</span>` : ''}
          <div class="pcard__tags" style="top:16px;left:16px">${sale ? `<span class="badge badge--sale">−${pct}%</span>` : ''}</div></div>
        ${imgs.length > 1 ? `<div class="gallery__thumbs">${imgs.map((s, i) => `<button type="button" data-thumb="${i}" aria-label="${i + 1}/${imgs.length}" ${i ? '' : 'aria-current="true"'}><img src="${img(s)}" alt="" width="72" height="72"></button>`).join('')}</div>` : ''}
      </div>
      <div class="buybox">
        <div class="buybox__meta"><span class="pcard__brand">${esc(p.brand)}</span><span>${t('codeP')}: ${esc(p.sku)}</span></div>
        <h1>${esc(pname(p))}</h1>
        <span class="stock stock--${p.stock}">${t('st_' + p.stock)}</span>
        <div class="pricebox"><span class="price${sale ? ' price--sale' : ''}">${sale ? `<del>${money(p.reg)}</del>` : ''}${priceHTML(p.price)}</span><span class="vat">${t('vat')}</span></div>
        <ul class="ticks ticks--buy">${[p.type === 'bulbs' ? 'tickB1' : 'tickW1', 'tick2', 'tick3'].map(k => `<li>${icon('check')}${t(k)}</li>`).join('')}</ul>
        ${pgfx(p)}
        ${fit}
        <div class="buyrow" data-buyrow>
          <div class="qty" role="group" aria-label="${t('qty')}"><button type="button" data-q="-1" aria-label="${t('dec')}">${icon('minus', 'ico--sm')}</button><input type="number" inputmode="numeric" min="1" max="99" value="1" aria-label="${t('qty')}" data-qty><button type="button" data-q="1" aria-label="${t('inc')}">${icon('plus', 'ico--sm')}</button></div>
          <button class="btn btn--primary btn--lg" type="button" data-buy ${p.stock === 'out' ? 'disabled' : ''}>${icon('cart')}${t('add')}</button>
          <button class="iconbtn iconbtn--line" type="button" data-fav="${p.id}" aria-pressed="${wished(p.id)}" aria-label="${t('fav')}" style="width:56px;height:56px">${icon('heart')}</button>
        </div>
        <p class="freeship">${icon('truck', 'ico--sm')}<span>${t('freeShipNote', { x: `<b>${money(FREE_SHIP)}</b>` })}</span></p>
        <ul class="pbadges">
          <li>${icon('truck')}<span><b>${t('bShip')}</b><small>${t('bShipD')}</small></span></li>
          <li>${icon('ret')}<span><b>${t('bRet')}</b><small>${t('bRetD')}</small></span></li>
          <li>${icon('shield')}<span><b>${t('bOrig')}</b><small>${t('bOrigD')}</small></span></li>
        </ul>
      </div>
    </div>
    <div class="ptabs2" data-ptabs>
      <div class="ptabs2__list" role="tablist" aria-label="${esc(pname(p))}">${[['d', 'tDesc'], ['s', 'tSpecs'], ['l', 'tShip']].map(([k, l], i) => `<button type="button" role="tab" id="pt-${k}" aria-controls="pp-${k}" aria-selected="${!i}" ${i ? 'tabindex="-1"' : ''}>${t(l)}</button>`).join('')}</div>
      <div class="ptabs2__panel" role="tabpanel" id="pp-d" aria-labelledby="pt-d" tabindex="0">
        <h2>${esc(pname(p))}</h2>
        <p>${esc(t(p.type === 'bulbs' ? 'descBulbs' : 'descWipers', { m: p.brand + ' ' + (A.model || A.bulb) }))}</p>
        ${p.type === 'wipers' ? `<ul class="ticks">${['ticks1', 'ticks2', 'ticks3'].map(k => `<li>${icon('check')}${t(k)}</li>`).join('')}</ul>` : ''}
        <h3>${t('dedicated')}</h3>
        ${p.fits.length ? `<div class="fitlist">${p.fits.map(f => { const g = findGen(f.make, f.model, f.gen); return `<a class="chip" href="${link('categorie.html', { vehicle_type: p.type, vehicle_make: f.make, vehicle_model: f.model, vehicle_generation: g ? g.slug : '' })}">${logo(f.make)}${esc(genShort(f.make, f.gen))}${g ? ` <span class="muted">${yearsLabel(g.from, g.to)}</span>` : ''}</a>`; }).join('')}</div>`
          : `<p class="muted">${p.type === 'wipers' ? t('fitUniversal') : t('universal')}</p>`}
        ${p.type === 'wipers' ? `<p><a class="arrowlink" href="index.html#finder">${t('dedicatedLink')}</a></p>` : ''}
      </div>
      <div class="ptabs2__panel" role="tabpanel" id="pp-s" aria-labelledby="pt-s" tabindex="0" hidden><table class="specs"><tbody>${specs.filter(s => s[1]).map(([k, v, h]) => `<tr><th scope="row">${t(k)}</th><td>${h || esc(v)}</td></tr>`).join('')}</tbody></table></div>
      <div class="ptabs2__panel" role="tabpanel" id="pp-l" aria-labelledby="pt-l" tabindex="0" hidden><p>${t('shipText')}</p><p>${t('freeShipNote', { x: money(FREE_SHIP) })}. ${t('bShip')}: ${t('bShipD')}.</p></div>
    </div>
    <section class="section section--tight" aria-labelledby="rel-h"><div class="shead"><h2 id="rel-h">${t('similar')}</h2></div><div class="rail">${related.map(x => card(x, { car: garage })).join('')}</div></section>
  </div>
  <div class="mbar mbar--m is-hidden" data-pmbar><div class="mbar__price"><small>${t('vat')}</small><b>${money(p.price)}</b></div><button class="btn btn--primary" type="button" data-buy ${p.stock === 'out' ? 'disabled' : ''}>${icon('cart')}${t('addShort')}</button></div>`;
}
function bindProduct() {
  const p = byId(params.get('id')) || byId(2172);
  const qty = qs('[data-qty]');
  qsa('[data-q]').forEach(b => b.addEventListener('click', () => { qty.value = Math.max(1, Math.min(99, (+qty.value || 1) + +b.dataset.q)); }));
  qsa('[data-buy]').forEach(b => b.addEventListener('click', () => handleAdd(p.id, Math.max(1, +qty.value || 1), b)));
  qsa('[data-pickcar]').forEach(b => b.addEventListener('click', () => confirmVehicle(p, { qty: Math.max(1, +qty.value || 1) })));
  const track = qs('[data-track]'), cnt = qs('[data-gcount]');
  if (track) {
    track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (cnt) cnt.textContent = `${i + 1} / ${p.imgs.length}`; qsa('[data-thumb]').forEach(b => b.toggleAttribute('aria-current', +b.dataset.thumb === i)); }, { passive: true });
    qsa('[data-thumb]').forEach(b => b.addEventListener('click', () => track.scrollTo({ left: track.clientWidth * +b.dataset.thumb, behavior: 'smooth' })));
  }
  const tl = qs('[data-ptabs] [role=tablist]');
  if (tl) {
    const tabs = qsa('[role=tab]', tl);
    const sel = (tb, focus) => { tabs.forEach(x => { const on = x === tb; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; qs('#' + x.getAttribute('aria-controls')).hidden = !on; }); if (focus) tb.focus(); };
    tabs.forEach((tb, i) => { tb.addEventListener('click', () => sel(tb)); tb.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); sel(tabs[(i + d + tabs.length) % tabs.length], true); } }); });
  }
  const bar = qs('[data-pmbar]'), row = qs('[data-buyrow]');
  if (bar && row && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => bar.classList.toggle('is-hidden', e.isIntersecting || e.boundingClientRect.top > 0)).observe(row);
  document.body.classList.add('has-mbar');
}

/* ---------- cart ---------- */
function carLine(l) {
  const c = l.car;
  if (!c) return `<div class="citem__car citem__car--missing">${icon('alert', 'ico--sm')}<span>${t('noCar')}</span><button type="button" data-editcar="${esc(l.key)}">${t('addCar')}</button></div>`;
  const extra = c.vin ? `${t('vinShort')} …${esc(c.vin.slice(-6))}` : c.photo ? t('photoShort') : '';
  return `<div class="citem__car">${logo(c.make)}<span><small>${t('forCar')}</small> <b>${esc(carLabel(c))}</b>${c.year ? `, ${c.year}` : ''}${extra ? ` <small>${extra}</small>` : ''}</span><button type="button" data-editcar="${esc(l.key)}">${t('editCar')}</button></div>`;
}
function shipBar(sub) {
  const left = Math.max(0, FREE_SHIP - sub), pct = Math.min(100, sub / FREE_SHIP * 100);
  return `<div class="ship ${left ? '' : 'ship--done'}"><span>${left ? t('freeLeft', { x: `<b>${money(left)}</b>` }) : `<b>${t('freeOk')}</b>`}</span><span class="ship__track" role="progressbar" aria-valuemin="0" aria-valuemax="${FREE_SHIP}" aria-valuenow="${Math.round(Math.min(sub, FREE_SHIP))}" aria-label="${t('shipping')}"><i style="width:${pct}%"></i></span></div>`;
}
function pageCart() {
  return `<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<span aria-current="page">${t('cartTitle')}</span></nav>
    <div class="phead"><h1>${t('cartTitle')}</h1></div>
    <ol class="cartsteps"><li class="now"><span class="n">1</span><span class="st-t">${t('cs1')}</span></li><li><span class="n">2</span><span class="st-t">${t('cs2')}</span></li><li><span class="n">3</span><span class="st-t">${t('cs3')}</span></li></ol>
    <div data-cart></div>
  </div>
  <div class="mbar mbar--m" data-cbar><div class="mbar__price"><small>${t('total')}, ${t('vat')}</small><b data-ctotal></b></div><a class="btn btn--primary" href="checkout.html">${t('toCheckout')}</a></div>`;
}
function renderCart() {
  const box = qs('[data-cart]'), sub = cartTotal();
  const bar = qs('[data-cbar]');
  if (!cart.length) {
    box.innerHTML = `<div class="empty">${icon('cart', 'ico--lg')}<h3>${t('cartEmpty')}</h3><p>${t('cartEmptyD')}</p><div class="empty__btns"><a class="btn btn--primary" href="magazin.html">${t('backShop')}</a><a class="btn btn--ghost" href="index.html#finder">${t('chooseCar')}</a></div></div>`;
    if (bar) bar.hidden = true; document.body.classList.remove('has-mbar'); return;
  }
  document.body.classList.add('has-mbar');
  const ship = sub >= FREE_SHIP ? 0 : null;
  box.innerHTML = `<div class="cartgrid">
    <div class="citems">
      <p class="notice">${icon('info')}<span>${t('cartCheck')}</span></p>
      ${shipBar(sub)}
      ${cart.map(l => { const p = byId(l.id); if (!p) return ''; return `<article class="citem">
        <a class="citem__img" href="${link('produs.html', { id: p.id })}" tabindex="-1" aria-hidden="true"><img src="${img(p.imgs[0])}" alt="" width="120" height="120" loading="lazy"></a>
        <div><div class="citem__top"><a class="citem__name" href="${link('produs.html', { id: p.id })}">${esc(pname(p))}</a>
          <button class="iconbtn" type="button" data-rmline="${esc(l.key)}" aria-label="${t('remove')}: ${esc(pname(p))}">${icon('trash')}</button></div>
          <p class="citem__sku"><span>${t('code')}: ${esc(p.sku)}</span><span class="stock stock--${p.stock}">${t('st_' + p.stock)}</span></p>
          ${carLine(l)}
          <div class="citem__foot"><div class="qty qty--sm" role="group" aria-label="${t('qty')}"><button type="button" data-lq="-1" data-key="${esc(l.key)}" aria-label="${t('dec')}">${icon('minus', 'ico--sm')}</button><input type="number" min="1" max="99" value="${l.qty}" aria-label="${t('qty')}" data-lqty="${esc(l.key)}"><button type="button" data-lq="1" data-key="${esc(l.key)}" aria-label="${t('inc')}">${icon('plus', 'ico--sm')}</button></div>
          <span class="price">${priceHTML(p.price * l.qty)}</span></div></div></article>`; }).join('')}
      <a class="arrowlink mt8" href="index.html">${icon('left', 'ico--sm')} ${t('keepShopping')}</a>
    </div>
    <aside class="summary" aria-labelledby="sum-h">
      <h2 id="sum-h">${t('summary')}</h2>
      ${couponBox()}
      <div class="srow"><span>${t('subtotal')}</span><span>${money(sub)}</span></div>${discRow(sub)}
      <div class="srow"><span>${t('shipping')}</span><span>${ship === 0 ? `<b style="color:var(--ok)">${t('free')}</b>` : `<span class="muted">${t('shipNext')}</span>`}</span></div>
      <div class="srow srow--total"><span>${t('total')}<small>${t('vat')}</small></span><b>${money(sub - discount(sub))}</b></div>
      <a class="btn btn--primary btn--lg btn--block" href="checkout.html">${t('toCheckout')}</a>
      <ul class="trust"><li>${icon('lock', 'ico--sm')}${t('trust1')}</li><li>${icon('ret', 'ico--sm')}${t('trust2')}</li><li>${icon('shield', 'ico--sm')}${t('trust3')}</li></ul>
      <div class="footer__pay" style="margin-top:0"><span class="paymark">VISA</span><span class="paymark">Mastercard</span><span class="paymark">Apple Pay</span><span class="paymark">Google Pay</span></div>
    </aside></div>`;
  if (bar) { bar.hidden = false; qs('[data-ctotal]').textContent = money(sub - discount(sub)); }
}
function bindCart() {
  renderCart();
  const box = qs('[data-cart]');
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-rmcoupon')) { coupon = null; store.set('bb_coupon', null); renderCart(); qs('#coupon')?.focus(); }
    else if (b.dataset.rmline) { cart = cart.filter(l => l.key !== b.dataset.rmline); saveCart(); renderCart(); qs('h1').focus?.(); }
    else if (b.dataset.lq) { const l = cart.find(x => x.key === b.dataset.key); l.qty = Math.max(1, Math.min(99, l.qty + +b.dataset.lq)); saveCart(); const k = b.dataset.key, d = b.dataset.lq; renderCart(); const nb = qs(`[data-lq="${d}"][data-key="${CSS.escape(k)}"]`); nb && nb.focus(); }
    else if (b.dataset.editcar) { const l = cart.find(x => x.key === b.dataset.editcar); confirmVehicle(byId(l.id), { qty: l.qty, editKey: l.key }); }
  });
  box.addEventListener('change', e => { const i = e.target.closest('[data-lqty]'); if (!i) return; const l = cart.find(x => x.key === i.dataset.lqty); l.qty = Math.max(1, Math.min(99, +i.value || 1)); saveCart(); renderCart(); });
  box.addEventListener('submit', e => {
    if (!e.target.matches('[data-coupon]')) return;
    e.preventDefault();
    const inp = qs('#coupon', e.target), c = inp.value.trim().toUpperCase(), er = qs('[data-couponerr]', e.target);
    if (COUPONS[c]) { coupon = c; store.set('bb_coupon', c); renderCart(); toast(t('couponOk', { c, p: COUPONS[c] }), 'tag'); return; }
    er.textContent = c ? t('couponBad', { c }) : t('couponEmpty'); er.hidden = false; inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', 'coupon-e'); er.id = 'coupon-e'; inp.focus();
  });
}

/* ---------- checkout ---------- */
const COUNTIES = ['Alba', 'Arad', 'Argeș', 'Bacău', 'Bihor', 'Bistrița-Năsăud', 'Botoșani', 'Brăila', 'Brașov', 'București', 'Buzău', 'Călărași', 'Caraș-Severin', 'Cluj', 'Constanța', 'Covasna', 'Dâmbovița', 'Dolj', 'Galați', 'Giurgiu', 'Gorj', 'Harghita', 'Hunedoara', 'Ialomița', 'Iași', 'Ilfov', 'Maramureș', 'Mehedinți', 'Mureș', 'Neamț', 'Olt', 'Prahova', 'Sălaj', 'Satu Mare', 'Sibiu', 'Suceava', 'Teleorman', 'Timiș', 'Tulcea', 'Vâlcea', 'Vaslui', 'Vrancea'];
function miniSummary() {
  return `<div class="mini">${cart.map(l => { const p = byId(l.id); if (!p) return ''; return `<div class="mini__item"><span class="s-thumb"><img src="${img(p.imgs[0])}" alt="" width="56" height="56"><i>${l.qty}</i></span><div><b>${esc(pname(p))}</b>${l.car ? `<small>${logo(l.car.make)}${esc(carLabel(l.car))}${l.car.year ? ' · ' + l.car.year : ''}</small>` : ''}</div><span class="s-price">${money(p.price * l.qty)}</span></div>`; }).join('')}</div>`;
}
function coTotals() {
  const sub = cartTotal(), d = (qs('[name=delivery]:checked') || {}).value || 'courier';
  const ship = d === 'pickup' || sub >= FREE_SHIP ? 0 : SHIP_COST, disc = discount(sub);
  return { sub, ship, disc, total: sub - disc + ship };
}
/* WooCommerce billing / shipping fields, in the order of the address form on redesign.bonbila.ro */
const COUNTY_OPTS = sel => `<option value="">${t('coChooseCounty')}</option>${COUNTIES.map(c => `<option ${c === sel ? 'selected' : ''}>${c}</option>`).join('')}`;
function addrFields(pre, v = {}, opts = {}) {
  const req = '<span class="req" aria-hidden="true">*</span>';
  const inp = (id, label, attrs = '', cls = '', required = true) => `<div class="field ${cls}"><label for="${pre}${id}">${label}${required ? ' ' + req : ''}</label><input class="input" id="${pre}${id}" name="${pre}${id}" ${required ? 'required' : ''} value="${esc(v[id] || '')}" ${attrs}><span class="ferr" id="${pre}${id}-e" hidden>${t('cfFill')}</span></div>`;
  const countries = t('countries').split('|');
  return `<div class="grid3 addr">
    ${inp('first', t('coFirst'), 'autocomplete="given-name"')}${inp('last', t('coLast'), 'autocomplete="family-name"')}
    <div class="field span2"><label for="${pre}country">${t('coCountry')} ${req}</label><select class="select" id="${pre}country" name="${pre}country" required autocomplete="country-name">${countries.map((c, i) => `<option ${i === 0 ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    ${inp('street', t('coStreet'), `autocomplete="address-line1" placeholder="${t('coStreetPh')}"`, 'span2')}
    ${inp('apt', `<span class="sr-only">${t('coApt')}</span>`, `autocomplete="address-line2" placeholder="${t('coApt')}"`, 'span2', false)}
    ${inp('city', t('coCity'), 'autocomplete="address-level2"')}
    <div class="field"><label for="${pre}county">${t('coCounty')} ${req}</label><select class="select" id="${pre}county" name="${pre}county" required autocomplete="address-level1">${COUNTY_OPTS(v.county)}</select><span class="ferr" id="${pre}county-e" hidden>${t('cfFill')}</span></div>
    ${inp('zip', t('coZip'), 'inputmode="numeric" autocomplete="postal-code"')}
    ${opts.contact ? inp('tel', t('coPhone'), 'type="tel" autocomplete="tel" inputmode="tel"') + inp('email', t('coEmail'), 'type="email" autocomplete="email" inputmode="email"', 'span2') : ''}
    ${opts.company ? `<label class="check span2"><input type="checkbox" name="${pre}pj" data-pj ${v.pj ? 'checked' : ''}><span>${t('coCompanyQ')} <span class="muted">${t('opt')}</span></span></label>
      <div class="grid3 span2" data-company ${v.pj ? '' : 'hidden'}>${inp('company', t('coCompanyName') + ` <span class="muted">${t('opt')}</span>`, 'autocomplete="organization"', 'span2', false)}${inp('cui', t('coCui') + ` <span class="muted">${t('opt')}</span>`, '', '', false)}${inp('reg', t('coReg') + ` <span class="muted">${t('opt')}</span>`, '', '', false)}</div>` : ''}
  </div>`;
}
function pageCheckout() {
  return `<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<a href="cos.html">${t('cartTitle')}</a>${icon('right')}<span aria-current="page">${t('coTitle')}</span></nav>
    <div class="phead"><h1>${t('coTitle')}</h1></div>
    <ol class="cartsteps"><li class="done"><span class="n">${icon('check', 'ico--sm')}</span><a href="cos.html"><span class="st-t">${t('cs1')}</span></a></li><li class="now"><span class="n">2</span><span class="st-t">${t('cs2')}</span></li><li><span class="n">3</span><span class="st-t">${t('cs3')}</span></li></ol>
    <div class="cartgrid" data-co>
      <form class="co" novalidate data-coform>
        <details class="cosum"><summary><span>${icon('cart', 'ico--sm')} ${t('coShowSum')}</span><b data-cotot></b></summary>${miniSummary()}</details>
        <section class="cobox" aria-labelledby="co1"><h2 id="co1"><span class="n">1</span>${t('coBilling')}</h2>
          ${addrFields('b_', {}, { contact: true, company: true })}
          <label class="check"><input type="checkbox" data-shipdiff><span>${t('coShipDiff')}</span></label>
          <div data-shipaddr hidden><h3 class="cobox__h3">${t('coShipTo')}</h3>${addrFields('s_')}</div>
          <div class="field"><label for="note">${t('coNotes')}</label><textarea class="input" id="note" placeholder="${t('coNotesPh')}"></textarea></div>
        </section>
        <section class="cobox" aria-labelledby="co3"><h2 id="co3"><span class="n">2</span>${t('coDelivery')}</h2>
          <div class="opts" role="radiogroup" aria-labelledby="co3">
            ${[['courier', 'truck', 'dCourier', 'dCourierD'], ['pickup', 'store', 'dPickup', 'dPickupD']].map(([v, ic, a, b], i) => `<label class="opt"><input type="radio" name="delivery" value="${v}" ${i ? '' : 'checked'}><span class="dot"></span>${icon(ic)}<div><b>${t(a)}</b><small>${t(b, { x: money(FREE_SHIP) })}</small></div><span class="tag" data-dprice="${v}"></span></label>`).join('')}
          </div>
        </section>
        <section class="cobox" aria-labelledby="co4"><h2 id="co4"><span class="n">3</span>${t('coPay')}</h2>
          <div class="opts" role="radiogroup" aria-labelledby="co4">
            ${[['cod', 'cash', 'pCod', 'pCodD'], ['card', 'card', 'pCard', 'pCardD'], ['transfer', 'bank', 'pTransfer', 'pTransferD']].map(([v, ic, a, b], i) => `<label class="opt" ${v === 'transfer' ? 'data-pjonly hidden' : ''}><input type="radio" name="pay" value="${v}" ${i ? '' : 'checked'}><span class="dot"></span>${icon(ic)}<div><b>${t(a)}</b><small>${t(b)}</small></div></label>`).join('')}
          </div>
          <label class="check"><input type="checkbox" required id="terms"><span>${t('coTerms', { t: `<a class="link" href="info.html?p=terms">${t('coTermsT')}</a>`, p: `<a class="link" href="info.html?p=privacy">${t('coTermsP')}</a>` })}</span></label>
          <span class="ferr" id="terms-e" hidden>${t('cfFill')}</span>
          <button class="btn btn--primary btn--lg btn--block" type="submit">${icon('lock', 'ico--sm')}${t('coPlace')}&ensp;<span data-cotot></span></button>
        </section>
      </form>
      <aside class="summary co-aside" aria-labelledby="sum2-h">
        <h2 id="sum2-h">${t('coYourOrder')}</h2>
        ${miniSummary()}
        <div class="srow"><span>${t('subtotal')}</span><span data-cosub></span></div>${discRow(cartTotal())}
        <div class="srow"><span>${t('shipping')}</span><span data-coship></span></div>
        <div class="srow srow--total"><span>${t('total')}<small>${t('vat')}</small></span><b data-cotot></b></div>
        <ul class="trust"><li>${icon('lock', 'ico--sm')}${t('trust1')}</li><li>${icon('shield', 'ico--sm')}${t('trust3')}</li></ul>
      </aside>
    </div>
  </div>`;
}
function bindCheckout() {
  const upd = () => {
    const { sub, ship, total } = coTotals();
    qsa('[data-cosub]').forEach(e => e.textContent = money(sub));
    qsa('[data-coship]').forEach(e => e.innerHTML = ship ? money(ship) : `<b style="color:var(--ok)">${t('free')}</b>`);
    qsa('[data-cotot]').forEach(e => e.textContent = money(total));
    qsa('[data-dprice]').forEach(e => { const v = e.dataset.dprice; e.textContent = v === 'pickup' || sub >= FREE_SHIP ? t('free') : money(SHIP_COST); });
  };
  upd();
  const form = qs('[data-coform]');
  form.addEventListener('change', e => {
    if (e.target.matches('[data-pj]')) { const pj = e.target.checked; qs('[data-company]', form).hidden = !pj; qs('[data-pjonly]').hidden = !pj; if (!pj && qs('[name=pay]:checked').value === 'transfer') qs('[name=pay][value=cod]').checked = true; }
    if (e.target.matches('[data-shipdiff]')) qs('[data-shipaddr]', form).hidden = !e.target.checked;
    if (e.target.name === 'delivery') upd();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    qsa('input[required],select[required]', form).forEach(i => {
      if (i.closest('[hidden]')) return;
      const ok = i.type === 'checkbox' ? i.checked : i.type === 'email' ? /^\S+@\S+\.\S+$/.test(i.value) : !!i.value.trim();
      i.setAttribute('aria-invalid', !ok); const er = qs('#' + i.id + '-e'); if (er) er.hidden = ok; if (er) i.setAttribute('aria-describedby', er.id); if (!ok && !first) first = i;
    });
    if (first) { first.focus(); return; }
    const { sub, ship, disc, total } = coTotals(), saved = store.get('bb_orders', []);
    const n = Math.max(9122, ...saved.map(o => o.n)) + 1, pay = { cod: 'pCod', card: 'pCard', transfer: 'pTransfer' }[qs('[name=pay]:checked').value] || 'pCod';
    const email = (qs('#b_email') || {}).value || '', mini = miniSummary(), used = coupon;
    store.set('bb_orders', [{ n, d: new Date().toISOString().slice(0, 10), items: cart.map(l => ({ id: l.id, qty: l.qty, car: l.car ? carLabel(l.car) : '', year: (l.car && l.car.year) || '' })), sub, ship, disc, total, pay, coupon: used }, ...saved]);
    cart = []; saveCart(); coupon = null; store.set('bb_coupon', null);
    qs('[data-co]').innerHTML = `<div class="odone">
      <div class="odone__head"><span class="success__ico">${icon('check')}</span><div><p class="odone__n">${t('coOrderN', { n })}</p><h2 tabindex="-1">${t('coDone')}</h2><p>${email ? t('coSentTo', { e: `<b>${esc(email)}</b>` }) : t('coDoneD')}</p></div></div>
      <div class="odone__grid">
        <section class="panel odone__box"><h3>${t('coNextH')}</h3><ol class="odone__steps"><li>${icon('shield', 'ico--sm')}<span>${t('coNext1')}</span></li><li>${icon('truck', 'ico--sm')}<span>${t('coNext2')}</span></li><li>${icon('mail', 'ico--sm')}<span>${t('coNext3')}</span></li></ol></section>
        <section class="panel odone__box"><h3>${t('coYourOrder')}</h3>${mini}
          <div class="srow"><span>${t('subtotal')}</span><span>${money(sub)}</span></div>${disc ? `<div class="srow srow--disc"><span>${t('couponLine', { c: esc(used) })}</span><span>−${money(disc)}</span></div>` : ''}
          <div class="srow"><span>${t('shipping')}</span><span>${ship ? money(ship) : t('free')}</span></div>
          <div class="srow srow--total"><span>${t('total')}<small>${t('vat')}</small></span><b>${money(total)}</b></div>
          <p class="muted">${t('acPayM')}: ${t(pay)}</p></section>
      </div>
      <div class="odone__btns"><a class="btn btn--primary" href="${link('cont.html', { panel: 'view-order', id: n })}">${icon('box', 'ico--sm')}${t('coViewOrder')}</a><a class="btn btn--ghost" href="index.html">${t('keepShopping')}</a></div>
    </div>`;
    qsa('.cartsteps li').forEach((li, i) => { li.className = i < 2 ? 'done' : 'now'; if (i < 2) qs('.n', li).innerHTML = icon('check', 'ico--sm'); });
    qs('[data-co] h2').focus(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- contact (structure of redesign.bonbila.ro/contact/) ---------- */
const MAPS = 'https://www.google.com/maps/search/?api=1&query=Str.+Alexandria+34+Vladimirescu+Arad';
function pageContact() {
  const req = '<span class="req" aria-hidden="true">*</span>';
  const f = (id, label, attrs = '', required = true) => `<div class="field"><label for="${id}">${label}${required ? ' ' + req : ''}</label><input class="input" id="${id}" name="${id}" ${required ? 'required' : ''} ${attrs}><span class="ferr" id="${id}-e" hidden>${t('ctFill')}</span></div>`;
  return `<section class="cthero"><div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<span aria-current="page">${t('navContact')}</span></nav>
      <h1>${t('ctTitle')}</h1><p>${t('ctLead')}</p>
      <ul class="ctbadges"><li>${icon('truck', 'ico--sm')}${t('ctB1')}</li><li>${icon('headset', 'ico--sm')}${t('ctB2')}</li><li>${icon('car', 'ico--sm')}${t('ctB3')}</li></ul>
    </div></section>
    <div class="wrap ctgrid">
      <form class="ctform panel" data-ctform novalidate aria-labelledby="ctf-h">
        <h2 id="ctf-h">${t('ctFormT')}</h2><p class="muted">${t('ctFormL')}</p>
        <div class="grid3">
          ${f('ct-name', t('ctName'), 'autocomplete="name"')}
          ${f('ct-tel', t('ctPhone'), 'type="tel" inputmode="tel" autocomplete="tel"')}
          <div class="span2">${f('ct-email', t('ctEmail'), 'type="email" inputmode="email" autocomplete="email"')}</div>
          <div class="field span2"><label for="ct-subj">${t('ctSubject')}</label><select class="select" id="ct-subj"><option value="">${t('ctSubjectPh')}</option>${['ctS1', 'ctS2', 'ctS3', 'ctS4'].map(k => `<option>${t(k)}</option>`).join('')}</select></div>
          <div class="field span2"><label for="ct-msg">${t('ctMsg')}</label><textarea class="input" id="ct-msg" rows="5"></textarea></div>
          <div class="span2">${f('ct-order', t('ctOrder'), 'inputmode="numeric"', false)}</div>
        </div>
        <label class="check"><input type="checkbox" id="ct-ok" required><span>${t('ctConsent')}</span></label><span class="ferr" id="ct-ok-e" hidden>${t('ctFill')}</span>
        <div class="ctform__foot"><button class="btn btn--primary btn--lg" type="submit">${t('ctSend')}</button><span class="ctsafe">${icon('shield', 'ico--sm')}${t('ctSafe')}</span></div>
      </form>
      <aside class="ctside">
        <section class="panel" aria-labelledby="ctq-h"><h2 id="ctq-h">${t('ctQuick')}</h2>
          <ul class="ctlist"><li><a href="tel:+40771147147">${icon('phone', 'ico--sm')}${t('phone')}</a></li><li><a href="tel:+40771148148">${icon('phone', 'ico--sm')}${t('phone2')}</a></li><li><a href="mailto:${t('email')}">${icon('mail', 'ico--sm')}${t('email')}</a></li></ul>
          <a class="btn btn--wa btn--block" href="https://wa.me/40771147147" rel="noopener">${WA_ICON}${t('ctWa')}</a></section>
        <section class="panel" aria-labelledby="cth-h"><h2 id="cth-h">${t('ctHours')}</h2>
          <dl class="hours"><div><dt>${t('ctMonFri')}</dt><dd>09:00–17:00</dd></div><div><dt>${t('ctSat')}</dt><dd>09:00–13:00</dd></div><div><dt>${t('ctSun')}</dt><dd>${t('ctClosed')}</dd></div></dl>
          <p class="muted ctnote">${t('ctHoursNote')}</p></section>
        <section class="panel" aria-labelledby="cts-h"><h2 id="cts-h">${t('ctHq')}</h2>
          <p class="ctaddr">${icon('pin', 'ico--sm')}<span>Str. Alexandria, Nr. 34<br>Vladimirescu, Arad</span></p>
          <a class="arrowlink" href="${MAPS}" rel="noopener">${t('ctDirections')}</a></section>
      </aside>
    </div>
    <div class="wrap">
      <a class="ctmap" href="${MAPS}" rel="noopener" aria-label="${t('ctFindUs')}: Str. Alexandria, Nr. 34, Vladimirescu, Arad">
        <span class="ctmap__roads" aria-hidden="true"></span>
        <span class="ctmap__pin" aria-hidden="true"><img src="${img('favicon.png')}" alt="" width="32" height="32"></span>
        <span class="ctmap__card"><b>${t('ctFindUs')}</b><span>Str. Alexandria, Nr. 34,<br>Vladimirescu, Arad</span><span class="arrowlink">${t('ctDirections')}</span></span>
      </a>
      <div class="ctfaq">
        <a class="panel" href="index.html#finder">${icon('car')}<b>${t('ctF1')}</b><span>${t('ctF1d')}</span></a>
        <a class="panel" href="#ctf-h">${icon('calendar')}<b>${t('ctF2')}</b><span>${t('ctF2d')}</span></a>
        <a class="panel" href="cont.html?panel=orders">${icon('box')}<b>${t('ctF3')}</b><span>${t('ctF3d')}</span></a>
      </div>
      <div class="ctpart"><div><h2>${t('ctPartT')}</h2><p>${t('ctPartL')}</p></div><a class="btn btn--primary btn--lg" href="index.html#request">${t('ctPartBtn')}${icon('right', 'ico--sm')}</a></div>
    </div>`;
}
function validate(form) {
  let first = null;
  qsa('input[required],select[required]', form).forEach(i => {
    if (i.closest('[hidden]')) return;
    const ok = i.type === 'checkbox' ? i.checked : i.type === 'email' ? /^\S+@\S+\.\S+$/.test(i.value) : !!i.value.trim();
    i.setAttribute('aria-invalid', !ok); const er = qs('#' + i.id + '-e'); if (er) { er.hidden = ok; i.setAttribute('aria-describedby', er.id); } if (!ok && !first) first = i;
  });
  if (first) first.focus();
  return !first;
}
function bindContact() {
  const f = qs('[data-ctform]');
  f.addEventListener('submit', e => { e.preventDefault(); if (!validate(f)) return; toast(t('ctSent')); f.reset(); });
}

/* ---------- my account (WooCommerce "Contul meu" + Bonbila panels, as on redesign.bonbila.ro/contul-meu/) ----------
   Demo only: a made-up customer, orders built from the catalogue, everything else in localStorage. */
const ME = { first: 'Andrei', last: 'Popescu', email: 'andrei.popescu@exemplu.ro', tel: '0740 000 000', street: 'Str. Exemplu nr. 10', city: 'Arad', county: 'Arad', zip: '310000' };
const ORDERS = (() => {
  const w = PRODUCTS.filter(p => p.type === 'wipers' && p.fits.length);
  const line = (p, plus = 3) => { const f = p.fits[0], g = findGen(f.make, f.model, f.gen); return { id: p.id, qty: 1, car: genShort(f.make, f.gen), year: (g ? g.from : 2015) + plus }; };
  const mk = (n, d, items) => { const sub = items.reduce((a, l) => a + byId(l.id).price * l.qty, 0), ship = sub >= FREE_SHIP ? 0 : SHIP_COST; return { n, d, items, sub, ship, total: sub + ship }; };
  return [...store.get('bb_orders', []).filter(o => o.items.every(l => byId(l.id))), mk(9122, '2026-11-17', [line(w[0]), line(w[1], 1), line(w[2], 4)]), mk(9121, '2026-11-17', [line(w[3]), line(w[4], 2), line(w[5])]), mk(7894, '2026-11-03', [line(w[6], 5)]), mk(7892, '2026-11-03', [line(w[7])])];
})();
const dShort = d => new Date(d + 'T12:00').toLocaleDateString(LOC, { day: '2-digit', month: '2-digit', year: 'numeric' });
const dLong = d => new Date(d + 'T12:00').toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
const nItems = n => n === 1 ? t('acItem1') : t('acItems', { n });
const AC_NAV = [['dashboard', 'grid', 'acDash'], ['orders', 'box', 'acOrders'], ['vehicles', 'car', 'acCars'], ['favorites', 'heart', 'acFavs'], ['edit-address', 'pin', 'acAddr'], ['returns', 'ret', 'acRet'], ['requests', 'mail', 'acReq'], ['edit-account', 'user', 'acDetails']];
function acHref(panel, q = {}) { return link('cont.html', panel === 'dashboard' ? q : { panel, ...q }); }
function pageAccount() {
  let panel = params.get('panel') || 'dashboard';
  if (panel === 'logout') { store.set('bb_logged', false); panel = 'login'; }
  if (!store.get('bb_logged', true) && panel !== 'lost-password') panel = 'login';
  const order = panel === 'view-order' ? ORDERS.find(o => String(o.n) === params.get('id')) || ORDERS[0] : null;
  const addrType = params.get('addr');
  const h1 = panel === 'login' ? t('account') : panel === 'lost-password' ? t('acLostT') : panel === 'orders' ? t('acH_orders') : panel === 'view-order' ? t('acH_order', { n: order.n }) : panel === 'edit-address' ? t('acH_addr') : panel === 'edit-account' ? t('acH_details') : t('account');
  const cur = panel === 'view-order' ? 'orders' : panel;
  const body = panel === 'login' ? acLogin() : panel === 'lost-password' ? acLost() : (ACP[panel] || ACP.dashboard)({ order, addrType });
  return `<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}${panel === 'dashboard' || panel === 'login' ? `<span aria-current="page">${t('account')}</span>` : `<a href="cont.html">${t('account')}</a>${icon('right')}<span aria-current="page">${esc(h1 === t('account') ? t(AC_NAV.find(x => x[0] === cur)?.[2] || 'account') : h1)}</span>`}</nav>
    <div class="phead"><h1>${esc(h1)}</h1><p>${panel === 'lost-password' ? t('acLostD') : t('acLead')}</p></div>
    ${panel === 'login' || panel === 'lost-password' ? body : `<div class="acgrid">
      <nav class="acnav" aria-label="${t('account')}"><ul>${AC_NAV.map(([k, ic, l]) => `<li><a href="${acHref(k)}" ${k === cur ? 'aria-current="page"' : ''}>${icon(ic, 'ico--sm')}<span>${t(l)}</span></a></li>`).join('')}
        <li class="acnav__out"><a href="${acHref('logout')}">${icon('logout', 'ico--sm')}<span>${t('acLogout')}</span></a></li></ul></nav>
      <div class="acmain" data-acmain>${body}</div></div>`}
  </div>`;
}
const orderRow = (o, short) => `<tr><td><a href="${acHref('view-order', { id: o.n })}">${short ? '#' : t('acNr') + ' '}${o.n}</a></td><td>${short ? dShort(o.d) : dLong(o.d)}</td><td><span class="ostatus">${t('acProcessing')}</span></td><td>${short ? money(o.total) : t('acFor', { p: `<b>${money(o.total)}</b>`, n: nItems(o.items.reduce((a, l) => a + l.qty, 0)) })}</td><td><a class="btn btn--ghost btn--sm" href="${acHref('view-order', { id: o.n })}">${short ? t('acDetailsBtn') : t('acView')}</a></td></tr>`;
const ordersTable = (list, short) => `<div class="tablewrap"><table class="otable"><thead><tr><th scope="col">${t('acThN')}</th><th scope="col">${t('acThDate')}</th><th scope="col">${t('acThStatus')}</th><th scope="col">${t('acThTotal')}</th><th scope="col"><span class="sr-only">${t('acThAct')}</span></th></tr></thead><tbody>${list.map(o => orderRow(o, short)).join('')}</tbody></table></div>`;
const addrBlock = () => `<address>${esc(ME.first + ' ' + ME.last)}<br>${esc(ME.street)}<br>${esc(ME.city)}<br>${esc(ME.county)}<br>${esc(ME.zip)}</address>`;
const orderOpts = () => ORDERS.map(o => `<option value="${o.n}">#${o.n} · ${dShort(o.d)}</option>`).join('');
const myCars = () => store.get('bb_cars', garage ? [garage] : []);
const reqList = (key, empty) => { const l = store.get(key, []); return l.length ? `<ul class="reqlist">${l.map(r => `<li><span>${icon(r.type === 'offer' ? 'search' : key === 'bb_returns' ? 'ret' : 'mail', 'ico--sm')}</span><div><b>${esc(r.title)}</b><small>${esc(r.date)}${r.order ? ' · #' + esc(r.order) : ''}</small><p>${esc(r.msg)}</p></div><span class="ostatus">${t('acReqStatus')}</span></li>`).join('')}</ul>` : `<p class="acempty">${icon('info', 'ico--sm')}${t(empty)}</p>`; };
const ACP = {
  dashboard: () => {
    const o = ORDERS[0], cars = myCars();
    return `<section class="acwelcome panel"><div><small>${t('acYour')}</small><h2>${t('acHello', { n: ME.first })}</h2><p class="muted">${esc(ME.email)}</p></div></section>
    <div class="acduo">
      <section class="panel acgarage" aria-labelledby="acg-h"><small>${t('acGarage')}</small>${cars.length
        ? `<h2 id="acg-h">${t('acGarageSaved')}</h2><div class="acgarage__car">${logo(cars[0].make)}<div><b>${esc(carLabel(cars[0]))}</b><small>${esc(carYears(cars[0]))}</small></div></div><a class="btn btn--primary" href="${link('categorie.html', { vehicle_type: 'wipers', vehicle_make: cars[0].make, vehicle_model: cars[0].model, vehicle_generation: cars[0].slug })}">${t('acSeeFor')}</a>`
        : `<h2 id="acg-h">${t('acPickCar')}</h2><p class="muted">${t('acPickCarD')}</p><a class="btn btn--primary" href="${acHref('vehicles')}">${icon('plus', 'ico--sm')}${t('acAddFirst')}</a>`}</section>
      <section class="panel acactive" aria-labelledby="aca-h"><small>${t('acActive')}</small><h2 id="aca-h">${t('acOrderN', { n: o.n })}</h2><span class="ostatus">${t('acProcessing')}</span>
        <dl class="acdl"><div><dt>${t('acPlaced')}</dt><dd>${dShort(o.d)}</dd></div><div><dt>${t('total')}</dt><dd>${money(o.total)}</dd></div></dl>
        <a class="btn btn--ghost" href="${acHref('view-order', { id: o.n })}">${t('acTrack')}</a></section>
    </div>
    <div class="actiles">
      <a class="panel" href="${acHref('orders')}">${icon('box')}<b>${t('acOrders')}</b><span>${t('acTOrders')}</span><i class="acount">${ORDERS.length}</i></a>
      <a class="panel" href="${acHref('vehicles')}">${icon('car')}<b>${t('acCars')}</b><span>${t('acTCars')}</span></a>
      <a class="panel" href="${acHref('favorites')}">${icon('heart')}<b>${t('acTSaved')}</b><span>${t('acTSavedD')}</span>${wish.length ? `<i class="acount">${wish.length}</i>` : ''}</a>
      <a class="panel" href="${acHref('requests')}">${icon('headset')}<b>${t('acTHelp')}</b><span>${t('acTHelpD')}</span></a>
      <a class="panel" href="${acHref('view-order', { id: o.n })}">${icon('truck')}<b>${t('acTTrack')}</b><span>${t('acTTrackD')}</span></a>
    </div>
    <section class="panel" aria-labelledby="acr-h"><div class="achead"><h2 id="acr-h">${t('acRecent')}</h2><a class="arrowlink" href="${acHref('orders')}">${t('acSeeAll')}</a></div>${ordersTable(ORDERS.slice(0, 3), true)}</section>
    <section aria-labelledby="acs-h"><h2 class="acsub" id="acs-h">${t('acSettings')}</h2><div class="actiles actiles--3">
      <a class="panel" href="${acHref('edit-address')}">${icon('pin')}<b>${t('acAddr')}</b><span>${t('acAddrD')}</span></a>
      <a class="panel" href="${acHref('edit-account')}">${icon('user')}<b>${t('acDetails')}</b><span>${t('acDetailsD')}</span></a>
      <a class="panel" href="${acHref('returns')}">${icon('ret')}<b>${t('acRet')}</b><span>${t('acRetD')}</span></a></div></section>`;
  },
  orders: () => `<p class="notice">${icon('info')}<span><b>${t('acConfirmT')}</b><br>${t('acConfirmD')}</span></p><section class="panel">${ordersTable(ORDERS, false)}</section>`,
  'view-order': ({ order: o }) => `<p class="acline">${t('acOrderLine', { n: `<b>${o.n}</b>`, d: `<b>${dLong(o.d)}</b>`, s: `<b>${t('acProcessing')}</b>` })}</p>
    <section class="panel" aria-labelledby="aco-h"><h2 id="aco-h">${t('acOrderDetails')}</h2>
      <div class="tablewrap"><table class="otable otable--detail"><thead><tr><th scope="col">${t('acProduct')}</th><th scope="col">${t('total')}</th></tr></thead><tbody>
        ${o.items.map(l => { const p = byId(l.id); return `<tr><td><a href="${link('produs.html', { id: p.id })}">${esc(pname(p))}</a> <b>× ${l.qty}</b><dl class="ometa"><div><dt>${t('acCar')}:</dt><dd>${esc(l.car || '—')}</dd></div><div><dt>${t('acYear')}:</dt><dd>${l.year || '—'}</dd></div></dl></td><td>${money(p.price * l.qty)}</td></tr>`; }).join('')}
      </tbody><tfoot><tr><th scope="row">${t('acSub')}:</th><td>${money(o.sub)}</td></tr>${o.disc ? `<tr><th scope="row">${t('couponLine', { c: esc(o.coupon || '') })}:</th><td>−${money(o.disc)}</td></tr>` : ''}<tr><th scope="row">${t('acShip')}:</th><td>${o.ship ? money(o.ship) : t('free')}</td></tr><tr><th scope="row">${t('total')}:</th><td><b>${money(o.total)}</b></td></tr><tr><th scope="row">${t('acPayM')}:</th><td>${t(o.pay || 'pCod')}</td></tr></tfoot></table></div></section>
    <div class="acaddrs"><section class="panel"><h2>${t('acBillAddr')}</h2>${addrBlock()}<p class="muted">${esc(ME.tel)}<br>${esc(ME.email)}</p><p class="muted">${t('acCompanyNo')}</p></section></div>
    <a class="arrowlink" href="${acHref('orders')}">${icon('left', 'ico--sm')} ${t('acBack')}</a>`,
  vehicles: () => {
    const cars = myCars();
    return `<section class="panel"><h2>${t('acCars')}</h2><p class="muted">${t('acCarsLead')}</p>
      ${cars.length ? `<ul class="accars">${cars.map((c, i) => `<li>${logo(c.make)}<div><b>${esc(carLabel(c))}</b><small>${esc(carYears(c))}</small></div><a class="btn btn--ghost btn--sm" href="${link('categorie.html', { vehicle_type: 'wipers', vehicle_make: c.make, vehicle_model: c.model, vehicle_generation: c.slug })}">${t('seeProducts')}</a><button class="iconbtn" type="button" data-rmcar="${i}" aria-label="${t('acRemoveCar')}: ${esc(carLabel(c))}">${icon('trash')}</button></li>`).join('')}</ul>` : ''}
    </section>
    <form class="panel" data-carform novalidate aria-labelledby="acc-h"><h2 id="acc-h">${t('acAddCar')}</h2>
      <div class="grid3 grid3--3">
        <div class="field"><label for="ac-make">${t('acMake')}</label><select class="select" id="ac-make" required><option value="">${t('acMakePh')}</option>${D.brands.map(b => `<option>${esc(b.n)}</option>`).join('')}</select><span class="ferr" id="ac-make-e" hidden>${t('ctFill')}</span></div>
        <div class="field"><label for="ac-model">${t('acModel')}</label><select class="select" id="ac-model" required disabled><option value="">${t('acModelPh')}</option></select><span class="ferr" id="ac-model-e" hidden>${t('ctFill')}</span></div>
        <div class="field"><label for="ac-gen">${t('acGen')}</label><select class="select" id="ac-gen" disabled><option value="">${t('acGenPh')}</option></select></div>
      </div>
      <button class="btn btn--primary" type="submit">${t('acSaveCar')}</button></form>`;
  },
  favorites: () => {
    const list = wish.map(byId).filter(Boolean);
    return `<section class="panel"><h2>${t('acFavs')}</h2><p class="muted">${t('acFavLead')}</p>
      ${list.length ? `<div class="grid acfavs">${list.map(p => card(p, { car: garage })).join('')}</div>` : `<p class="acempty">${icon('heart', 'ico--sm')}${t('acFavEmpty')}</p>`}</section>
    <form class="panel" action="magazin.html" aria-labelledby="acf-h"><h2 id="acf-h">${t('acFavAdd')}</h2>
      <div class="acsearch"><label class="sr-only" for="ac-fq">${t('acFavPh')}</label><input class="input" id="ac-fq" name="q" placeholder="${t('acFavPh')}"><button class="btn btn--primary" type="submit">${icon('search', 'ico--sm')}${t('acFavSearch')}</button></div></form>`;
  },
  'edit-address': ({ addrType }) => addrType ? `<form class="panel" data-addrform novalidate><h2>${t(addrType === 'livrare' ? 'acShipAddr' : 'acBillAddr')}</h2>
      ${addrFields('a_', ME, addrType === 'livrare' ? {} : { contact: true, company: true })}
      <button class="btn btn--primary" type="submit">${t('acSaveAddr')}</button></form>`
    : `<p class="muted">${t('acAddrLead')}</p><div class="acaddrs">${[['facturare', 'acBillAddr'], ['livrare', 'acShipAddr']].map(([k, l]) => `<section class="panel"><div class="achead"><h2>${t(l)}</h2><a class="btn btn--ghost btn--sm" href="${acHref('edit-address', { addr: k })}">${t('acEdit')}</a></div>${addrBlock()}<p class="muted">${t('acCompanyNo')}</p></section>`).join('')}</div>`,
  returns: () => `<section class="panel"><h2>${t('acRet')}</h2><p class="muted">${t('acReqLead')}</p>${reqList('bb_returns', 'acRetEmpty')}</section>
    <form class="panel" data-reqlist="bb_returns" novalidate aria-labelledby="acrn-h"><h2 id="acrn-h">${t('acNew')}</h2>
      <div class="field"><label for="ar-order">${t('acOrderSel')}</label><select class="select" id="ar-order" name="order" required><option value="">${t('acOrderPh')}</option>${orderOpts()}</select><span class="ferr" id="ar-order-e" hidden>${t('ctFill')}</span></div>
      <div class="field"><label for="ar-msg">${t('acMsg')}</label><textarea class="input" id="ar-msg" name="msg" rows="4"></textarea></div>
      <p class="fhelp">${t('acRetNote')}</p><button class="btn btn--primary" type="submit">${t('acSendReq')}</button></form>`,
  requests: () => `<section class="panel"><h2>${t('acReq')}</h2><p class="muted">${t('acReqLead')}</p>${reqList('bb_requests', 'acReqEmpty')}</section>
    <form class="panel" data-reqlist="bb_requests" novalidate aria-labelledby="acqn-h"><h2 id="acqn-h">${t('acNew')}</h2>
      <div class="grid3"><div class="field"><label for="aq-type">${t('acReqType')}</label><select class="select" id="aq-type" name="type"><option value="support">${t('acReqSupport')}</option><option value="offer">${t('acReqOffer')}</option></select></div>
      <div class="field"><label for="aq-order">${t('acOrderSelOpt')}</label><select class="select" id="aq-order" name="order"><option value="">${t('acOrderPh')}</option>${orderOpts()}</select></div></div>
      <div class="field"><label for="aq-msg">${t('acMsg')}</label><textarea class="input" id="aq-msg" name="msg" rows="4"></textarea></div>
      <p class="fhelp">${t('acReqNote')}</p><button class="btn btn--primary" type="submit">${t('acSendReq')}</button></form>`,
  'edit-account': () => {
    const req = '<span class="req" aria-hidden="true">*</span>';
    const f = (id, label, v, attrs = '', help = '') => `<div class="field"><label for="${id}">${label} ${req}</label><input class="input" id="${id}" required value="${esc(v)}" ${attrs} ${help ? `aria-describedby="${id}-h"` : ''}>${help ? `<span class="fhelp" id="${id}-h">${help}</span>` : ''}<span class="ferr" id="${id}-e" hidden>${t('ctFill')}</span></div>`;
    const pw = (id, label) => `<div class="field span2"><label for="${id}">${label}</label><input class="input" id="${id}" type="password" autocomplete="${id === 'ae-pw0' ? 'current-password' : 'new-password'}"></div>`;
    return `<form class="panel" data-accform novalidate><div class="grid3">
      ${f('ae-first', t('coFirst'), ME.first, 'autocomplete="given-name"')}${f('ae-last', t('coLast'), ME.last, 'autocomplete="family-name"')}
      <div class="span2">${f('ae-disp', t('acDisplay'), ME.first + ' ' + ME.last, '', t('acDisplayHelp'))}</div>
      <div class="span2">${f('ae-email', t('coEmail'), ME.email, 'type="email" autocomplete="email"')}</div></div>
      <fieldset class="acpw"><legend>${t('acPwd')}</legend><div class="grid3">${pw('ae-pw0', t('acPwdCur'))}${pw('ae-pw1', t('acPwdNew'))}${pw('ae-pw2', t('acPwdNew2'))}</div></fieldset>
      <button class="btn btn--primary" type="submit">${t('acSave')}</button></form>`;
  },
};
function acLogin() {
  return `<div class="aclogin">
    <form class="panel" data-login novalidate aria-labelledby="acl-h"><h2 id="acl-h">${t('acLogin')}</h2>
      <div class="field"><label for="al-user">${t('acUser')} <span class="req" aria-hidden="true">*</span></label><input class="input" id="al-user" autocomplete="username" required><span class="ferr" id="al-user-e" hidden>${t('ctFill')}</span></div>
      <div class="field"><label for="al-pass">${t('acPass')} <span class="req" aria-hidden="true">*</span></label><input class="input" id="al-pass" type="password" autocomplete="current-password" required><span class="ferr" id="al-pass-e" hidden>${t('ctFill')}</span></div>
      <label class="check"><input type="checkbox"><span>${t('acRemember')}</span></label>
      <button class="btn btn--primary btn--lg" type="submit">${t('acLoginBtn')}</button>
      <a class="link" href="cont.html?panel=lost-password">${t('acLost')}</a>
      <p class="fhelp">${t('acDemoLogin')}</p></form>
    <form class="panel" data-login novalidate aria-labelledby="acr2-h"><h2 id="acr2-h">${t('acRegister')}</h2>
      <div class="field"><label for="ar-email">${t('acRegEmail')} <span class="req" aria-hidden="true">*</span></label><input class="input" id="ar-email" type="email" autocomplete="email" required><span class="ferr" id="ar-email-e" hidden>${t('ctFill')}</span></div>
      <p class="muted">${t('acRegNote')}</p>
      <p class="muted">${t('acRegPriv', { p: `<a class="link" href="info.html?p=privacy">${t('acPriv')}</a>` })}</p>
      <button class="btn btn--ghost btn--lg" type="submit">${t('acRegBtn')}</button></form>
  </div>`;
}
const acLost = () => `<div class="aclogin aclogin--one"><form class="panel" data-lost novalidate aria-label="${t('acLostT')}">
    <div class="field"><label for="alp-email">${t('acRegEmail')} <span class="req" aria-hidden="true">*</span></label><input class="input" id="alp-email" type="email" autocomplete="email" inputmode="email" required><span class="ferr" id="alp-email-e" hidden>${t('ctFill')}</span></div>
    <button class="btn btn--primary btn--lg" type="submit">${t('acLostBtn')}</button>
    <a class="link" href="cont.html">${icon('left', 'ico--sm')} ${t('acBackLogin')}</a></form></div>`;
function bindAccount() {
  const main = qs('#main');
  main.addEventListener('submit', e => {
    const f = e.target;
    if (f.matches('[data-login]')) { e.preventDefault(); if (!validate(f)) return; store.set('bb_logged', true); location.href = 'cont.html'; }
    else if (f.matches('[data-lost]')) { e.preventDefault(); if (!validate(f)) return; const em = qs('#alp-email', f).value; f.innerHTML = `<span class="success__ico">${icon('check')}</span><h2 tabindex="-1">${t('acLostSent')}</h2><p class="muted">${t('acLostDone', { e: `<b>${esc(em)}</b>` })}</p><a class="btn btn--ghost" href="cont.html">${icon('left', 'ico--sm')} ${t('acBackLogin')}</a>`; qs('h2', f).focus(); }
    else if (f.matches('[data-accform]')) { e.preventDefault(); if (validate(f)) toast(t('acSaved')); }
    else if (f.matches('[data-addrform]')) { e.preventDefault(); if (validate(f)) toast(t('acAddrSaved')); }
    else if (f.matches('[data-reqlist]')) {
      e.preventDefault(); if (!validate(f)) return;
      const key = f.dataset.reqlist, ty = f.elements.type ? f.elements.type.value : 'return';
      const title = key === 'bb_returns' ? t('acRet') : ty === 'offer' ? t('acReqOffer') : t('acReqSupport');
      store.set(key, [{ type: ty, title, order: f.elements.order.value, msg: f.elements.msg.value.trim(), date: dShort(new Date().toISOString().slice(0, 10)) }, ...store.get(key, [])]);
      toast(t('acReqSent')); location.reload();
    }
    else if (f.matches('[data-carform]')) {
      e.preventDefault(); if (!validate(f)) return;
      const make = qs('#ac-make').value, model = qs('#ac-model').value, slug = qs('#ac-gen').value;
      const g = slug ? findGen(make, model, slug) : null, [ya, yb] = modelYears(make, model);
      const car = { make, model, gen: g ? g.name : null, slug: g ? g.slug : null, from: g ? g.from : ya, to: g ? g.to : (yb >= YEAR_NOW ? null : yb), type: 'wipers' };
      store.set('bb_cars', [car, ...myCars().filter(c => carLabel(c) !== carLabel(car))]); saveGarage(car); toast(t('acCarSaved'), 'car'); location.reload();
    }
  });
  const pj = qs('[data-pj]'); pj && pj.addEventListener('change', () => { qs('[data-company]').hidden = !pj.checked; });
  const mk = qs('#ac-make'), md = qs('#ac-model'), gn = qs('#ac-gen');
  if (mk) {
    mk.addEventListener('change', () => { const ms = mk.value ? modelsFor(mk.value, 'wipers') : []; md.innerHTML = `<option value="">${t('acModelPh')}</option>` + ms.map(m => `<option>${esc(m)}</option>`).join(''); md.disabled = !ms.length; gn.innerHTML = `<option value="">${t('acGenPh')}</option>`; gn.disabled = true; });
    md.addEventListener('change', () => { const gs = D.gens[mk.value + '|' + md.value] || []; gn.innerHTML = `<option value="">${gs.length ? t('acGenPh') : t('acNoGen')}</option>` + gs.map(g => `<option value="${esc(g.slug)}">${esc(g.name)} (${yearsLabel(g.from, g.to)})</option>`).join(''); gn.disabled = !gs.length; });
  }
  main.addEventListener('click', e => { const b = e.target.closest('[data-rmcar]'); if (!b) return; const l = myCars(); l.splice(+b.dataset.rmcar, 1); store.set('bb_cars', l); location.reload(); });
}

/* ---------- info pages (Despre noi, livrare, plată, retur, confidențialitate, termeni, cookies): info.html?p= ---------- */
const CONTENT = (window.BB_CONTENT || {})[LANG] || (window.BB_CONTENT || {}).ro || {};
const INFO_NAV = [['about', 'info'], ['shipping', 'truck'], ['payment', 'card'], ['returns', 'ret'], ['privacy', 'shield'], ['terms', 'doc'], ['cookies', 'gear']];
const LEGAL = ['privacy', 'terms', 'cookies'];
const proseSections = secs => secs.map(s => `<section><h2>${esc(s.h)}</h2>${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${s.tip ? `<p class="tipbox">${icon('sparkle', 'ico--sm')}<span><b>${t('gTip')}:</b> ${esc(s.tip)}</span></p>` : ''}</section>`).join('');
const askBox = () => `<aside class="askbox"><div><h2>${t('infoAsk')}</h2><p>${t('infoAskD')}</p></div><div class="askbox__btns"><a class="btn btn--primary" href="tel:+40771147147">${icon('phone', 'ico--sm')}${t('phone')}</a><a class="btn btn--ghost" href="https://wa.me/40771147147" rel="noopener">WhatsApp</a><a class="btn btn--ghost" href="contact.html">${t('navContact')}</a></div></aside>`;
function pageInfo() {
  const info = CONTENT.info || {};
  const k = info[params.get('p')] ? params.get('p') : 'about', P = info[k];
  if (!P) return `<div class="wrap"><div class="empty mt16"><p>${t('navContact')}</p></div></div>`;
  document.title = `${P.title} – Bonbila Auto`;
  return `<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<a href="info.html">${t('footInfo')}</a>${icon('right')}<span aria-current="page">${esc(P.title)}</span></nav>
    <div class="phead"><h1>${esc(P.title)}</h1><p>${esc(P.lead)}</p></div>
    <div class="acgrid infogrid">
      <nav class="acnav" aria-label="${t('footInfo')}"><ul>${INFO_NAV.map(([x, ic]) => info[x] ? `<li><a href="${link('info.html', { p: x })}" ${x === k ? 'aria-current="page"' : ''}>${icon(ic, 'ico--sm')}<span>${esc(info[x].title)}</span></a></li>` : '').join('')}</ul></nav>
      <article class="prose panel">
        ${LEGAL.includes(k) ? `<p class="proto">${icon('info')}<span>${t('infoDraft')}</span></p>` : ''}
        ${proseSections(P.sections || [])}
        ${k === 'returns' ? `<p class="prose__cta"><a class="btn btn--primary" href="cont.html?panel=returns">${icon('ret', 'ico--sm')}${t('infoRetCta')}</a></p>` : ''}
        ${k === 'cookies' ? `<p class="prose__cta"><button class="btn btn--ghost" type="button" data-ckopen>${icon('gear', 'ico--sm')}${t('ckSettings')}</button></p>` : ''}
      </article>
    </div>
    ${askBox()}
  </div>`;
}

/* ---------- guides: ghiduri.html lists them, ghiduri.html?g=g1 opens one ---------- */
const GUIDE_IMG = { g1: 'bec-halogen-h7-v1', g2: 'stergatoare-auto-v1', g3: 'bec-led-h7-v1' };
const guideTitle = k => (CONTENT.guides && CONTENT.guides[k] && CONTENT.guides[k].title) || t(k);
const guideMeta = k => { const G = CONTENT.guides && CONTENT.guides[k]; return G ? `${G.cat === 'wipers' ? t('wipersTitle') : t('bulbsTitle')} · ${t('gMin', { n: G.minutes })}` : t(k + 'm'); };
const guideCard = (k, big) => `<a class="guide${big ? ' guide--big' : ''}" href="${link('ghiduri.html', { g: k })}"><span class="guide__img"><img src="${img('cat/' + GUIDE_IMG[k] + '.webp')}" alt="" loading="lazy" width="720" height="480"></span><div><h3>${esc(guideTitle(k))}</h3><small>${esc(guideMeta(k))}</small>${big && CONTENT.guides && CONTENT.guides[k] ? `<p>${esc(CONTENT.guides[k].lead)}</p>` : ''}</div></a>`;
function pageGuides() {
  const G = CONTENT.guides || {}, k = params.get('g');
  if (!k || !G[k]) {
    document.title = `${t('guidesTitle')} – Bonbila Auto`;
    return `<div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<span aria-current="page">${t('guidesTitle')}</span></nav>
      <div class="phead"><h1>${t('guidesTitle')}</h1><p>${t('guidesLead')}</p></div>
      <div class="guides guides--page">${Object.keys(GUIDE_IMG).map(x => guideCard(x, true)).join('')}</div>
      ${askBox()}
    </div>`;
  }
  const A = G[k], type = A.cat === 'wipers' ? 'wipers' : 'bulbs';
  document.title = `${A.title} – Bonbila Auto`;
  const rel = PRODUCTS.filter(p => p.type === type).slice(0, 4);
  return `<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<a href="ghiduri.html">${t('guidesTitle')}</a>${icon('right')}<span aria-current="page">${esc(A.title)}</span></nav>
    <article class="gart">
      <header class="gart__head"><div><p class="gart__meta">${icon('book', 'ico--sm')}${esc(guideMeta(k))}</p><h1>${esc(A.title)}</h1><p class="gart__lead">${esc(A.lead)}</p></div>
        <span class="gart__img"><img src="${img('cat/' + GUIDE_IMG[k] + '.webp')}" alt="" width="720" height="480"></span></header>
      <div class="gart__body">
        <div class="prose">${proseSections(A.sections || [])}</div>
        <aside class="gcta panel"><span class="gcta__ico">${icon(type === 'wipers' ? 'wiper' : 'bulb')}</span><h2>${t(type === 'wipers' ? 'gCtaWipers' : 'gCtaBulbs')}</h2><p>${t('gCtaD')}</p>
          <a class="btn btn--primary btn--block" href="${link('masini.html', { vehicle_type: type })}">${icon('car', 'ico--sm')}${t('chooseCar')}</a>
          <a class="btn btn--ghost btn--block" href="${link('categorie.html', { vehicle_type: type })}">${t(type === 'wipers' ? 'wipersTitle' : 'bulbsTitle')}</a></aside>
      </div>
    </article>
    <section class="gmore" aria-labelledby="grel-h"><div class="shead"><div><h2 id="grel-h">${t('gRelated')}</h2></div><a class="arrowlink" href="${link('categorie.html', { vehicle_type: type })}">${t('gSeeAll')}</a></div>
      <div class="grid">${rel.map(p => card(p, { car: garage })).join('')}</div></section>
    <section class="gmore" aria-labelledby="gmore-h"><div class="shead"><div><h2 id="gmore-h">${t('gMore')}</h2></div><a class="arrowlink" href="ghiduri.html">${t('guidesAll')}</a></div>
      <div class="guides">${Object.keys(GUIDE_IMG).filter(x => x !== k).map(x => guideCard(x)).join('')}</div></section>
  </div>`;
}

/* ---------- sunshade page: parasolar.html (price, sizes and launch date come from Bonbila; until then "notify me") ---------- */
function pageSun() {
  const S = CONTENT.sun;
  document.title = `${t('v2SunName')} – Bonbila Auto`;
  if (!S) return '';
  const FIC = ['sun', 'car', 'lock'];
  return `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">${t('home')}</a>${icon('right')}<span aria-current="page">${t('v2SunName')}</span></nav></div>
    ${V2 ? sunBanner(true) : `<div class="wrap"><div class="phead"><h1>${t('v2SunTitle')}</h1><p>${t('v2SunLead')}</p><p class="mt16"><a class="btn btn--primary btn--lg" href="#notify">${t('sunNotifyCta')}</a></p></div></div>`}
    <div class="wrap sunpg">
      <section aria-labelledby="sunf-h"><div class="shead"><div><h2 id="sunf-h">${t('sunWhy')}</h2><p>${esc(S.lead)}</p></div></div>
        <div class="sunf">${S.features.map((f, i) => `<article class="panel"><span class="sunf__ico">${icon(FIC[i] || 'check')}</span><h3>${esc(f.h)}</h3><p>${esc(f.p)}</p></article>`).join('')}</div></section>
      <section aria-labelledby="suns-h"><div class="shead"><div><h2 id="suns-h">${t('v2SunHow')}</h2></div></div>
        <ol class="sunsteps">${S.steps.map((x, i) => `<li class="panel"><span class="sunsteps__n">${i + 1}</span><p>${esc(x)}</p></li>`).join('')}</ol></section>
      <div class="sungrid">
        <section class="panel sunfit" aria-labelledby="sunfit-h"><h2 id="sunfit-h">${esc(S.fit.h)}</h2><p>${esc(S.fit.p)}</p>
          <div class="askbox__btns"><a class="btn btn--ghost" href="https://wa.me/40771147147" rel="noopener">WhatsApp</a><a class="btn btn--ghost" href="tel:+40771147147">${icon('phone', 'ico--sm')}${t('phone')}</a></div></section>
        <section class="panel notify" id="notify" aria-labelledby="notify-h" data-notify>
          <h2 id="notify-h">${esc(S.notify.h)}</h2><p>${esc(S.notify.p)}</p>
          <form class="notify__form" novalidate data-notifyform><div class="field"><label for="nt-email">${esc(S.notify.label)} <span class="req" aria-hidden="true">*</span></label><input class="input" id="nt-email" type="email" autocomplete="email" inputmode="email" required><span class="ferr" id="nt-email-e" hidden>${t('ctFill')}</span></div>
            <button class="btn btn--primary btn--lg btn--block" type="submit">${icon('mail', 'ico--sm')}${esc(S.notify.button)}</button>
            <p class="fhelp">${esc(S.notify.privacy)} <a class="link" href="${link('info.html', { p: 'privacy' })}">${t('fPrivacy')}</a></p></form>
        </section>
      </div>
      <section class="faq" aria-labelledby="faq-h"><h2 id="faq-h">${t('sunFaqH')}</h2>
        ${S.faq.map(f => `<details class="faq__i"><summary>${esc(f.q)}${icon('down', 'ico--sm')}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>
    </div>`;
}
function bindSunPage() {
  bindSun();
  const f = qs('[data-notifyform]'); if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault(); if (!validate(f)) return;
    const box = qs('[data-notify]');
    box.innerHTML = `<span class="success__ico">${icon('check')}</span><h2 tabindex="-1">${esc(CONTENT.sun.notify.done)}</h2><p class="muted">${esc(qs('#nt-email', f).value)}</p>`;
    qs('h2', box).focus();
  });
}

/* ---------- cookie consent (necessary / all); "Setări cookies" in the footer opens it again ---------- */
function cookieBar() {
  if (qs('[data-ck]')) return;
  const el = document.createElement('div');
  el.className = 'ck'; el.dataset.ck = ''; el.setAttribute('role', 'region'); el.setAttribute('aria-label', t('ckT'));
  el.innerHTML = `<div class="ck__t"><b>${t('ckT')}</b><p>${t('ckD')} <a class="link" href="${link('info.html', { p: 'cookies' })}">${t('ckMore')}</a></p></div>
    <div class="ck__btns"><button class="btn btn--ghost btn--sm" type="button" data-ckset="necessary">${t('ckNec')}</button><button class="btn btn--primary btn--sm" type="button" data-ckset="all">${t('ckAll')}</button></div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-on'));
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-ckset]'); if (!b) return;
    store.set('bb_ck', b.dataset.ckset); el.classList.remove('is-on'); setTimeout(() => el.remove(), 300);
    toast(t('ckSaved'), 'check');
  });
}

/* ======================================================================
   boot
   ====================================================================== */
const PAGES = { home: [pageHome, bindHome], category: [pageCategory, bindCategory], shop: [pageCategory, bindCategory], masini: [pageMasini, bindMasini], product: [pageProduct, bindProduct], cart: [pageCart, bindCart], checkout: [pageCheckout, bindCheckout], contact: [pageContact, bindContact], account: [pageAccount, bindAccount], info: [pageInfo, () => {}], guides: [pageGuides, () => {}], sun: [pageSun, bindSunPage] };
const [render, bind] = PAGES[PAGE] || PAGES.home;
const app = qs('#app');
app.innerHTML = header() + `<main id="main" tabindex="-1">${render()}</main>` + footer();
bind();
bindSearch();
bindHeader();
// the WhatsApp label greets for a few seconds, then folds into the round button (it comes back on hover or focus) so it never sits on page content
{ const wa = qs('.wa'); if (wa) setTimeout(() => wa.classList.add('is-min'), 7000); }
updateCartUI();
if (!store.get('bb_ck', null)) setTimeout(cookieBar, 900);

// global delegation: wishlist, add-to-cart, garage clear, drawer
document.addEventListener('click', e => {
  const fav = e.target.closest('[data-fav]');
  if (fav) { const id = +fav.dataset.fav; wish = wished(id) ? wish.filter(x => x !== id) : [...wish, id]; store.set('bb_wish', wish); qsa(`[data-fav="${id}"]`).forEach(b => b.setAttribute('aria-pressed', wished(id))); toast(wished(id) ? t('toastFav') : t('toastUnfav'), 'heart'); return; }
  const add = e.target.closest('[data-add]');
  if (add) { handleAdd(+add.dataset.add, 1, add); return; }
  if (e.target.closest('[data-cleargarage]')) { saveGarage(null); refreshGarage(); return; }
  if (e.target.closest('[data-ckopen]')) { cookieBar(); return; }
});
})();
