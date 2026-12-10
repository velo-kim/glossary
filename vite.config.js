// 로컬 개발 서버 설정. 배포(GitHub Pages)는 빌드 없이 저장소 파일을 그대로 서빙하므로
// 이 설정은 `npm run dev`에만 쓰인다.
//
//   npm run dev            http://localhost:5173/
//   npm run dev:mcp        /mcp/ 를 브라우저로 연다
//
// 저장하면 열린 페이지에 바로 반영된다.
//   *.css   <link> 스타일시트만 교체 (새로고침 없음, 스크롤·상태 유지)
//   *.html  보고 있는 페이지면 새로고침 후, 화면 맨 위에 있던 제목 위치로 복귀
//   *.js    새로고침 후 같은 위치로 복귀
// 루트 index.html은 Vite가 모든 페이지의 진입점으로 취급하므로 저장 시 열린 페이지가 모두 새로고침된다.
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

// 전체 새로고침 직전에 화면 맨 위의 제목(id)과 그 오프셋을 저장했다가,
// 다시 열리면 같은 제목을 같은 높이로 되돌린다. 위쪽 내용 길이가 바뀌어도 맞는다.
const scrollAnchorClient = `
const KEY = '__glossary_anchor:' + location.pathname;
const TOP = 64;

function reloadsThisPage(path) {
  if (!path || !path.endsWith('.html')) return true;
  const page = decodeURI(location.pathname);
  return page === path || path === '/index.html' || (page.endsWith('/') && page + 'index.html' === path);
}

function save() {
  const scope = document.querySelector('main') || document.body;
  let anchor = null;
  for (const el of scope.querySelectorAll('[id]')) {
    const top = el.getBoundingClientRect().top;
    if (top <= TOP) anchor = { id: el.id, off: top };
  }
  sessionStorage.setItem(KEY, JSON.stringify({ ...anchor, y: scrollY, t: Date.now() }));
  history.scrollRestoration = 'manual';
}

function restore() {
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return;
  sessionStorage.removeItem(KEY);
  const s = JSON.parse(raw);
  if (Date.now() - s.t > 10000) return;
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  const apply = () => {
    const el = s.id && document.getElementById(s.id);
    if (el) scrollBy(0, el.getBoundingClientRect().top - s.off);
    else scrollTo(0, s.y);
  };
  let frames = 0;
  (function tick() {
    apply();
    if (++frames < 12) return requestAnimationFrame(tick);
    html.style.scrollBehavior = prev;
    history.scrollRestoration = 'auto';
  })();
}

restore();
if (import.meta.hot) {
  import.meta.hot.on('vite:beforeFullReload', (payload) => {
    if (reloadsThisPage(payload.path)) save();
  });
}
`;

function scrollAnchor() {
  return {
    name: 'glossary:scroll-anchor',
    apply: 'serve',
    transformIndexHtml: {
      // pre: Vite의 HTML 변환 전에 끼워 넣어야 인라인 모듈에서 import.meta.hot을 쓸 수 있다.
      order: 'pre',
      handler: () => [
        { tag: 'script', attrs: { type: 'module' }, children: scrollAnchorClient, injectTo: 'body' },
      ],
    },
  };
}

// GitHub Pages처럼 /mcp -> /mcp/ 로 리다이렉트한다 (Vite mpa 모드는 404를 낸다).
function trailingSlash() {
  return {
    name: 'glossary:trailing-slash',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root;
      server.middlewares.use((req, res, next) => {
        const [pathname, query] = req.url.split('?');
        if (pathname.endsWith('/') || path.extname(pathname) || pathname.startsWith('/@')) return next();
        const dir = path.join(root, decodeURIComponent(pathname));
        if (!dir.startsWith(root + path.sep) || !fs.existsSync(path.join(dir, 'index.html'))) return next();
        res.statusCode = 301;
        res.setHeader('Location', pathname + '/' + (query ? '?' + query : ''));
        res.end();
      });
    },
  };
}

export default defineConfig({
  appType: 'mpa', // /mcp/ -> mcp/index.html, 없는 경로는 404 (SPA 폴백 없음)
  server: {
    host: '127.0.0.1',
  },
  optimizeDeps: { noDiscovery: true }, // 번들할 npm 의존성이 없다
  plugins: [trailingSlash(), scrollAnchor()],
});
