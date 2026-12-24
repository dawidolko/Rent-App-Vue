/* Development server and build. In development each address is drawn by the same code that writes the files of the release. */
import vue from '@vitejs/plugin-vue';
import { defineConfig, type Plugin } from 'vite';

const DEV_POLICY = "default-src 'self' 'unsafe-inline' 'unsafe-eval' ws: data:";

function pages(): Plugin {
  return {
    name: 'rent-pages',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url ?? '/', 'http://localhost').pathname;
        if (path.includes('.') || path.startsWith('/@')) return next();
        try {
          const site = await server.ssrLoadModule('/src/server/index.ts') as typeof import('./src/server/index.ts');
          const page = site.pages.find((item) => item.path === path) ?? site.missing;
          const assets = '<script type="module" src="/@vite/client"></script><link rel="stylesheet" href="/src/styles/index.css"><script type="module" src="/src/client.ts"></script>';
          const html = await server.transformIndexHtml(path, await site.renderDocument(page, assets, DEV_POLICY, site.THEME_SCRIPT));
          response.statusCode = page === site.missing ? 404 : 200;
          response.setHeader('content-type', 'text/html; charset=utf-8');
          response.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  appType: 'custom',
  plugins: [vue(), pages()],
  server: { port: 5173 },
  publicDir: isSsrBuild ? false : 'public',
  build: isSsrBuild
    ? { target: 'node22', emptyOutDir: true }
    : { outDir: 'dist', manifest: true, assetsInlineLimit: 0, rolldownOptions: { input: 'src/client.ts' } },
}));
