import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FControlLabel/FControlLabel.browser.fixture.js', 'mountSwitchLabel', {
	plugins: [tailwindcss()],
});

for (const scheme of ['light', 'dark']) {
	// The switch label uses the defined line height in either color scheme.
	test(`FControlLabel aligns its label with the switch in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => window.mountSwitchLabel(scheme), scheme);
		const label = page.locator('label').filter({ has: page.getByRole('switch', { name: 'Notifications' }) });
		assert.equal(await label.evaluate(element => getComputedStyle(element).lineHeight), '20px');
	});
}
