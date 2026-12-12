import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/componentInteractions.browser.fixture.js', 'mountButtons', {
	plugins: [tailwindcss()],
});

// Disabled and busy links block activation, while re-enabled links remain usable.
test('button links suppress keyboard and pointer activation while unavailable', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountButtons());
	const links = page.getByRole('link');
	for (const link of await links.all()) {
		await link.press('Enter');
		await link.click({ force: true });
		await link.dispatchEvent('auxclick', { button: 1, cancelable: true });
	}
	assert.equal(await page.evaluate(() => window.linkClicks), 0);
	assert.equal(new URL(page.url()).hash, '');
	await page.evaluate(() => window.enableLinks());
	await links.first().press('Enter');
	assert.equal(await page.evaluate(() => window.linkClicks), 1);
	assert.equal(new URL(page.url()).hash, '#destination');
});
