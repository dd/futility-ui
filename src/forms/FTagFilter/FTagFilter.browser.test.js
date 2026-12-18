import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FTagFilter/FTagFilter.browser.fixture.js', 'mountTagFilter', {
	plugins: [tailwindcss()],
});

const options = [
	{ value: 'draft', label: 'Draft' },
	{ value: 'blocked', label: 'Blocked' },
];

// The standalone filter has independent models for the selected tags and exclusion mode.
test('switching between inclusion and exclusion preserves selection', async t => {
	const page = await fixture(t);
	await page.evaluate(optionList => window.mountTagFilter({
		optionList, label: 'Order status',
	}, { values: ['draft'], exclude: false }), options);

	const panel = page.getByRole('group', { name: 'Order status' });
	const mode = panel.getByRole('switch', { name: 'Exclude selected options' });
	await mode.waitFor();
	assert.equal(await mode.isChecked(), false);
	assert.equal(await panel.getByText('Only selected').isVisible(), true);

	await mode.press('Space');
	assert.equal(await mode.isChecked(), true);
	assert.equal(await panel.getByText('Except selected').isVisible(), true);
	assert.equal(await panel.evaluate(el => el.classList.contains('fui-tag-filter-exclude')), true);
	assert.deepEqual(await page.evaluate(() => window.getFilter()), { values: ['draft'], exclude: true });

	await panel.getByRole('checkbox', { name: 'Blocked' }).press('Space');
	assert.deepEqual(await page.evaluate(() => window.getFilter()), { values: ['draft', 'blocked'], exclude: true });
	await panel.getByRole('button', { name: 'Clear' }).click();
	assert.deepEqual(await page.evaluate(() => window.getFilter()), { values: [], exclude: true });

	await mode.press('Space');
	assert.deepEqual(await page.evaluate(() => window.getFilter()), { values: [], exclude: false });
});

// Locking the mode independently still allows editing the values and clearing the selection.
test('mode restrictions preserve independent tag editing', async t => {
	const page = await fixture(t);
	await page.evaluate(optionList => window.mountTagFilter({
		optionList, modeDisabled: true, modeTexts: { modeLabel: 'Exclude statuses' },
	}, { values: ['draft'], exclude: true }), options);

	const mode = page.getByRole('switch', { name: 'Exclude statuses' });
	await mode.waitFor();
	assert.equal(await mode.isDisabled(), true);
	await page.getByRole('button', { name: 'Clear' }).click();
	assert.deepEqual(await page.evaluate(() => window.getFilter()), { values: [], exclude: true });
});

// The read-only filter keeps both fields focusable but prevents keyboard edits.
test('read-only filter prevents changes to either model', async t => {
	const page = await fixture(t);
	await page.evaluate(optionList => window.mountTagFilter({
		optionList, readonly: true,
	}, { values: ['draft'], exclude: false }), options);
	const mode = page.getByRole('switch', { name: 'Exclude selected options' });
	await mode.press('Space');
	await page.getByRole('checkbox', { name: 'Draft' }).press('Space');
	assert.equal(await page.getByRole('button', { name: 'Clear' }).isDisabled(), true);
	assert.deepEqual(await page.evaluate(() => window.getFilter()), { values: ['draft'], exclude: false });
});

// An explicit option palette and a group palette remain the same when the filter mode changes.
test('custom and group chip colors are preserved in both filter modes', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTagFilter({
		class: 'order-filter',
		optionList: [
			{ value: 'draft', label: 'Draft' },
			{ value: 'dispatched', label: 'Dispatched', color: 'custom-teal' },
			{ label: 'Issues', color: 'red', options: [{ value: 'blocked', label: 'Blocked' }] },
		],
	}, { values: ['draft', 'dispatched', 'blocked'], exclude: false }));
	await page.addStyleTag({ content: '.order-filter [data-color="custom-teal"] { --fui-chip-color: rgb(17, 94, 89); --fui-chip-bg: rgb(204, 251, 241); }' });

	const surface = page.locator('.order-filter [data-color="surface"]');
	const custom = page.locator('.order-filter [data-color="custom-teal"]');
	const group = page.locator('.order-filter [data-color="red"]');
	const mode = page.getByRole('switch', { name: 'Exclude selected options' });
	await mode.waitFor();

	const palette = locator => locator.evaluate(el => getComputedStyle(el).getPropertyValue('--fui-chip-bg').trim());
	const before = await Promise.all([surface, custom, group].map(palette));
	assert.equal(before[1], 'rgb(204, 251, 241)');

	await mode.press('Space');
	const after = await Promise.all([surface, custom, group].map(palette));
	assert.notEqual(after[0], before[0]);
	assert.deepEqual(after.slice(1), before.slice(1));
});
