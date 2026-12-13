import { after, before } from 'node:test';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = fileURLToPath(new URL('../src/', import.meta.url));
const storybookInternals = fileURLToPath(new URL('../.storybook/internals/', import.meta.url));
const spriteId = '\0test-sprite';

/** Run a browser fixture on a local Vite server with a fresh context for each test. */
export function createBrowserFixture(entry, ready, { markup = '<div id="app"></div>', plugins = [] } = {}) {
	let server;
	let browser;

	before(async () => {
		server = await createServer({
			root,
			configFile: false,
			logLevel: 'error',
			cacheDir: resolve(root, 'node_modules/.vite-browser-fixtures', entry.slice(1)),
			// The fixture HTML is served by middleware, so Vite cannot discover its entry on disk.
			optimizeDeps: { entries: [entry.slice(1)] },
			resolve: { extensions: ['.js', '.vue', '.json'], alias: { '@': source, '@storybook-internals': storybookInternals } },
			plugins: [vue(), ...plugins, {
				name: 'browser-test-fixture',
				resolveId: id => id === './__spritemap' ? spriteId : undefined,
				load: id => id === spriteId ? 'export default "";' : undefined,
				configureServer({ middlewares }) {
					middlewares.use((request, response, next) => {
						if (request.url !== '/') return next();
						response.setHeader('Content-Type', 'text/html');
						response.end(`${markup}<script type="module" src="${entry}"></script>`);
					});
				},
			}],
			server: { host: '127.0.0.1', port: 0 },
		});
		await server.listen();
		browser = await chromium.launch({ channel: 'chrome', headless: true });
	});
	after(async () => {
		try {
			await browser?.close();
		} finally {
			await server?.close();
		}
	});

	return async (t, contextOptions) => {
		const context = await browser.newContext(contextOptions);
		t.after(() => context.close());
		const page = await context.newPage();
		await page.goto(server.resolvedUrls.local[0]);
		await page.waitForFunction(name => typeof window[name] === 'function', ready);
		return page;
	};
}
