import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSelectFixture } from '../select/createSelectFixture.js';

const fixture = createSelectFixture('input_autocomplete');

// Hiding the clear button preserves manual text editing and can be toggled at runtime.
test('text autocomplete supports showClearButton', async t => {
	const page = await fixture(t, { modelValue: 'Berlin', showClearButton: false });
	const clear = page.getByRole('button', { name: 'Clear input' });
	assert.equal(await clear.count(), 0);
	await page.getByRole('combobox').fill('Paris');
	assert.equal(await page.evaluate(() => window.getValue()), 'Paris');
	assert.equal(await clear.count(), 0);
	await page.evaluate(() => window.setProps({ showClearButton: true }));
	await clear.click();
	assert.equal(await page.evaluate(() => window.getValue()), '');
	assert.equal(await clear.count(), 0);
});

// A nonempty text value submits without selecting a suggestion and resets to the initial string.
test('text autocomplete submits arbitrary text through the visible input', async t => {
	const page = await fixture(t, { required: true });
	const input = page.getByRole('combobox');
	await page.getByRole('button', { name: 'Submit' }).click();
	assert.equal(await page.evaluate(() => window.getSubmitCount()), 0);
	assert.equal(await page.locator('select, input[type="hidden"]').count(), 0);
	await input.fill('A city outside the catalog');
	assert.equal(await page.evaluate(() => window.getValue()), 'A city outside the catalog');
	await input.press('Enter');
	assert.equal(await page.evaluate(() => window.getSubmitCount()), 1);
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('choice')), 'A city outside the catalog');
	await page.getByRole('button', { name: 'Reset' }).click();
	await page.waitForFunction(() => window.getValue() === '');
	assert.equal(await input.inputValue(), '');
});

// Selecting a suggestion inserts its label, emits the option and retains DOM focus.
test('text autocomplete inserts a string instead of the suggestion ID', async t => {
	const page = await fixture(t, {
		localOptions: [{ value: 0, label: 'Berlin' }, { value: 1, label: 'Bern', disabled: true }],
	});
	const input = page.getByRole('combobox');
	await input.fill('ber');
	await page.getByRole('option', { name: 'Berlin' }).waitFor();
	await input.press('ArrowDown');
	await input.press('Enter');
	assert.equal(await input.inputValue(), 'Berlin');
	assert.equal(await page.evaluate(() => window.getValue()), 'Berlin');
	assert.deepEqual(await page.evaluate(() => window.getSelectedSuggestion()), { value: 0, label: 'Berlin' });
	assert.ok(await input.evaluate(el => el === document.activeElement));
	await input.fill('Free text');
	await input.press('Escape');
	assert.equal(await input.inputValue(), 'Free text');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
});

// Editing while a request is pending invalidates that response even if the handler ignores abort.
test('text autocomplete drops stale suggestions and allows keyboard pagination', async t => {
	const page = await fixture(t, {});
	await page.evaluate(() => {
		window.requests = [];
		return window.setProps({
			requestHandler: (text, page, { signal }) => new Promise(resolve => window.requests.push({ text, page, signal, resolve })),
		});
	});
	const input = page.getByRole('combobox');
	await input.fill('old');
	await input.fill('recent');
	await page.evaluate(() => {
		const old = window.requests.find(request => request.text === 'old');
		if (!old.signal.aborted) throw new Error('Expected old query to be cancelled');
		window.requests.find(request => request.text === 'recent').resolve({ options: [{ value: 1, label: 'Recent' }], hasNext: true });
		old.resolve({ options: [{ value: 2, label: 'Stale' }], hasNext: false });
	});
	await page.getByRole('option', { name: 'Recent' }).waitFor();
	await input.press('ArrowDown');
	await input.press('ArrowDown');
	await page.waitForFunction(() => window.requests.some(request => request.page === 2));
	await page.evaluate(() => window.requests.find(request => request.page === 2).resolve({
		options: [{ value: 3, label: 'Also recent' }], hasNext: false,
	}));
	await page.getByRole('option', { name: 'Also recent' }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Recent', 'Also recent']);
});
