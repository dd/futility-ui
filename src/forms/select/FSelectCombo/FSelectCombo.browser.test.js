import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSelectFixture } from '../createSelectFixture.js';

const fixture = createSelectFixture('combo');

// Hiding the clear button keeps selection and deselection through the option list available.
test('combo supports showClearButton', async t => {
	const page = await fixture(t, {
		modelValue: 'a', showClearButton: false,
		localOptions: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }],
	});
	const clear = page.getByRole('button', { name: 'Clear input' });
	assert.equal(await clear.count(), 0);
	const input = page.getByRole('combobox');
	await input.click();
	await page.getByRole('option', { name: 'Alpha' }).click();
	assert.equal(await page.evaluate(() => window.getValue()), null);
	await input.click();
	await page.getByRole('option', { name: 'Beta' }).click();
	assert.equal(await page.evaluate(() => window.getValue()), 'b');
	assert.equal(await clear.count(), 0);
	await page.evaluate(() => window.setProps({ showClearButton: true }));
	assert.equal(await clear.count(), 1);
});

// The combobox keeps DOM focus in the input and submits the selected value, including zero.
test('combo filters locally, selects with the keyboard and submits the option value', async t => {
	const page = await fixture(t, {
		required: true,
		localOptions: [{ label: 'Numbers', options: [{ value: 0, label: 'Zero' }, { value: 1, label: 'One' }] }],
	});
	await page.getByText('Submit', { exact: true }).click();
	await page.getByRole('alert').waitFor();
	const input = page.getByRole('combobox');
	await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'combobox');
	await input.fill('zer');
	await page.getByRole('group', { name: 'Numbers' }).getByRole('option', { name: 'Zero' }).waitFor();
	assert.equal(await page.getByRole('option').count(), 1);
	await input.press('ArrowDown');
	const activeId = await input.getAttribute('aria-activedescendant');
	assert.equal(await page.getByRole('option', { name: 'Zero' }).getAttribute('id'), activeId);
	assert.ok(await input.evaluate(el => el === document.activeElement));
	await input.press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 0);
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('choice')), '0');
	await page.getByText('Reset', { exact: true }).click();
	await page.waitForFunction(() => window.getValue() === null);
});

// A handler that ignores abort must still be prevented from replacing the current results.
test('combo discards stale pages and resolves the current label independently', async t => {
	const page = await fixture(t, { modelValue: 7 });
	await page.evaluate(() => {
		window.requests = [];
		window.setProps({
			requestHandler: (query, page, { signal }) => new Promise(resolve => {
				window.requests.push({ query, page, signal, resolve });
			}),
			requestCurrentHandler: async value => ({ value, label: 'Selected city' }),
		});
	});
	await page.getByText('Selected city', { exact: true }).waitFor();
	const input = page.getByRole('combobox');
	await input.fill('old');
	await input.fill('new');
	await page.evaluate(() => {
		const old = window.requests.find(request => request.query === 'old');
		if (!old.signal.aborted) throw new Error('Previous request was not aborted');
		window.requests.find(request => request.query === 'new').resolve({
			options: [{ value: 1, label: 'First' }], hasNext: true,
		});
		old.resolve({ options: [{ value: 2, label: 'Stale' }], hasNext: false });
	});
	await page.getByRole('option', { name: 'First' }).waitFor();
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.evaluate(() => window.requests.find(request => request.page === 2).resolve({
		options: [{ value: 1, label: 'Duplicate' }, { value: 3, label: 'Second' }], hasNext: false,
	}));
	await page.getByRole('option', { name: 'Second' }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents().then(labels => labels.map(text => text.trim())), ['First', 'Second']);
});


// Empty searches promote the current row without changing keyboard identity or filtered order.
test('combo selectedFirst keeps the handler order while searching', async t => {
	const page = await fixture(t, {
		modelValue: 1,
		selectedFirst: true,
		localOptions: [
			{ value: 0, label: 'Berlin' },
			{ label: 'Other capitals', options: [{ value: 1, label: 'Bern' }, { value: 2, label: 'Paris' }] },
		],
	});
	const input = page.getByRole('combobox');
	const rows = page.getByRole('option');
	await input.click();
	await page.getByRole('option', { name: 'Bern' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Bern', 'Berlin', 'Paris']);
	await input.press('ArrowDown');
	assert.equal(await input.getAttribute('aria-activedescendant'), await rows.first().getAttribute('id'));
	await input.fill('ber');
	await page.getByRole('group', { name: 'Other capitals' }).getByRole('option', { name: 'Bern' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Berlin', 'Bern']);
	await input.fill('par');
	await page.getByRole('option', { name: 'Paris' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Paris']);
	await input.fill('');
	await page.getByRole('option', { name: 'Bern' }).waitFor();
	assert.equal(await rows.first().textContent(), 'Bern');
});


// Failed requests have their own status. A retry can still return a genuinely empty result.
test('combo replaces the empty state with a first-page error until retry succeeds', async t => {
	const page = await fixture(t, {});
	await page.evaluate(() => {
		let attempts = 0;
		return window.setProps({
			requestHandler: () => {
				if (++attempts === 1) throw new Error('Offline');
				return { options: [], hasNext: false };
			},
		});
	});
	await page.getByRole('combobox').click();
	await page.getByText('Could not load options', { exact: true }).waitFor();
	assert.equal(await page.getByText('No options', { exact: true }).count(), 0);
	await page.getByRole('button', { name: 'Retry' }).click();
	await page.getByText('No options', { exact: true }).waitFor();
	assert.equal(await page.getByRole('button', { name: 'Retry' }).count(), 0);
});

// A failed next page leaves the existing options available and retries that same page.
test('combo keeps the options already loaded when the next page fails', async t => {
	const page = await fixture(t, {});
	await page.evaluate(() => {
		let failed = false;
		return window.setProps({
			requestHandler: (_query, page) => {
				if (page === 1) return { options: [{ value: 'a', label: 'Alpha' }], hasNext: true };
				if (!failed) {
					failed = true;
					throw new Error('Offline');
				}
				return { options: [{ value: 'b', label: 'Beta' }], hasNext: false };
			},
		});
	});
	await page.getByRole('combobox').click();
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByText('Could not load more options', { exact: true }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Alpha']);
	await page.getByRole('button', { name: 'Retry' }).click();
	await page.getByRole('option', { name: 'Beta' }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Alpha', 'Beta']);
});


// A known selection is visible before its results page, then takes the fresh row's data.
test('combo pins the resolved selection and merges it with the later page', async t => {
	const page = await fixture(t, { modelValue: 9, selectedFirst: true });
	await page.evaluate(() => window.setProps({
		requestCurrentHandler: () => ({ value: 9, label: 'Selected' }),
		requestHandler: (_query, page) => page === 1
			? { options: [{ value: 1, label: 'First' }], hasNext: true }
			: { options: [{ value: 9, label: 'Selected now unavailable', disabled: true }, { value: 2, label: 'Second' }], hasNext: false },
	}));
	await page.getByText('Selected', { exact: true }).waitFor();
	await page.getByRole('combobox').click();
	await page.getByRole('option', { name: 'First' }).waitFor();
	const rows = page.getByRole('option');
	assert.deepEqual(await rows.allTextContents(), ['Selected', 'First']);
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByRole('option', { name: 'Second' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Selected now unavailable', 'First', 'Second']);
	assert.equal(await rows.first().getAttribute('aria-disabled'), 'true');
});

// An unknown selection discovered while paging keeps its position until reopening.
test('combo leaves a selection discovered on a later page in place', async t => {
	const page = await fixture(t, { modelValue: 9, selectedFirst: true });
	await page.evaluate(() => window.setProps({
		requestHandler: (_query, page) => page === 1
			? { options: [{ value: 1, label: 'First' }], hasNext: true }
			: { options: [{ value: 9, label: 'Selected' }], hasNext: false },
	}));
	const input = page.getByRole('combobox');
	const rows = page.getByRole('option');
	await input.click();
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByRole('option', { name: 'Selected' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['First', 'Selected']);
	await input.press('Escape');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
	await input.click();
	await page.getByRole('option', { name: 'First' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Selected', 'First']);
});

// ArrowDown can load and retry a page without losing the active row or consuming Tab.
test('combo pages and retries with ArrowDown at the last enabled option', async t => {
	const page = await fixture(t, {});
	await page.evaluate(() => {
		let failed = false;
		return window.setProps({
			requestHandler: (_query, page) => {
				if (page === 1) return {
					options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Unavailable', disabled: true }],
					hasNext: true,
				};
				if (!failed) {
					failed = true;
					throw new Error('Offline');
				}
				return { options: [{ value: 'c', label: 'Gamma' }], hasNext: false };
			},
		});
	});
	const input = page.getByRole('combobox');
	const alpha = page.getByRole('option', { name: 'Alpha' });
	await input.click();
	await alpha.waitFor();
	await input.press('ArrowDown');
	await input.press('ArrowDown');
	await page.getByText('Could not load more options', { exact: true }).waitFor();
	assert.equal(await input.getAttribute('aria-activedescendant'), await alpha.getAttribute('id'));
	await input.press('ArrowDown');
	const gamma = page.getByRole('option', { name: 'Gamma' });
	await gamma.waitFor();
	assert.equal(await input.getAttribute('aria-activedescendant'), await alpha.getAttribute('id'));
	await input.press('ArrowDown');
	assert.equal(await input.getAttribute('aria-activedescendant'), await gamma.getAttribute('id'));
	await input.press('Tab');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
	assert.ok(await page.getByRole('button', { name: 'Submit' }).evaluate(el => el === document.activeElement));
});
