import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FNumberPicker/FNumberPicker.browser.fixture.js', 'mountNumberPicker', {
	plugins: [tailwindcss()],
});

// The native form rejects values above the configured upper bound.
test('FNumberPicker exposes its range to native validation', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountNumberPicker());
	const input = page.getByRole('spinbutton', { name: 'Quantity' });
	await input.fill('2');
	assert.equal(await input.evaluate(element => element.validity.rangeOverflow), true);
});

// The step buttons remain keyboard reachable when direct editing is disabled.
test('FNumberPicker provides keyboard access in button-only mode', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountNumberPicker({ disableInput: true }));
	const button = page.getByRole('button', { name: 'Decrease' });
	await page.keyboard.press('Tab');
	assert.equal(await button.evaluate(element => element === document.activeElement), true);
});

// A step that would cross a fractional limit clamps the stored value.
test('FNumberPicker clamps button steps to its bounds', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountNumberPicker());
	await page.getByRole('button', { name: 'Increase' }).click();
	assert.equal(await page.evaluate(() => window.getNumber()), 1.5);
});
