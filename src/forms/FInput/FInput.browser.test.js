import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';

// Run with Node's test runner and Google Chrome installed. No external services.
let server;
let browser;
let origin;
before(async () => {
	server = await createServer({
		configFile: false,
		logLevel: 'error',
		resolve: { extensions: [ '.js', '.vue', '.json' ], alias: { '@': fileURLToPath(new URL('../../', import.meta.url)) } },
		plugins: [ vue(), {
			name: 'input-test-fixture',
			resolveId: (id) => {
				if (id === './__spritemap') return '\0input-test-sprite';
				if (id === '/input-test.js') return '\0input-test';
			},
			load: (id) => id === '\0input-test-sprite' ? 'export default "";' : id === '\0input-test' ? `
				import { createApp, h, ref, nextTick } from 'vue';
				import FInput from '/src/forms/FInput/index.vue';
				import ClearButton from '/src/forms/FInput/ClearButton.vue';
				import ShowPasswordButton from '/src/forms/FInput/ShowPasswordButton.vue';
				window.mountInput = async (type, readonly, toggleMode = true) => {
					const value = ref('sample value');
					const locked = ref(readonly);
					window.getValue = () => value.value;
					window.setInputReadonly = next => { locked.value = next; return nextTick(); };
					const app = createApp({
						render: () => h(FInput, {
							type,
							readonly: locked.value,
							modelValue: value.value,
							'onUpdate:modelValue': next => { value.value = next; },
						}, { end: () => [
							h(ClearButton),
							...(type === 'password' ? [h(ShowPasswordButton, { toggleMode })] : []),
						] }),
					});
					app.mount('#app');
					await nextTick();
				};
			` : undefined,
			configureServer(server) {
				server.middlewares.use((req, res, next) => {
					if (req.url !== '/') return next();
					res.setHeader('Content-Type', 'text/html');
					res.end('<div id="app"></div><script type="module" src="/input-test.js"></script>');
				});
			},
		} ],
		server: { host: '127.0.0.1', port: 0 },
	});
	await server.listen();
	origin = server.resolvedUrls.local[0];
	browser = await chromium.launch({ channel: 'chrome', headless: true });
});
after(async () => {
	await browser?.close();
	await server?.close();
});

async function fixture(t) {
	const context = await browser.newContext();
	t.after(() => context.close());
	const page = await context.newPage();
	await page.goto(origin);
	await page.waitForFunction(() => window.mountInput, null, { timeout: 5000 });
	return page;
}

// A read-only input skips the clear button in Tab order and blocks clear events.
test('FInput blocks clearing while readonly', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountInput('text', true));
	const input = page.getByRole('textbox');
	const clear = page.getByRole('button', { name: 'Clear input' });
	assert.equal(await input.evaluate(element => element.readOnly), true);
	assert.equal(await clear.isDisabled(), true);
	await input.press('Tab');
	assert.equal(await clear.evaluate(element => element === document.activeElement), false);
	await clear.evaluate(button => button.click());
	await clear.dispatchEvent('click');
	assert.equal(await page.evaluate(() => window.getValue()), 'sample value');

	await page.evaluate(() => window.setInputReadonly(false));
	assert.equal(await clear.isEnabled(), true);
	await clear.press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), '');
});

// Read-only passwords can still be revealed without modifying the model.
test('FInput can reveal a readonly password', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountInput('password', true));
	await page.getByRole('button', { name: 'Show password', exact: true }).press('Enter');
	await page.evaluate(() => window.dispatchEvent(new Event('blur')));
	assert.equal(await page.locator('input').getAttribute('type'), 'text');
	assert.equal(await page.evaluate(() => window.getValue()), 'sample value');
});

// Cancelling a touch ends a hold even without touchend.
test('FInput hides a held password when a touch is cancelled', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountInput('password', false, false));
	const button = page.getByRole('button', { name: 'Show password', exact: true });
	const input = page.locator('input');
	await button.dispatchEvent('touchstart');
	assert.equal(await input.getAttribute('type'), 'text');
	await page.evaluate(() => document.dispatchEvent(new Event('touchcancel')));
	assert.equal(await input.getAttribute('type'), 'password');
});

// Moving focus within the page ends a keyboard hold before keyup.
test('FInput hides a held password when the reveal button loses focus', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountInput('password', false, false));
	const button = page.getByRole('button', { name: 'Show password', exact: true });
	const input = page.locator('input');
	await button.focus();
	await page.keyboard.down('Space');
	assert.equal(await input.getAttribute('type'), 'text');
	await input.focus();
	assert.equal(await input.getAttribute('type'), 'password');
	await page.keyboard.up('Space');
});

// Losing window focus ends a mouse hold even without mouseup.
test('FInput hides a held password when the window loses focus', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountInput('password', false, false));
	const button = page.getByRole('button', { name: 'Show password', exact: true });
	const input = page.locator('input');
	await button.dispatchEvent('mousedown');
	assert.equal(await input.getAttribute('type'), 'text');
	await page.evaluate(() => window.dispatchEvent(new Event('blur')));
	assert.equal(await input.getAttribute('type'), 'password');
});
