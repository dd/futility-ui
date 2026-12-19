import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSelectFixture } from '../createSelectFixture.js';

const fixture = createSelectFixture(true);

// The clear button can be hidden without disabling individual changes or optional submission.
test('multiple selection supports showClearButton', async t => {
	const page = await fixture(t, { modelValue: ['a'], showClearButton: false });
	const clear = page.getByRole('button', { name: 'Clear selection' });
	assert.equal(await clear.count(), 0);
	await page.locator('.fui-multi-select-trigger').click();
	await page.getByRole('option', { name: 'Alpha' }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), []);
	await page.getByRole('option', { name: 'Beta' }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['b']);
	assert.equal(await clear.count(), 0);
	await page.evaluate(() => window.setProps({ showClearButton: true }));
	assert.equal(await clear.count(), 1);
});

// Toggling a grouped option must leave the current list and keyboard highlight in place.
test('multiple selection pins the opening selection until the next open', async t => {
	const page = await fixture(t, {
		selectedFirst: true, modelValue: ['b'],
		optionList: [{ label: 'Group', options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }] }],
	});
	const trigger = page.locator('.fui-multi-select-trigger');
	await trigger.press('ArrowDown');
	const list = page.getByRole('listbox');
	assert.equal(await list.getAttribute('aria-multiselectable'), 'true');
	const options = list.getByRole('option');
	assert.deepEqual(await options.allTextContents().then(texts => texts.map(s => s.replace('✓', '').trim())), ['Beta', 'Alpha']);
	await list.press('Space');
	await list.press('ArrowDown');
	await list.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['a']);
	assert.equal(await options.nth(1).getAttribute('aria-selected'), 'true');
	await list.press('Escape');
	await trigger.click();
	assert.match(await options.first().textContent(), /Alpha/);
});

// FormData keeps all external values, including unavailable ones, and reset restores them.
test('multiple selection validates, serializes and resets the array', async t => {
	const page = await fixture(t, { modelValue: ['missing', 'a'] });
	const entries = () => page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice'));
	assert.deepEqual(await entries(), ['missing', 'a']);
	await page.getByRole('button', { name: 'Clear selection' }).click();
	assert.deepEqual(await entries(), []);
	await page.evaluate(() => window.setProps({ required: true }));
	await page.getByText('Submit', { exact: true }).click();
	await page.getByRole('alert').waitFor();
	await page.getByText('Reset', { exact: true }).click();
	await page.waitForFunction(() => window.getValue().length === 2);
	assert.deepEqual(await entries(), ['missing', 'a']);
});

// A native selection change must retain externally selected disabled or unloaded values.
test('native multiple picker updates the model and submits repeated entries', async t => {
	const page = await fixture(t, { nativeOnMobile: true, modelValue: ['missing', 'a'],
		optionList: [{ value: 'a', label: 'Alpha', disabled: true }, { value: 'b', label: 'Beta' }],
	}, true);
	await page.locator('.fui-multi-select-picker').selectOption({ label: 'Beta' });
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['missing', 'a', 'b']);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), ['missing', 'a', 'b']);
});
