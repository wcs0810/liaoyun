/**
 * 辽韵 · 辽宁文化互动体验应用 —— Service Worker（离线缓存）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
// 辽韵 PWA Service Worker —— 离线缓存策略
// 图片：缓存优先（stale-while-revalidate，重复访问零网络开销）
// HTML/脚本样式：网络优先，失败回退缓存（保证内容新鲜度，离线可用）
// 注意：非 GET 请求（POST /api/ai/chat 等 AI 推理接口）在 fetch 事件首行即直连放行，
//       大模型推理全部在服务端完成，模型文件绝不进入预缓存/安装包。
const CACHE = 'liao-heritage-v30';
const PRECACHE = [
  './',
  './premium.html',
  './manifest.webmanifest',
  './fonts/iconfont.svg',
  './images/tiles/8/211/93.png',
  './images/tiles/8/218/100.png',
  './images/img_005.jpg',
  './images/img_006.jpg',
  './images/img_007.jpg',
  './images/img_008.jpg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    // cache:'reload' 强制预缓存直连网络取最新，避免安装期命中 HTTP 旧缓存
    caches.open(CACHE).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // 仅处理同源请求（项目资源全部本地，无 CDN）
  const url = new URL(req.url);
  // 实时二维码：每次都取服务器新生成的（IP/配置变化后即刻正确），绝不走缓存
  if (url.pathname.startsWith('/qr/live.')) return;
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin) return;

  // 同源图片：缓存优先 + 后台静默更新（stale-while-revalidate）
  const isImage = req.destination === 'image' || /\.(jpe?g|png|gif|webp|svg)$/i.test(url.pathname);
  if (isImage && sameOrigin) {
    e.respondWith(
      caches.match(req).then(cached => {
        if (cached) {
          fetch(req).then(res => {
            if (res && res.status === 200) caches.open(CACHE).then(c => c.put(req, res.clone())).catch(() => {});
          }).catch(() => {});
          return cached;
        }
        return fetch(req).then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached || new Response('', { status: 504, statusText: 'Offline' }));
      })
    );
    return;
  }

  // HTML 与 CDN 资源：网络优先，离线回退缓存
  // cache:'no-cache' 强制与服务器再验证：服务端静态文件无 Cache-Control 头，
  // 浏览器启发式缓存会让"网络优先"实际命中陈旧 HTTP 缓存（剪纸游戏引擎缺失的根因）
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => {
      return caches.match(req).then(cached => cached || caches.match('./premium.html'));
    })
  );
});
