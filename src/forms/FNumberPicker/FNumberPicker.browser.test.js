import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';
import ficonSpritemap from '../../../scripts/ficonSpritemap.js';

const fixture = createBrowserFixture('/src/forms/FNumberPicker/FNumberPicker.browser.fixture.js', 'mountNumberPicker', {
	plugins: [tailwindcss(), ficonSpritemap()],
});

// The minus icon uses a narrower fixed stroke at the default size than at XL.
test('FNumberPicker uses a fixed minus stroke for each control size', async t => {
	for (const [size, height, hitsStroke] of [['m', 16, false], ['xl', 20, true]]) {
		const page = await fixture(t);
		await page.evaluate(size => window.mountNumberPicker({ size }), size);
		const minus = page.getByRole('button', { name: 'Decrease' }).locator('use');
		await page.waitForFunction(element => element.getBBox().width > 0, await minus.elementHandle());
		const metrics = await minus.evaluate(element => {
			const { x, y, width, height } = element.ownerSVGElement.getBoundingClientRect();
			return [height, document.elementFromPoint(x + width / 2, y + height / 2 + 0.9) === element];
		});
		assert.deepEqual(metrics, [height, hitsStroke]);
	}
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
