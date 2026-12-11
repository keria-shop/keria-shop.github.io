import { init, enabled, bump, bumpSrc, source, pixel, errText } from './fb.js';

const C = window.KERIA, $ = id => document.getElementById(id);
const ALL = [...C.PRODUCTS, C.BUNDLE], find = id => ALL.find(p => p.id === id);
const r2 = n => Math.round(n * 100) / 100;
const fmt = n => r2(n) + ' ₾';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATUS = { new: 'ახალი', confirmed: 'დადასტურებული', shipped: 'გზაშია', delivered: 'ჩაბარებული', cancelled: 'გაუქმებული' };
const SRC = source();
let F = null, user = null, profile = null;

// ---------------- static content ----------------
$('grid').innerHTML = C.PRODUCTS.map(p => `
  <article class="card reveal">
    <div class="img" data-open="${p.id}"><img src="${p.imgs[0]}" alt="${esc(p.name)}" loading="lazy"><span class="tag">${p.tag}</span><span class="peek">📷 ${p.imgs.length} ფოტო</span></div>
    <div class="body">
      <h3 data-open="${p.id}">${p.name}</h3>
      <ul>${p.points.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul>
      <button class="more" data-open="${p.id}">დეტალები და ფოტოები →</button>
      <div class="row"><div class="price">${fmt(p.price)}${p.note ? `<small>${p.note}</small>` : ''}</div>
      <button class="btn" data-add="${p.id}">კალათაში +</button></div>
    </div>
  </article>`).join('');
$('bundleOld').textContent = fmt(C.PRODUCTS.reduce((s, p) => s + p.price, 0));
$('city').innerHTML = Object.keys(C.DELIVERY).map(c => `<option>${c}</option>`).join('');
$('yr').textContent = new Date().getFullYear();
const wa = 'https://wa.me/' + C.WHATSAPP;
$('waFab').href = $('footWa').href = wa;
$('footPhone').textContent = '+' + C.WHATSAPP.replace(/^(\d{3})(\d{3})(\d{2})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5');
const mqItems = ['💵 გადახდა <b>მიღებისას</b>', '❄️ ზამთრის ნაკრები <b>−15%</b>', '🔍 <b>შემოწმებული</b> ხარისხი', '🚚 მიტანა <b>მთელ საქართველოში</b>', '💬 მხარდაჭერა <b>WhatsApp-ით</b>'];
$('mq').innerHTML = [...mqItems, ...mqItems].map(x => `<span>${x}</span>`).join('');
$('mq').parentElement.innerHTML += $('mq').outerHTML.replace('id="mq"', '');

// ---------------- cart ----------------
const cart = (() => { try { return JSON.parse(localStorage.getItem('keria_cart')) || {}; } catch { return {}; } })();
for (const id in cart) if (!find(id)) delete cart[id];
const lineTotal = (id, q) => id === 'ear' ? Math.floor(q / 2) * C.EAR_PAIR_PRICE + (q % 2) * find('ear').price : find(id).price * q;
const subtotal = () => r2(Object.entries(cart).reduce((s, [id, q]) => s + lineTotal(id, q), 0));
const delivery = () => !Object.keys(cart).length || cart.bundle ? 0 : (C.DELIVERY[$('city').value] ?? 10);
const save = () => { localStorage.setItem('keria_cart', JSON.stringify(cart)); render(); };

function add(id, btn) {
  cart[id] = Math.min(20, (cart[id] || 0) + 1); save();
  fly(find(id).imgs[0], btn); toast('✓ დაემატა: ' + find(id).name);
  bump('c'); pixel('AddToCart', { content_ids: [id], value: find(id).price, currency: 'GEL' }); F?.logEvent('add_to_cart', { item_id: id });
}
function setQty(id, d) { cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; save(); }
function render() {
  const ids = Object.keys(cart);
  $('lines').innerHTML = ids.length ? ids.map(id => `<div class="line"><img src="${find(id).imgs[0]}" alt="">
      <div class="n">${find(id).name}<br><b>${fmt(lineTotal(id, cart[id]))}</b></div>
      <div class="qty"><button type="button" data-qty="${id}" data-d="-1" aria-label="მოკლება">−</button><span>${cart[id]}</span><button type="button" data-qty="${id}" data-d="1" aria-label="მომატება">+</button></div></div>`).join('')
    : '<div class="empty">❄️ კალათა ჯერ ცარიელია<br><a href="#products" style="color:var(--fire);font-weight:700">აირჩიე პროდუქტი →</a></div>';
  const d = delivery();
  $('sum').innerHTML = ids.length ? `<div><span>პროდუქტები</span><span>${fmt(subtotal())}</span></div>
    <div><span>მიტანა (${$('city').value})</span><span>${d ? fmt(d) : 'უფასო'}</span></div>
    <div class="tot"><span>სულ</span><span>${fmt(subtotal() + d)}</span></div>` : '';
  const n = Object.values(cart).reduce((a, b) => a + b, 0), c = $('count');
  c.textContent = n; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
$('city').addEventListener('change', render);
render();

// ---------------- global click delegation ----------------
document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-open],[data-qty],[data-close],[data-act]');
  if (!t) return;
  if (t.dataset.add) add(t.dataset.add, t);
  else if (t.dataset.open) openP(t.dataset.open);
  else if (t.dataset.qty) setQty(t.dataset.qty, +t.dataset.d);
  else if ('close' in t.dataset) closeAll();
  else if (t.dataset.act) ACT[t.dataset.act]?.(t);
});
$('ov').addEventListener('click', closeAll);
addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAll();
  if ($('sheet').classList.contains('on')) { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }
});
function lock(on) { document.documentElement.style.overflow = on ? 'hidden' : ''; }
function closeAll() { ['sheet', 'acct', 'done', 'ov'].forEach(id => $(id).classList.remove('on')); lock(false); }
function openModal(id) { closeAll(); $('ov').classList.add('on'); $(id).classList.add('on'); lock(true); }

// ---------------- product sheet + gallery ----------------
let cur = null, idx = 0;
function openP(id) {
  cur = find(id); idx = 0;
  $('track').innerHTML = cur.imgs.map(u => `<img src="${u}" alt="${esc(cur.name)}" draggable="false">`).join('');
  $('dots').innerHTML = cur.imgs.map((_, i) => `<i data-i="${i}"></i>`).join('');
  $('thumbs').innerHTML = cur.imgs.map((u, i) => `<img src="${u}" alt="" data-i="${i}">`).join('');
  const multi = cur.imgs.length > 1;
  ['prev', 'next', 'dots', 'thumbs'].forEach(k => $(k).style.display = multi ? '' : 'none');
  $('sbody').innerHTML = `<h3>${cur.name}</h3><p>${cur.desc}</p><ul>${cur.points.map(x => `<li>${x}</li>`).join('')}</ul>
    <div class="row"><div class="price">${fmt(cur.price)}${cur.note ? `<small>${cur.note}</small>` : ''}</div>
    <button class="btn" data-add="${cur.id}">კალათაში +</button></div>`;
  show(0); openModal('sheet'); $('sheet').scrollTop = 0;
  bump('pv_' + id); pixel('ViewContent', { content_ids: [id], value: cur.price, currency: 'GEL' }); F?.logEvent('view_item', { item_id: id });
}
function show(i) {
  const n = cur.imgs.length; idx = (i + n) % n;
  $('track').style.transform = `translateX(${-idx * 100}%)`;
  [...$('dots').children].forEach((d, k) => d.classList.toggle('on', k === idx));
  [...$('thumbs').children].forEach((d, k) => d.classList.toggle('on', k === idx));
}
const go = d => show(idx + d);
$('prev').onclick = () => go(-1); $('next').onclick = () => go(1);
$('dots').onclick = $('thumbs').onclick = e => { if (e.target.dataset.i) show(+e.target.dataset.i); };
(() => { // swipe photos (touch + mouse)
  const sl = $('slider'), tr = $('track'); let x0 = null, dx = 0;
  const start = x => { if (cur.imgs.length < 2) return; x0 = x; dx = 0; tr.style.transition = 'none'; };
  const move = x => { if (x0 === null) return; dx = x - x0; tr.style.transform = `translateX(calc(${-idx * 100}% + ${dx}px))`; };
  const end = () => { if (x0 === null) return; tr.style.transition = ''; x0 = null; Math.abs(dx) > 50 ? go(dx < 0 ? 1 : -1) : show(idx); };
  sl.addEventListener('touchstart', e => start(e.touches[0].clientX), { passive: true });
  sl.addEventListener('touchmove', e => move(e.touches[0].clientX), { passive: true });
  sl.addEventListener('touchend', end);
  sl.addEventListener('mousedown', e => { if (e.target.closest('button,.dots')) return; e.preventDefault(); start(e.clientX); });
  addEventListener('mousemove', e => move(e.clientX)); addEventListener('mouseup', end);
  let y0 = null; // pull the sheet down to close
  $('sheet').querySelector('.grab').addEventListener('touchstart', e => y0 = e.touches[0].clientY, { passive: true });
  addEventListener('touchend', e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 70) closeAll(); y0 = null; });
})();

// ---------------- checkout ----------------
const normPhone = v => { let d = v.replace(/\D/g, ''); if (d.startsWith('995')) d = d.slice(3); return d; };
$('orderForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!Object.keys(cart).length) { toast('კალათა ცარიელია'); location.hash = 'products'; return; }
  const v = id => $(id).value.trim(), phone = normPhone(v('phone'));
  const bad = { name: v('name').length < 2, phone: !/^5\d{8}$/.test(phone), addr: v('addr').length < 5 };
  Object.entries(bad).forEach(([k, b]) => $(k).parentElement.classList.toggle('bad', b));
  if (bad.name || bad.phone || bad.addr) return toast(bad.phone ? 'ტელეფონი: 9 ციფრი, იწყება 5-ით' : 'შეავსეთ სახელი და მისამართი');
  const btn = $('orderBtn'); btn.disabled = true; btn.innerHTML = '<i class="spin"></i> იგზავნება...';
  const items = Object.entries(cart).map(([id, q]) => ({ id, q, sum: r2(lineTotal(id, q)) }));
  const total = r2(subtotal() + delivery());
  let oid = '';
  if (F) {
    try {
      const ref = await F.addDoc(F.collection(F.db, 'orders'), {
        items, total, delivery: delivery(), name: v('name'), phone: '+995' + phone, city: v('city'), addr: v('addr'),
        uid: user?.uid ?? null, email: user?.email ?? null, source: SRC, status: 'new', createdAt: F.serverTimestamp() });
      oid = ref.id.slice(0, 6).toUpperCase();
    } catch (err) { console.warn('order save failed', err); }
  }
  bump('o'); bumpSrc(SRC, 'o');
  pixel('Purchase', { value: total, currency: 'GEL', contents: items.map(i => ({ id: i.id, quantity: i.q })) });
  F?.logEvent('purchase', { value: total, currency: 'GEL' });
  const msg = [`ახალი შეკვეთა — Keria${oid ? ' #' + oid : ''}`, ...items.map(i => `• ${find(i.id).name} × ${i.q} = ${fmt(i.sum)}`),
    `მიტანა: ${delivery() ? fmt(delivery()) : 'უფასო'}`, 'სულ: ' + fmt(total), '', 'სახელი: ' + v('name'), 'ტელ: +995' + phone, 'ქალაქი: ' + v('city'), 'მისამართი: ' + v('addr')].join('\n');
  $('doneBody').innerHTML = `<div class="big">🎉</div><h3>შეკვეთა მიღებულია!</h3>
    ${oid ? `<div class="oid">#${oid}</div>` : '<p class="sub" style="margin:8px 0 14px">მადლობა!</p>'}
    <p class="sub">დასადასტურებლად მოგვწერე WhatsApp-ზე — შეტყობინება უკვე მზადაა.</p>
    <a class="btn wa block" style="margin-top:16px" target="_blank" rel="noopener" href="${wa}?text=${encodeURIComponent(msg)}">💬 გაგზავნა WhatsApp-ით</a>
    ${user ? '<button class="linkbtn" data-act="profile">ჩემი შეკვეთები →</button>' : ''}`;
  for (const k in cart) delete cart[k]; save();
  btn.disabled = false; btn.textContent = 'შეკვეთის გაფორმება';
  openModal('done'); snowBurst();
});

// ---------------- account (Firebase) ----------------
const ACT = {
  login: () => authView('login'), register: () => authView('register'), reset: () => authView('reset'),
  profile: () => profileView(),
  logout: async () => { await F.signOut(F.auth); closeAll(); toast('გამოხვედი ანგარიშიდან'); },
  verify: async t => { try { await F.sendEmailVerification(user); t.textContent = '✓ გაიგზავნა'; t.disabled = true; } catch (e) { toast(errText(e)); } },
};
$('acctBtn').onclick = () => user ? profileView() : authView('login');

function authView(mode) {
  const T = { login: 'შესვლა', register: 'რეგისტრაცია', reset: 'პაროლის აღდგენა' };
  $('acctBody').innerHTML = `<h3>${mode === 'reset' ? T.reset : 'ანგარიში'}</h3>
    <p class="sub">${mode === 'reset' ? 'მიუთითე ელ-ფოსტა და გამოგიგზავნით აღდგენის ბმულს.' : 'ნახე შეკვეთების ისტორია და სტატუსი.'}</p>
    ${mode !== 'reset' ? `<div class="tabs"><button class="${mode === 'login' ? 'on' : ''}" data-act="login">შესვლა</button><button class="${mode === 'register' ? 'on' : ''}" data-act="register">რეგისტრაცია</button></div>` : ''}
    <form id="authForm" novalidate>
      ${mode === 'register' ? `<div class="field"><input id="aName" placeholder=" " autocomplete="name" maxlength="80"><label>სახელი</label></div>
        <div class="field"><input id="aPhone" type="tel" placeholder=" " autocomplete="tel" maxlength="20"><label>ტელეფონი</label></div>` : ''}
      <div class="field"><input id="aEmail" type="email" placeholder=" " autocomplete="email"><label>ელ-ფოსტა</label></div>
      ${mode !== 'reset' ? `<div class="field"><input id="aPass" type="password" placeholder=" " autocomplete="${mode === 'login' ? 'current' : 'new'}-password"><label>პაროლი${mode === 'register' ? ' (მინ. 6 სიმბოლო)' : ''}</label></div>` : ''}
      <button class="btn block" style="margin-top:18px" type="submit">${T[mode]}</button>
      <div class="msg" id="aMsg"></div>
    </form>
    ${mode === 'login' ? '<button class="linkbtn" data-act="reset">დაგავიწყდა პაროლი?</button>' : ''}
    ${mode === 'reset' ? '<button class="linkbtn" data-act="login">← შესვლაზე დაბრუნება</button>' : ''}`;
  if (!$('acct').classList.contains('on')) openModal('acct');
  $('authForm').onsubmit = async e => {
    e.preventDefault();
    const m = $('aMsg'), b = e.target.querySelector('button[type=submit]'), em = $('aEmail').value.trim();
    m.className = 'msg'; m.textContent = ''; b.disabled = true;
    try {
      if (mode === 'login') { await F.signInWithEmailAndPassword(F.auth, em, $('aPass').value); closeAll(); toast('მოგესალმებით! 👋'); }
      if (mode === 'reset') { await F.sendPasswordResetEmail(F.auth, em); m.className = 'msg ok'; m.textContent = '✓ ბმული გაიგზავნა ' + em + '-ზე (შეამოწმე Spam-იც)'; }
      if (mode === 'register') {
        const name = $('aName').value.trim(); if (name.length < 2) throw { message: 'მიუთითე სახელი' };
        const cr = await F.createUserWithEmailAndPassword(F.auth, em, $('aPass').value);
        await F.updateProfile(cr.user, { displayName: name });
        await F.setDoc(F.doc(F.db, 'users', cr.user.uid), { name, phone: $('aPhone').value.trim().slice(0, 20), email: em, createdAt: F.serverTimestamp() });
        await F.sendEmailVerification(cr.user);
        profile = { name }; updateAcctBtn();
        m.className = 'msg ok'; m.textContent = '✓ ანგარიში შეიქმნა! დადასტურების ბმული გამოგიგზავნეთ ელ-ფოსტაზე.';
        setTimeout(profileView, 1600);
      }
    } catch (err) { m.className = 'msg err'; m.textContent = err.code ? errText(err) : err.message; }
    b.disabled = false;
  };
}

async function profileView() {
  $('acctBody').innerHTML = `<h3>გამარჯობა, ${esc(profile?.name || user.displayName || '')} 👋</h3><p class="sub">${esc(user.email)}</p>
    ${user.emailVerified ? '' : '<div class="warnbox">ელ-ფოსტა დასადასტურებელია. <button class="linkbtn" style="margin:0" data-act="verify">ბმულის ხელახლა გაგზავნა</button></div>'}
    <h4 style="color:var(--navy);margin-top:14px">ჩემი შეკვეთები</h4><div class="olist" id="olist"><div class="empty">იტვირთება...</div></div>
    <button class="btn line block" style="margin-top:18px" data-act="logout">გასვლა</button>`;
  if (!$('acct').classList.contains('on')) openModal('acct');
  try {
    const snap = await F.getDocs(F.query(F.collection(F.db, 'orders'), F.where('uid', '==', user.uid)));
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    $('olist').innerHTML = list.length ? list.map(o => `<div class="oitem"><div class="top"><span>#${o.id.slice(0, 6).toUpperCase()}</span><span>${fmt(o.total)}</span></div>
      <div style="color:var(--muted);margin:4px 0 6px">${o.createdAt ? o.createdAt.toDate().toLocaleDateString('ka-GE') : ''} · ${o.items.map(i => (find(i.id)?.name || i.id) + ' ×' + i.q).join(', ')}</div>
      <span class="badge ${o.status}">${STATUS[o.status] || o.status}</span></div>`).join('') : '<div class="empty">ჯერ შეკვეთა არ გაქვს</div>';
  } catch (e) { $('olist').innerHTML = `<div class="msg err">${errText(e)}</div>`; }
}

function updateAcctBtn() {
  $('acctName').textContent = user ? (profile?.name || user.displayName || 'ანგარიში').split(' ')[0] : 'შესვლა';
}

// ---------------- Firebase start ----------------
(async () => {
  pixel('PageView');
  if (!enabled) return;
  try { F = await init(); } catch (e) { console.warn('firebase init failed', e); return; }
  $('acctBtn').hidden = false;
  if (!sessionStorage.getItem('keria_seen')) { sessionStorage.setItem('keria_seen', '1'); bump('v'); bumpSrc(SRC, 'v'); }
  F.onAuthStateChanged(F.auth, async u => {
    user = u; profile = null; updateAcctBtn();
    if (!u) return;
    try { const d = await F.getDoc(F.doc(F.db, 'users', u.uid)); profile = d.data() || null; } catch {}
    updateAcctBtn();
    if (profile) { // prefill checkout
      if (!$('name').value) $('name').value = profile.name || '';
      if (!$('phone').value) $('phone').value = profile.phone || '';
    }
  });
})();

// ---------------- effects ----------------
let tt;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 2400); }
function fly(src, btn) {
  if (!btn || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = btn.getBoundingClientRect(), b = $('count').getBoundingClientRect(), f = document.createElement('img');
  f.src = src; f.className = 'flyer'; f.style.left = a.left + a.width / 2 - 30 + 'px'; f.style.top = a.top - 30 + 'px';
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(f.style, { left: b.left - 20 + 'px', top: b.top - 20 + 'px', transform: 'scale(.25)', opacity: '.3' })));
  setTimeout(() => f.remove(), 850);
}
function snowBurst() {
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span'); s.textContent = i % 3 ? '❄' : '✦';
    Object.assign(s.style, { position: 'fixed', left: '50%', top: '45%', zIndex: 99, color: i % 2 ? '#ffb02e' : '#cfe8ff', fontSize: 14 + Math.random() * 16 + 'px', pointerEvents: 'none', transition: 'all 1.1s cubic-bezier(.1,.8,.3,1)' });
    document.body.appendChild(s);
    const a = Math.random() * 6.28, r = 120 + Math.random() * 180;
    requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(s.style, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${Math.random() * 360}deg)`, opacity: 0 })));
    setTimeout(() => s.remove(), 1200);
  }
}
// header state, mobile menu, parallax
const hdr = $('hdr'), nav = $('nav');
const onScroll = () => {
  hdr.classList.toggle('solid', scrollY > 30 || nav.classList.contains('open'));
  if (scrollY < innerHeight) $('heroBg').style.transform = `translate3d(0,${scrollY * .25}px,0)`;
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('burger').onclick = () => { nav.classList.toggle('open'); $('burger').textContent = nav.classList.contains('open') ? '✕' : '☰'; onScroll(); };
nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); $('burger').textContent = '☰'; onScroll(); } });
// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
// 3D tilt on cards (mouse only)
if (matchMedia('(hover:hover)').matches) document.querySelectorAll('.card').forEach(c => {
  c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-6px)`; });
  c.addEventListener('mouseleave', () => c.style.transform = '');
});
// count-up
document.querySelectorAll('[data-count]').forEach(el => {
  const to = +el.dataset.count, suf = el.dataset.suffix || ''; let n = 0;
  if (!to) { el.textContent = '0' + suf; return; }
  const step = () => { n = Math.min(to, n + Math.ceil(to / 40)); el.textContent = n + suf; if (n < to) requestAnimationFrame(step); };
  setTimeout(step, 800);
});
// snowfall
(() => {
  const cv = $('snow'), cx = cv.getContext('2d'); let w, h, flakes, dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { w = cv.offsetWidth; h = cv.offsetHeight; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: Math.round(Math.min(150, w / 9)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.4 + .6, s: Math.random() * .7 + .3, d: Math.random() * 6 })); };
  size(); addEventListener('resize', size);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let vis = true; new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(cv);
  (function tick(t) {
    if (vis) {
      cx.clearRect(0, 0, w, h); cx.fillStyle = '#ffffffcc'; cx.beginPath();
      for (const f of flakes) { f.y += f.s; f.x += Math.sin(t / 1500 + f.d) * .35; if (f.y > h) { f.y = -5; f.x = Math.random() * w; } cx.moveTo(f.x, f.y); cx.arc(f.x, f.y, f.r, 0, 7); }
      cx.fill();
    }
    requestAnimationFrame(tick);
  })(0);
})();
