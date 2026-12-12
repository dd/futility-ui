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

// Distinct localized tab names can be selected independently without explicit slugs.
test('FTabs supports localized tab names', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTabs());
	await page.getByRole('button', { name: 'Настройки' }).click();
	assert.equal(await page.evaluate(() => window.getActiveTab()), 'настройки');
	assert.equal(await page.locator('.fui-tabs-button.is-active').textContent(), 'Настройки');
	assert.equal(await page.locator('.fui-tabs-body').textContent(), 'Настройки content');
});

// Removing every tab clears selection so a later tab can become active.
test('FTabs restores selection when tabs are added to an empty container', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTabs());
	await page.waitForFunction(() => window.getActiveTab() === 'обзор');
	await page.evaluate(() => window.setTabs([]));
	assert.equal(await page.evaluate(() => window.getActiveTab()), undefined);
	await page.evaluate(() => window.setTabs(['Новая вкладка']));
	assert.equal(await page.evaluate(() => window.getActiveTab()), 'новая-вкладка');
	assert.equal(await page.locator('.fui-tabs-body').textContent(), 'Новая вкладка content');
});

for (const scheme of ['light', 'dark']) {
	// A narrow container wraps its tabs while preserving their active indicator.
	test(`FTabs wraps its header in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => window.mountTabs(scheme), scheme);
		await page.evaluate(() => window.setTabs(['Overview', 'Configuration', 'Diagnostics']));
		const header = page.locator('.fui-tabs-header');
		const tops = await header.getByRole('button').evaluateAll(buttons => buttons.map(button => button.offsetTop));
		assert.ok(tops[2] > tops[0]);
		const active = header.locator('.is-active');
		assert.notEqual(await active.evaluate(button => getComputedStyle(button, '::after').backgroundColor), 'rgba(0, 0, 0, 0)');
	});

	// The switch label uses the defined line height in either color scheme.
	test(`FControlLabel aligns its label with the switch in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => window.mountSwitchLabel(scheme), scheme);
		const label = page.locator('label').filter({ has: page.getByRole('switch', { name: 'Notifications' }) });
		assert.equal(await label.evaluate(element => getComputedStyle(element).lineHeight), '20px');
	});
}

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

// A replacement trigger opens the panel and receives focus on Escape.
test('FDropdown follows a replacement in the trigger slot', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountDropdown());
	await page.evaluate(() => window.replaceDropdownTrigger());
	const trigger = page.getByRole('button', { name: 'New trigger' });
	await trigger.click();
	await page.getByText('Dropdown panel').waitFor();
	await trigger.press('Escape');
	await page.getByText('Dropdown panel').waitFor({ state: 'hidden' });
	assert.equal(await trigger.evaluate(element => element === document.activeElement), true);
});
