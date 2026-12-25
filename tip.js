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
