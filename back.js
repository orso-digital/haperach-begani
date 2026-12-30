// חזרה לאתר: אם הגעתם מהדף הראשי, הקישורים "חזרה" עושים חזור בדפדפן, כך שחוזרים בדיוק לאותו מקום בעמוד
(() => {
  let from = null;
  try { const r = new URL(document.referrer); if (r.origin === location.origin && /\/(index\.html)?$/.test(r.pathname)) from = r; } catch (e) {}
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || !from || history.length < 2) return;
    const u = new URL(a.getAttribute('href'), location.href);
    if (u.origin !== location.origin || !/\/(index\.html)?$/.test(u.pathname)) return;
    e.preventDefault(); history.back();
  });
})();
