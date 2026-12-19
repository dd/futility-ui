import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSelectFixture } from '../createSelectFixture.js';

const fixture = createSelectFixture('multi-combo');

// Hiding the clear button still allows changing the selected options individually.
test('multi-combo supports showClearButton', async t => {
	const page = await fixture(t, {
		modelValue: ['a'], showClearButton: false,
		localOptions: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }],
	});
	const clear = page.getByRole('button', { name: 'Clear input' });
	assert.equal(await clear.count(), 0);
	await page.getByRole('combobox').click();
	await page.getByRole('option', { name: 'Alpha' }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), []);
	await page.getByRole('option', { name: 'Beta' }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['b']);
	assert.equal(await clear.count(), 0);
	await page.evaluate(() => window.setProps({ showClearButton: true }));
	assert.equal(await clear.count(), 1);
});

// Selected values are resolved in one batch and their labels survive filtering and toggling.
test('multi-combo retains selected labels, query and focus across choices', async t => {
	const page = await fixture(t, { modelValue: [5, 6] });
	await page.evaluate(() => {
		window.resolutionCalls = [];
		return window.setProps({
			requestCurrentHandler: (values) => {
				window.resolutionCalls.push(values);
				return [{ value: 6, label: 'Vienna' }, { value: 5, label: 'Paris' }];
			},
			requestHandler: (query) => ({
				options: [{ value: 0, label: 'Berlin' }, { value: 5, label: 'Paris' }].filter(option => option.label.toLowerCase().includes(query)),
				hasNext: false,
			}),
		});
	});
	const input = page.getByRole('combobox');
	const summary = page.locator('.fui-select-combo-label');
	await summary.filter({ hasText: 'Paris, Vienna' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.resolutionCalls), [[5, 6]]);
	await input.fill('ber');
	const listbox = page.getByRole('listbox');
	assert.equal(await listbox.getAttribute('aria-multiselectable'), 'true');
	const berlin = listbox.getByRole('option', { name: 'Berlin' });
	await berlin.waitFor();
	await input.press('ArrowDown');
	await input.press('Enter');
	assert.equal(await berlin.getAttribute('aria-selected'), 'true');
	assert.equal(await input.inputValue(), 'ber');
	assert.ok(await input.evaluate(el => el === document.activeElement));
	assert.equal(await summary.textContent(), 'Paris, Vienna, Berlin');
	await input.fill('par');
	const paris = listbox.getByRole('option', { name: 'Paris' });
	await paris.waitFor();
	assert.equal(await paris.getAttribute('aria-selected'), 'true');
	await paris.click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), [6, 0]);
	await input.press('Escape');
	await listbox.waitFor({ state: 'hidden' });
	assert.equal(await input.inputValue(), '');
	assert.equal(await summary.textContent(), 'Vienna, Berlin');
	assert.deepEqual(await page.evaluate(() => window.resolutionCalls), [[5, 6]]);
});

// Native form validation, repeated fields and resets work with a multiple model.
test('multi-combo validates and submits repeated entries, then restores the initial array', async t => {
	const page = await fixture(t, {
		required: true,
		localOptions: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }],
	});
	await page.getByRole('button', { name: 'Submit' }).click();
	await page.getByRole('alert').waitFor();
	const input = page.getByRole('combobox');
	await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'combobox');
	await input.click();
	for (const label of ['Beta', 'Alpha']) await page.getByRole('option', { name: label }).click();
	await input.press('Escape');
	await page.getByRole('button', { name: 'Submit' }).click();
	assert.equal(await page.evaluate(() => window.getSubmitCount()), 1);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), ['b', 'a']);
	await page.getByRole('button', { name: 'Reset' }).click();
	await page.waitForFunction(() => window.getValue().length === 0);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), []);
});

// The stale resolver cannot restore labels for a selection that has since changed.
test('multi-combo ignores a stale batch resolver result', async t => {
	const page = await fixture(t, { modelValue: [8, 9] });
	await page.evaluate(() => {
		window.resolutions = [];
		return window.setProps({
			requestCurrentHandler: (values, { signal }) => new Promise(resolve => {
				window.resolutions.push({ values, signal, resolve });
			}),
		});
	});
	await page.waitForFunction(() => window.resolutions.length === 1);
	await page.evaluate(() => window.setValue([9, 10]));
	await page.waitForFunction(() => window.resolutions.length === 2);
	await page.evaluate(() => {
		const [old, current] = window.resolutions;
		if (!old.signal.aborted) throw new Error('Old resolution was not cancelled');
		current.resolve([{ value: 9, label: 'Fresh' }, { value: 10, label: 'New' }]);
		old.resolve([{ value: 8, label: 'Removed' }, { value: 9, label: 'Stale' }]);
	});
	await page.locator('.fui-select-combo-label').filter({ hasText: 'Fresh, New' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), [9, 10]);
});


// The opening selection stays pinned across toggles, filtered searches and duplicate result rows.
test('multi-combo selectedFirst only reorders changed selections on reopening', async t => {
	const page = await fixture(t, { modelValue: [9, 8], selectedFirst: true });
	await page.evaluate(() => window.setProps({
		requestCurrentHandler: values => values.map(value => ({ value, label: value === 9 ? 'Sydney' : 'Bern' })),
		requestHandler: (query, page) => {
			if (query) return { options: [{ value: 1, label: 'Berlin' }, { value: 8, label: 'Bern' }], hasNext: false };
			if (page === 1) return { options: [{ value: 1, label: 'Berlin' }], hasNext: true };
			return {
				options: [
					{ value: 9, label: 'Sydney updated' },
					{ value: 8, label: 'Bern updated', disabled: true },
					{ value: 4, label: 'Rome' },
				],
				hasNext: false,
			};
		},
	}));
	const input = page.getByRole('combobox');
	await page.locator('.fui-select-combo-label').filter({ hasText: 'Sydney, Bern' }).waitFor();
	await input.click();
	const rows = page.getByRole('option');
	await page.getByRole('option', { name: 'Berlin' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['✓Sydney', '✓Bern', 'Berlin']);
	await page.getByRole('option', { name: 'Sydney' }).click();
	await page.getByRole('option', { name: 'Berlin' }).click();
	assert.deepEqual(await rows.allTextContents(), ['Sydney', '✓Bern', '✓Berlin']);
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByRole('option', { name: 'Rome' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Sydney updated', '✓Bern updated', '✓Berlin', 'Rome']);
	assert.equal(await rows.nth(1).getAttribute('aria-disabled'), 'true');
	await input.fill('ber');
	await page.getByRole('option', { name: 'Bern', exact: true }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['✓Berlin', '✓Bern']);
	await input.fill('');
	await page.getByRole('option', { name: 'Sydney updated' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Sydney updated', '✓Bern', '✓Berlin']);
	await input.press('Escape');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
	await input.click();
	await page.getByRole('option', { name: 'Berlin', exact: true }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['✓Bern', '✓Berlin']);
});


// HTML serialization preserves the number of selections even for null and other falsy values.
test('multi-combo serializes empty and falsy selections without changing the model', async t => {
	const page = await fixture(t);
	const entries = () => page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice'));
	for (const [values, expected] of [[[], []], [[null], ['']], [[''], ['']], [[0, false], ['0', 'false']]]) {
		await page.evaluate(next => window.setValue(next), values);
		assert.deepEqual(await entries(), expected);
		assert.deepEqual(await page.evaluate(() => window.getValue()), values);
	}
	await page.evaluate(async () => {
		await window.setProps({ serializeValue: value => JSON.stringify(value) });
		await window.setValue([null, '']);
	});
	assert.deepEqual(await entries(), ['null', '""']);
});
