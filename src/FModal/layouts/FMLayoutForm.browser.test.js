import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FModal/layouts/FMLayoutForm.browser.fixture.js', 'mountModalForm');

// Each form layout size applies the same maximum width as the standard modal layout.
test('modal form uses the shared width presets', async t => {
	const page = await fixture(t);
	const form = page.locator('form');

	for (const [size, maxWidth] of [[undefined, '512px'], ['sm', '448px'], ['lg', '768px'], ['xl', '1024px'], ['full', '100%']]) {
		await page.evaluate(size => window.mountModalForm(size), size);
		assert.equal(await form.evaluate(element => getComputedStyle(element).maxWidth), maxWidth);
	}
});
