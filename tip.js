// צבעים וגופנים שנבחרו בדף הניהול
(()=>{const FONTS={classic:['Bellefair:wght@400','Assistant:wght@400;600;700'],elegant:['Frank Ruhl Libre:wght@400;700','Heebo:wght@400;600;700'],modern:['Rubik:wght@400;600;700'],festive:['Suez One:wght@400','Assistant:wght@400;600;700'],soft:['Varela Round:wght@400'],hand:['Amatic SC:wght@400;700','Heebo:wght@400;600;700']};
const hx=h=>/^#[0-9a-f]{6}$/i.test(h||'')?[1,3,5].map(i=>parseInt(h.substr(i,2),16)):null,mx=(a,b,t)=>a.map((v,i)=>Math.round(v*t+b[i]*(1-t))),hs=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''),W=[255,255,255],K=[0,0,0],C=['--olive','--sage','--deep','--line','--star','--p2','--p3','--l2','--l3','--l4','--l5','--l6','--pale','--acc','--pa'];
window.hbTheme=T=>{T=T||{};const R=document.documentElement.style,P=hx(T.theme_c1),L=hx(T.theme_c2),D=hx(T.theme_c3);
if(P&&L&&D){const v={'--olive':P,'--sage':L,'--deep':D,'--line':mx(P,L,.4),'--star':mx(P,W,.8),'--p2':mx(P,K,.75),'--p3':mx(P,K,.7),'--l2':mx(P,L,.25),'--l3':mx(P,L,.55),'--l4':mx(P,L,.6),'--l5':mx(P,L,.17),'--l6':mx(P,L,.2),'--pale':mx(L,W,.55),'--acc':mx(L,W,.7)};for(const k in v)R.setProperty(k,hs(v[k]));R.setProperty('--pa',P.join(','))}else C.forEach(k=>R.removeProperty(k));
const f=FONTS[T.theme_font],gf=document.getElementById('hb-gf');if(f&&T.theme_font!=='classic'){const n=f.map(x=>x.split(':')[0]);R.setProperty('--fh',"'"+n[0]+"'");R.setProperty('--fb',"'"+(n[1]||n[0])+"'");const u='https://fonts.googleapis.com/css2?'+f.map(x=>'family='+x.replace(/ /g,'+')).join('&')+'&display=swap';let l=gf;if(!l){l=document.createElement('link');l.id='hb-gf';l.rel='stylesheet';document.head.appendChild(l)}if(l.getAttribute('href')!==u)l.href=u}else{R.removeProperty('--fh');R.removeProperty('--fb');gf&&gf.remove()}};
try{hbTheme((JSON.parse(localStorage.getItem('haperach-settings'))||{}).texts)}catch(e){}})();
// תמונת הטיפ: אם הוחלפה בדף הניהול, מציגים את החדשה. אחרת נשארת התמונה שכתובה בעמוד
(() => { const KEY = 'haperach-settings', name = (document.body.dataset.tip || ''), im = document.querySelector('.hero img');
  if (!im || !name) return;
  const def = { src: im.getAttribute('src'), alt: im.alt, bg: im.style.backgroundImage };
  const show = url => { const own = /^https:\/\/\S+$/i.test(url || ''), src = own ? url : def.src; if (im.getAttribute('src') === src) return;
    im.style.backgroundImage = own ? 'none' : def.bg; im.alt = own ? 'תמונה לטיפ: ' + document.title.split(/[|,]/)[0].trim() : def.alt; im.src = src; };
  let S = {}; try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  show(S.texts && S.texts['tipimg_' + name]);
  const f = window.SITE && SITE.firebase; if (!f) return;
  fetch(`https://firestore.googleapis.com/v1/projects/${f.projectId}/databases/(default)/documents/settings/site?key=${f.apiKey}`).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.fields) return; const t = j.fields.texts?.mapValue?.fields || {}, texts = {}; for (const k in t) texts[k] = t[k].stringValue || '';
    try { S.texts = texts; if (localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
    const u = texts['tipimg_' + name]; if (!u) return show(''); const p = new Image(); p.onload = () => show(u); p.src = u; }).catch(() => {});
})();
