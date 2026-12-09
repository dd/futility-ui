import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';

let server;
let browser;
before(async () => {
	server = await createServer({
		configFile: false,
		logLevel: 'error',
		resolve: { extensions: ['.js', '.vue', '.json'] },
		plugins: [vue(), {
			name: 'tooltip-test-fixture',
			resolveId: id => id === '/tooltip-fixture.js' ? '\0tooltip-fixture' : undefined,
			load: id => id === '\0tooltip-fixture' ? `
				import { createApp, h, nextTick, ref } from 'vue';
				import FTooltip from '/src/FTooltip/index.vue';
				const open = ref(true);
				const replacement = ref(false);
				const app = createApp({
					render: () => h(FTooltip, { open: open.value, openOn: 'manual', text: 'Tooltip' }, {
						default: () => h('button', {
							key: replacement.value,
							'aria-describedby': replacement.value ? 'details' : 'help  details',
						}, replacement.value ? 'Replacement' : 'Trigger'),
					}),
				});
				window.mountTooltip = () => app.mount('#app');
				window.replaceTrigger = () => { replacement.value = true; return nextTick(); };
				window.closeTooltip = () => { open.value = false; return nextTick(); };
				window.unmountTooltip = () => app.unmount();
			` : undefined,
			configureServer({ middlewares }) {
				middlewares.use('/tooltip-test', (_, response) => {
					response.setHeader('Content-Type', 'text/html');
					response.end('<p id="help">Help</p><p id="details">Details</p><div id="app"></div><script type="module" src="/tooltip-fixture.js"></script>');
				});
			},
		}],
		server: { host: '127.0.0.1', port: 0 },
	});
	await server.listen();
	browser = await chromium.launch({ channel: 'chrome', headless: true });
});
after(async () => {
	await browser?.close();
	await server?.close();
});

async function fixture(t) {
	const page = await browser.newPage();
	t.after(() => page.close());
	await page.goto(new URL('/tooltip-test', server.resolvedUrls.local[0]).href);
	await page.waitForFunction(() => window.mountTooltip);
	await page.evaluate(() => { window.mountTooltip(); });
	const tooltipId = await page.getByRole('tooltip').getAttribute('id');
	await page.waitForFunction(id => document.querySelector('button')?.getAttribute('aria-describedby')?.endsWith(id), tooltipId);
	return { page, tooltipId };
}

// An initially open tooltip adds its own ID and preserves current descriptions on close.
test('FTooltip preserves existing descriptions when it closes', async t => {
	const { page, tooltipId } = await fixture(t);
	const trigger = page.getByRole('button', { name: 'Trigger' });
	assert.equal(await trigger.getAttribute('aria-describedby'), `help details ${tooltipId}`);
	await trigger.evaluate(button => button.setAttribute('aria-describedby', button.getAttribute('aria-describedby') + ' extra'));
	await page.evaluate(() => window.closeTooltip());
	assert.equal(await trigger.getAttribute('aria-describedby'), 'help details extra');
});

// Replacing a slotted trigger moves the tooltip description to the new element.
test('FTooltip transfers its description to a replacement trigger', async t => {
	const { page, tooltipId } = await fixture(t);
	const original = await page.getByRole('button', { name: 'Trigger' }).elementHandle();
	await page.evaluate(() => window.replaceTrigger());
	await page.waitForFunction(id => document.querySelector('button')?.getAttribute('aria-describedby') === 'details ' + id, tooltipId);
	assert.equal(await original.getAttribute('aria-describedby'), 'help details');
});

// Unmounting an open tooltip cleans up its description ID.
test('FTooltip removes its own description on unmount', async t => {
	const { page } = await fixture(t);
	const original = await page.getByRole('button', { name: 'Trigger' }).elementHandle();
	await page.evaluate(() => window.unmountTooltip());
	assert.equal(await original.getAttribute('aria-describedby'), 'help details');
});
