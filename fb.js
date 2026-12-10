// Firebase + tracking helpers shared by the shop and the admin page.
const C = window.KERIA;
const B = 'https://www.gstatic.com/firebasejs/10.12.2/';
export const enabled = !!C.FIREBASE.apiKey;
export let F = null;

export async function init() {
  if (!enabled) return null;
  if (F) return F;
  const [a, au, fs] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
  const app = a.initializeApp(C.FIREBASE);
  const auth = au.getAuth(app); auth.languageCode = 'ka';
  F = { ...au, ...fs, auth, db: fs.getFirestore(app), logEvent: () => {} };
  if (C.FIREBASE.measurementId) {
    try {
      const an = await import(B + 'firebase-analytics.js');
      if (await an.isSupported()) { const g = an.getAnalytics(app); F.logEvent = (n, p) => an.logEvent(g, n, p); }
    } catch (e) { console.warn('analytics', e); }
  }
  return F;
}

// local date YYYY-MM-DD
export const today = (d = new Date()) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
export const noTrack = () => localStorage.getItem('keria_no_track') === '1';

// stats/d-YYYY-MM-DD  fields: v (visits), pv_<id> (product views), c (add to cart), o (orders)
export async function bump(field) {
  if (!F || noTrack()) return;
  try { await F.setDoc(F.doc(F.db, 'stats', 'd-' + today()), { [field]: F.increment(1) }, { merge: true }); }
  catch (e) { console.warn('stat', field, e.code); }
}
// sstats/d-YYYY-MM-DD_<source>  fields: v, o
export async function bumpSrc(src, field) {
  if (!F || noTrack()) return;
  try { await F.setDoc(F.doc(F.db, 'sstats', `d-${today()}_${src}`), { [field]: F.increment(1) }, { merge: true }); }
  catch (e) { console.warn('src stat', e.code); }
}

// Where did the visitor come from? Remembered for 30 days (last touch).
export function source() {
  const q = new URLSearchParams(location.search);
  let s = q.get('utm_source') || (q.get('fbclid') ? 'facebook' : q.get('gclid') ? 'google' : '');
  if (!s && document.referrer && !document.referrer.includes(location.host)) {
    try { s = new URL(document.referrer).hostname.replace(/^www\.|^m\.|^l\./, '').split('.')[0]; } catch {}
  }
  s = (s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30);
  if (s) { localStorage.setItem('keria_src', JSON.stringify({ s, t: Date.now() })); return s; }
  try { const o = JSON.parse(localStorage.getItem('keria_src')); if (o && Date.now() - o.t < 30 * 864e5) return o.s; } catch {}
  return 'direct';
}

// Meta Pixel (optional)
export function pixel(ev, params) {
  if (!C.META_PIXEL_ID) return;
  if (!window.fbq) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', C.META_PIXEL_ID);
  }
  fbq('track', ev, params);
}

const ERR = {
  'auth/invalid-email': 'ელ-ფოსტა არასწორია',
  'auth/invalid-credential': 'ელ-ფოსტა ან პაროლი არასწორია',
  'auth/wrong-password': 'პაროლი არასწორია',
  'auth/user-not-found': 'ასეთი მომხმარებელი არ არსებობს',
  'auth/email-already-in-use': 'ეს ელ-ფოსტა უკვე დარეგისტრირებულია',
  'auth/weak-password': 'პაროლი მინიმუმ 6 სიმბოლო უნდა იყოს',
  'auth/too-many-requests': 'ძალიან ბევრი მცდელობა, სცადეთ მოგვიანებით',
  'auth/network-request-failed': 'ინტერნეტთან კავშირი ვერ მოხერხდა',
  'permission-denied': 'წვდომა აკრძალულია',
};
export const errText = e => ERR[e?.code] || 'შეცდომა: ' + (e?.code || e?.message || e);
