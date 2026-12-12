import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FStack/FStack.browser.fixture.js', 'mountStack', { plugins: [tailwindcss()] });

// Select controls keep their outer corners and square off the seams between neighbours.
for (const native of [false, true]) {
	test(`FStack joins select controls at their inner corners (native=${native})`, async t => {
		const page = await fixture(t, { hasTouch: native, isMobile: native });
		await page.evaluate(nativeOnMobile => window.mountStack({
			nativeOnMobile,
			colorScheme: nativeOnMobile ? 'dark' : 'light',
		}), native);
		const controls = page.getByRole('group', { name: 'Region filters' }).getByRole(native ? 'combobox' : 'button');
		assert.equal(await controls.count(), 3);
		const radii = await controls.evaluateAll(elements => elements.map(element => {
			const style = getComputedStyle(element);
			return [
				style.borderTopLeftRadius,
				style.borderBottomLeftRadius,
				style.borderTopRightRadius,
				style.borderBottomRightRadius,
			].map(radius => parseFloat(radius) > 0);
		}));
		assert.deepEqual(radii, [
			[true, true, false, false],
			[false, false, false, false],
			[false, false, true, true],
		]);
	});
}

// A select reached by Tab paints its focus outline over neighbouring controls.
test('FStack raises a select while its trigger has keyboard focus', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountStack({ colorScheme: 'dark' }));
	const region = page.getByRole('button', { name: 'Region', exact: true });
	const regionRoot = page.locator('.fui-select').filter({ has: region });
	assert.equal(await regionRoot.evaluate(element => getComputedStyle(element).zIndex), 'auto');

	await page.getByRole('button', { name: 'Source', exact: true }).press('Tab');
	assert.equal(await region.evaluate(element => element.matches(':focus-visible')), true);
	assert.equal(await regionRoot.evaluate(element => getComputedStyle(element).zIndex), '1');

	await page.keyboard.press('Tab');
	assert.equal(await regionRoot.evaluate(element => getComputedStyle(element).zIndex), 'auto');
});

// A mouse-opened select keeps its outline above adjacent buttons while focus is in the popup.
test('FStack raises a select while its listbox is open', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountStack({ withButtons: true }));
	const region = page.getByRole('button', { name: 'Region', exact: true });
	const regionRoot = page.locator('.fui-select').filter({ has: region });
	const listbox = page.getByRole('listbox', { name: 'Region' });

	await region.click();
	await listbox.waitFor();
	assert.equal(await listbox.evaluate(element => element === document.activeElement), true);
	assert.equal(await regionRoot.evaluate(element => getComputedStyle(element).zIndex), '1');

	await page.getByRole('button', { name: 'Deploy', exact: true }).click();
	await listbox.waitFor({ state: 'hidden' });
	assert.equal(await regionRoot.evaluate(element => getComputedStyle(element).zIndex), 'auto');
});
