// שכבת הנתונים של הביקורות: Firestore כשיש הגדרות, אחרת שמירה מקומית לניסיון.
window.Reviews = (() => {
  const conf = window.SITE.firebase, KEY = 'haperach-reviews', V = '10.14.1';
  let memory = [];
  const local = {
    all() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return memory; } },
    save(list) { memory = list; try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} dispatchEvent(new Event('reviews-changed')); }
  };
  if (!conf) return {
    demo: true,
    async add(r) { local.save([{ ...r, id: String(Date.now()), status: 'pending', at: Date.now() }, ...local.all()]); },
    watchApproved(cb) { const f = () => cb(local.all().filter(r => r.status === 'approved')); f(); addEventListener('reviews-changed', f); addEventListener('storage', f); },
    watchAll(cb) { const f = () => cb(local.all()); f(); addEventListener('reviews-changed', f); addEventListener('storage', f); },
    async remove(id) { local.save(local.all().filter(r => r.id !== id)); },
    async setStatus(id, status) { local.save(local.all().map(r => r.id === id ? { ...r, status } : r)); },
    async getSettings() { try { return JSON.parse(localStorage.getItem('haperach-settings')) || {}; } catch { return {}; } },
    async saveSettings(v) { localStorage.setItem('haperach-settings', JSON.stringify(v)); },
    async getGallery() { try { return JSON.parse(localStorage.getItem('haperach-gallery')); } catch { return null; } },
    async saveGallery(list) { localStorage.setItem('haperach-gallery', JSON.stringify(list)); }
  };
  const base = `https://www.gstatic.com/firebasejs/${V}/`;
  // ללקוחות נטענת גרסה קלה של Firestore; מסך האישור צריך את המלאה כדי להתעדכן לבד
  const open = file => { let p; return () => p ||= (async () => {
    const [{ initializeApp, getApps }, fs] = await Promise.all([import(base + 'firebase-app.js'), import(base + file)]);
    const app = getApps()[0] || initializeApp(conf);
    return { app, fs, db: fs.getFirestore(app) };
  })().catch(e => { p = null; throw e; }); };
  const lite = open('firebase-firestore-lite.js'), full = open('firebase-firestore.js');
  const limit = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))]);
  const rows = s => s.docs.map(d => { const x = d.data(); return { ...x, id: d.id, at: x.createdAt?.toMillis?.() || Date.now() }; }).sort((a, b) => b.at - a.at);
  const auth = async () => { const { app } = await full(); const m = await import(base + 'firebase-auth.js'); return { m, a: m.getAuth(app) }; };
  return {
    demo: false,
    async add(r) { await limit((async () => { const { fs, db } = await lite(); await fs.addDoc(fs.collection(db, 'reviews'), { ...r, status: 'pending', createdAt: fs.serverTimestamp() }); })()); },
    async watchApproved(cb, fail) { try { const { fs, db } = await limit(lite()); cb(rows(await limit(fs.getDocs(fs.query(fs.collection(db, 'reviews'), fs.where('status', '==', 'approved'), fs.limit(100)))))); } catch (e) { fail?.(e); } },
    async watchAll(cb, fail) { const { fs, db } = await full(); return fs.onSnapshot(fs.collection(db, 'reviews'), s => cb(rows(s)), fail); },
    async setStatus(id, status) { const { fs, db } = await full(); await fs.updateDoc(fs.doc(db, 'reviews', id), { status }); },
    async remove(id) { const { fs, db } = await full(); await fs.deleteDoc(fs.doc(db, 'reviews', id)); },
    async getSettings() { const { fs, db } = await full(); const d = await fs.getDoc(fs.doc(db, 'settings', 'site')); return d.exists() ? d.data() : {}; },
    async saveSettings(v) { const { fs, db } = await full(); await fs.setDoc(fs.doc(db, 'settings', 'site'), { ...v, updatedAt: fs.serverTimestamp() }); },
    async getGallery() { const { fs, db } = await full(); const d = await fs.getDoc(fs.doc(db, 'settings', 'gallery')); return d.exists() ? (d.data().items || []).map(x => [x.f, x.alt || '', x.tall ? 1 : 0]) : null; },
    async saveGallery(list) { const { fs, db } = await full(); await fs.setDoc(fs.doc(db, 'settings', 'gallery'), { items: list.map(([f, alt, tall]) => ({ f, alt: alt || '', tall: !!tall })), updatedAt: fs.serverTimestamp() }); },
    async onUser(cb) { const { m, a } = await auth(); m.onAuthStateChanged(a, cb); },
    async signIn() { const { m, a } = await auth(); await m.signInWithPopup(a, new m.GoogleAuthProvider()); },
    async signOut() { const { m, a } = await auth(); await m.signOut(a); }
  };
})();
window.starRow = n => { const d = document.createElement('div'); d.className = 'stars'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', n + ' מתוך 5 כוכבים');
  d.innerHTML = [1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${i <= n ? 'on' : ''}"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7L12 17.6l-6.4 3.6 1.6-7L1.8 9.4 9 8.6z"/></svg>`).join(''); return d; };
