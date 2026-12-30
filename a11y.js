// כפתור נגישות שאפשר לגרור. ההעדפות והמיקום נשמרים רק בדפדפן של המבקר.
{
const root = document.documentElement, KEY = 'haperach-a11y', sizes = [1, 1.15, 1.3, 1.5], S = 46;
let st = { fs: 0, hc: false, still: false, links: false, x: null, y: null };
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const css = document.createElement('style');
css.textContent = `
#a11y{position:fixed;z-index:45;width:${S}px;height:${S}px;direction:rtl;font:18px/1.4 var(--fb,Assistant),Arial,sans-serif}
#a11yBtn{width:100%;height:100%;padding:0;border:2px solid var(--sage,#e6e9d6);border-radius:50%;background:var(--olive,#3f4a22);color:#fff;display:grid;place-items:center;cursor:grab;touch-action:none;box-shadow:0 2px 10px rgba(0,0,0,.35)}
#a11yBtn.drag{cursor:grabbing}#a11yBtn svg{width:28px;height:28px;pointer-events:none}
#a11y :focus-visible{outline:3px solid #000;outline-offset:2px;box-shadow:0 0 0 6px #fff}
#a11yBox{position:fixed;width:min(300px,calc(100vw - 16px));overflow-y:auto;padding:18px;background:#fff;color:#111;border:2px solid var(--olive,#3f4a22);border-radius:6px}
#a11yBox[hidden]{display:none}#a11yBox strong{display:block;font-size:20px;margin-bottom:10px}
#a11yBox button{width:100%;min-height:46px;margin-top:8px;padding:6px 14px;border:1px solid var(--olive,#3f4a22);border-radius:4px;background:#fff;color:#111;font:600 17px var(--fb,Assistant),Arial,sans-serif;text-align:right;cursor:pointer}
#a11yBox button[aria-pressed=true]{background:var(--olive,#3f4a22);color:#fff}#a11yBox button:disabled{border-color:#777;color:#595959;cursor:default}
#a11yBox .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#a11yBox .two button{text-align:center}
#a11yBox a{display:inline-block;margin-top:10px;padding:8px 0;color:var(--olive,#3f4a22)}#a11yBox small{display:block;font-size:15px;margin-top:8px}
.a-links a{text-decoration:underline!important;background:#ffeb3b!important;color:#000!important;outline:2px solid #000}
.a-still *,.a-still *::before,.a-still *::after{animation:none!important;transition:none!important}.a-still{scroll-behavior:auto!important}
.a-hc{--olive:#000!important;--deep:#000!important;--sage:#fff!important;--line:#000!important;--star:#000!important}
.a-hc body{background:#fff;color:#000}.a-hc .btn{outline:2px solid #fff;border:2px solid #000}.a-hc .hero::after{background:rgba(0,0,0,.55)}
.a-hc .story p span{opacity:1!important}.a-hc form,.a-hc .story{border-block:2px solid #000}.a-hc form input,.a-hc textarea{border:2px solid #000!important}
.a-hc .visit .credit a,.a-hc .visit h3{color:#fff}.a-hc .visit h3,.a-hc .end{border-color:#fff}.a-hc .stars svg{fill:#bbb}.a-hc .stars .on{fill:#000}.a-hc header:not(.hero){background:#000}.a-hc main a{color:#000}
`;
document.head.append(css);
const box = document.createElement('div'); box.id = 'a11y';
box.innerHTML = `<button id="a11yBtn" type="button" aria-label="אפשרויות נגישות" aria-expanded="false" aria-controls="a11yBox" aria-describedby="a11yTip"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.3" r="1.900" fill="currentColor" stroke="none"/><path d="M4.500 8.500L12 10l7.500-1.500M12 10v4.500M12 14.500L8.500 21M12 14.500L15.500 21"/></svg></button>
<div id="a11yBox" role="dialog" aria-label="אפשרויות נגישות" hidden><strong>נגישות</strong>
<div class="two"><button type="button" data-a="up">הגדלת טקסט</button><button type="button" data-a="down">הקטנת טקסט</button></div>
<button type="button" data-a="hc">ניגודיות גבוהה</button><button type="button" data-a="still">עצירת הנפשות וסרטונים</button><button type="button" data-a="links">הדגשת קישורים</button><button type="button" data-a="reset">איפוס</button>
<a href="negishut.html">הצהרת נגישות</a><small id="a11yTip">אפשר לגרור את הכפתור למקום אחר, או להזיז אותו עם מקשי החיצים.</small></div>`.replace(/(\d)\.(\d)00/g, '$1.$2');
document.body.append(box);
const btn = box.querySelector('#a11yBtn'), pop = box.querySelector('#a11yBox');
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const apply = () => {
  root.style.setProperty('--fs', sizes[st.fs]);
  for (const k of ['hc', 'still', 'links']) { root.classList.toggle('a-' + k, st[k]); pop.querySelector(`[data-a=${k}]`).setAttribute('aria-pressed', st[k]); }
  pop.querySelector('[data-a=up]').disabled = st.fs === sizes.length - 1; pop.querySelector('[data-a=down]').disabled = !st.fs;
  dispatchEvent(new Event('a11y'));
};
// המיקום נשמר כחלק מהמסך, כדי שיתאים גם אחרי סיבוב הטלפון
const W = () => root.clientWidth - S, H = () => (root.clientHeight || innerHeight) - S, keep = (v, m) => Math.min(m - 8, Math.max(8, v));
const place = (x, y) => { x = keep(x, W()); y = keep(y, H()); box.style.left = x + 'px'; box.style.top = y + 'px'; return [x, y]; };
const put = () => st.x === null ? place(16, H() - 150) : place(st.x * W(), st.y * H());
const move = (x, y) => { [x, y] = place(x, y); st.x = x / W(); st.y = y / H(); };
const open = on => { pop.hidden = !on; btn.setAttribute('aria-expanded', on); if (!on) return;
  const b = box.getBoundingClientRect(), low = b.top > innerHeight / 2;
  pop.style.left = Math.max(8, Math.min(b.left, root.clientWidth - pop.offsetWidth - 8)) + 'px';
  pop.style.top = low ? 'auto' : b.bottom + 8 + 'px'; pop.style.bottom = low ? innerHeight - b.top + 8 + 'px' : 'auto';
  pop.style.maxHeight = (low ? b.top - 84 : innerHeight - b.bottom - 20) + 'px'; };
let d = null, dragged = false;
btn.addEventListener('pointerdown', e => { if (e.button) return; const b = box.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, dx: e.clientX - b.left, dy: e.clientY - b.top }; dragged = false; btn.setPointerCapture(e.pointerId); });
btn.addEventListener('pointermove', e => { if (!d) return; if (!dragged && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return; if (!dragged) { dragged = true; open(false); btn.classList.add('drag'); } move(e.clientX - d.dx, e.clientY - d.dy); });
const end = () => { if (d && dragged) save(); d = null; btn.classList.remove('drag'); };
btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', end);
btn.addEventListener('click', e => { if (dragged && e.detail) { dragged = false; return; } open(pop.hidden); });
btn.addEventListener('keydown', e => { const k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (!k) return; e.preventDefault(); open(false); const b = box.getBoundingClientRect(); move(b.left + k[0], b.top + k[1]); save(); });
pop.addEventListener('click', e => { if (e.target.closest('a')) return open(false); const a = e.target.closest('button')?.dataset.a; if (!a) return;
  if (a === 'up') st.fs = Math.min(sizes.length - 1, st.fs + 1); else if (a === 'down') st.fs = Math.max(0, st.fs - 1);
  else if (a === 'reset') Object.assign(st, { fs: 0, hc: false, still: false, links: false, x: null, y: null }); else st[a] = !st[a];
  apply(); if (a === 'reset') { put(); open(true); } save(); });
box.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { e.preventDefault(); e.stopPropagation(); open(false); btn.focus(); } });
addEventListener('pointerdown', e => { if (!pop.hidden && !box.contains(e.target)) open(false); });
let lastW = root.clientWidth; addEventListener('resize', () => { if (root.clientWidth === lastW) return; lastW = root.clientWidth; put(); open(false); });
apply(); put();
}
