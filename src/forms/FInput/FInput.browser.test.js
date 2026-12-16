import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FInput/FInput.browser.fixture.js', 'mountInput', {
	plugins: [tailwindcss()],
});

// Controls inside FInput receive its stroke defaults, and a slotted icon can override them.
test('FInput uses 1.6 px for its clear icon and respects an explicit slot override', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountInput('text', false, true, 2));
	const stroke = name => page.locator(`.fui-icon-${name}`).evaluate(element =>
		getComputedStyle(element).getPropertyValue('--fui-icon-stroke-width'));
	assert.equal(await stroke('close'), '1.6');
	assert.equal(await stroke('search_outline'), '2');
	await page.locator('.fui-input').evaluate(element => element.style.setProperty('--fui-icon-stroke-width', '1'));
	assert.equal(await stroke('close'), '1');
	assert.equal(await stroke('search_outline'), '2');
});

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

// Disabled text fields disable their clear buttons and keep the current value.
test('FInput updates the disabled state of its input and clear action', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountInput('text', false));
	await page.evaluate(() => window.setInputDisabled(true));
	assert.equal(await page.getByRole('textbox').isDisabled(), true);
	const clear = page.getByRole('button', { name: 'Clear input', includeHidden: true });
	assert.equal(await clear.isDisabled(), true);
	assert.equal(await clear.isVisible(), false);
	await clear.dispatchEvent('click');
	assert.equal(await page.evaluate(() => window.getValue()), 'sample value');
});

for (const type of ['text', 'password']) {
	// Native attributes update even when the input type stays the same.
	test(`FInput updates the accessible label on ${type} inputs`, async t => {
		const page = await fixture(t);
		await page.evaluate(type => window.mountInput(type, false), type);
		await page.evaluate(() => window.setInputLabel('New label'));
		assert.equal(await page.locator('input').getAttribute('aria-label'), 'New label');
	});
}
