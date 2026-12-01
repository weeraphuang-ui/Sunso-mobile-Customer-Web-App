// Service worker แอปลูกค้า — จำเป็นเพื่อให้ Chrome เสนอ "ติดตั้งแอป"
// ใช้ network-first: ได้หน้าล่าสุดเสมอ (ไม่ค้างเวอร์ชันเก่า) ออฟไลน์จึงเปิดหน้าแรกจากแคช
// ไม่แตะคำขอไปยัง Apps Script (ข้อมูลสัญญา/สลิปไม่ถูกเก็บในแคช)
const V = 'sunso-cust-v20261130a';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => c.addAll(['/', '/icon-192.png', '/icon-512.png']).catch(() => {})));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok && r.mode === 'navigate') { const cp = res.clone(); caches.open(V).then(c => c.put('/', cp)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('/') : Response.error())))
  );
});
