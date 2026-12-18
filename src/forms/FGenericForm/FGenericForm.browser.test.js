import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FGenericForm/FGenericForm.browser.fixture.js', 'mountGenericForm');

// The built-in select widget preserves a legacy empty option and its model value.
test('generic form select supports an explicit empty option', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSelectWidget(false, 'none'));
	const trigger = page.getByRole('button', { name: 'Plan' });
	assert.match(await trigger.textContent(), /Choose a plan/);

	await trigger.click();
	await page.getByRole('option', { name: 'Pro', exact: true }).click();
	assert.equal(await page.evaluate(() => window.getValue().choice), 'pro');

	await trigger.click();
	await page.getByRole('option', { name: 'Choose a plan', exact: true }).click();
	assert.equal(await page.evaluate(() => window.getValue().choice), 'none');
});


// A required field with the legacy null placeholder must require a real choice.
test('generic form select keeps its required placeholder invalid', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSelectWidget(true, null));
	const trigger = page.getByLabel('Plan');
	await trigger.waitFor();
	assert.equal(await page.locator('select').evaluate(select => select.checkValidity()), false);
	await trigger.click();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Pro']);
	await page.getByRole('option', { name: 'Pro', exact: true }).click();
	assert.equal(await page.locator('select').evaluate(select => select.checkValidity()), true);
});


// Static multiselect writes an array to the form and submits repeated entries.
test('generic form multiselect saves multiple choices', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'multiselect',
		label: 'Regions',
		choices: [{ value: 'eu', label: 'Europe' }, { value: 'as', label: 'Asia' }],
		fields: [{ fieldName: 'regions', required: true }],
	}]));
	await page.getByLabel('Regions').click();
	await page.getByRole('option', { name: 'Europe', exact: true }).click();
	await page.getByRole('option', { name: 'Asia', exact: true }).click();

	assert.deepEqual(await page.evaluate(() => window.getValue()), { regions: ['eu', 'as'] });
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('regions')), ['eu', 'as']);
});


// A searchable select resolves an initial label and saves a numeric ID.
test('generic form select combo stores the selected ID', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSearchWidget('select_combo', 1));
	await page.getByText('Lisbon', { exact: true }).waitFor();
	const input = page.getByLabel('City');
	assert.equal(await input.getAttribute('data-widget'), 'select_combo');
	await input.fill('Ber');
	await page.getByRole('option', { name: 'Berlin city', exact: true }).click();

	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: 0 });
	assert.deepEqual(await page.evaluate(() => window.getChosenOption()), { value: 0, label: 'Berlin' });
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('city')), '0');
});


// Batch resolution keeps the initial label visible before another value is selected.
test('generic form multiselect combo resolves preselected IDs and appends the next ID', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSearchWidget('multiselect_combo', [1]));
	await page.getByText('Lisbon', { exact: true }).waitFor();
	await page.getByLabel('City').fill('Ber');
	await page.getByRole('option', { name: 'Berlin city', exact: false }).click();

	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: [1, 0] });
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('city')), ['1', '0']);
});


// Text autocomplete writes typed text and the configured suggestion text to the form.
test('generic form input autocomplete stores text without selecting an ID', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'input_autocomplete',
		label: 'City',
		requestHandler: text => ({
			options: 'Berlin'.toLowerCase().includes(text.toLowerCase()) ? [{ value: 0, label: 'Berlin' }] : [],
			hasNext: false,
		}),
		getSuggestionText: option => option.label.toUpperCase(),
		fields: [{ fieldName: 'city', required: true }],
	}]));
	const input = page.getByLabel('City');
	await input.fill('Custom city');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: 'Custom city' });
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('city')), 'Custom city');

	await input.fill('Ber');
	await page.getByRole('option', { name: 'Berlin', exact: true }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: 'BERLIN' });
});


// The generic form uses local choices and stores values in its array field.
test('generic form tags accepts local suggestions', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tags',
		label: 'Labels',
		choices: [{ value: 'vue', label: 'Vue' }],
		allowCreate: false,
		fields: [{ fieldName: 'labels' }],
	}]));
	await page.getByLabel('Labels').fill('vue');
	await page.getByRole('option', { name: 'Vue', exact: true }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { labels: ['vue'] });
});

// Compact file fields forward metadata and store a real file in the model and native form.
test('generic form file field stores and submits the selected file', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'file',
		label: 'Document',
		accept: '.txt',
		fields: [{ fieldName: 'document', required: true }],
	}]));
	const input = page.getByLabel('Document');
	assert.equal(await input.getAttribute('accept'), '.txt');
	assert.equal(await input.evaluate(element => element.validity.valueMissing), true);
	await input.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('Notes') });

	const result = await input.evaluate(async element => {
		const [selected] = window.getValue().document;
		const submitted = new FormData(element.form).get('document');
		return {
			selected: selected instanceof File && selected.name,
			submitted: await submitted.text(),
			valid: element.validity.valid,
		};
	});
	assert.deepEqual(result, { selected: 'notes.txt', submitted: 'Notes', valid: true });
});

// The file area forwards component options and submits each dropped file under the field name.
test('generic form file area stores multiple dropped files', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'file_area',
		label: 'Attachments',
		accept: 'image/*',
		multiple: true,
		fields: [{ fieldName: 'attachments', attrs: { browseColor: 'gray-200' } }],
	}]));
	const area = page.locator('.fui-file-select-area');
	await area.locator('.fui-b-color-gray-200').waitFor();
	const dataTransfer = await page.evaluateHandle(() => {
		const transfer = new DataTransfer();
		for (const name of ['first.png', 'second.png']) {
			transfer.items.add(new File(['image'], name, { type: 'image/png' }));
		}
		return transfer;
	});
	await area.dispatchEvent('drop', { dataTransfer, bubbles: true, cancelable: true });
	const result = await area.locator('input[type=file]').evaluate(element => ({
		selected: window.getValue().attachments.map(file => file.name),
		submitted: new FormData(element.form).getAll('attachments').map(file => file.name),
	}));
	assert.deepEqual(result, { selected: ['first.png', 'second.png'], submitted: ['first.png', 'second.png'] });
});


// Form widget metadata controls whether Enter accepts a differently cased label.
test('generic form tags forwards case-sensitive matching', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tags',
		label: 'Labels',
		choices: [{ value: 'vue', label: 'Vue' }],
		allowCreate: false,
		caseSensitive: true,
		fields: [{ fieldName: 'labels' }],
	}]));
	const input = page.getByRole('combobox', { name: 'Labels' });
	await input.fill('vue');
	await page.getByRole('option', { name: 'Vue', exact: true }).waitFor();
	await input.press('Enter');
	await page.getByRole('alert').getByText('Choose an option from the list.').waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { labels: [] });
});


// Button-only editing keeps the number in native submissions, including zero.
test('number picker submits button changes while direct input is locked', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'number_picker', disableInput: true, fields: [{ fieldName: 'quantity', default: 0 }],
	}]));
	const input = page.getByRole('spinbutton');
	const entries = () => input.evaluate(el => new FormData(el.form).getAll(el.name));
	assert.equal(await input.evaluate(el => el.readOnly), true);
	assert.deepEqual(await entries(), ['0']);
	await page.getByTitle('Increase').click();
	assert.deepEqual(await entries(), ['1']);
	assert.equal(await page.evaluate(() => window.getValue().quantity), 1);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'number_picker', fields: [{ fieldName: 'quantity', default: 1, disabled: true }],
	}]));
	assert.deepEqual(await entries(), []);
});


// The three switch positions have distinct HTML strings and typed model values.
test('nullable switch submits its three positions', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'switch', fields: [{ fieldName: 'enabled', allowNull: true }],
	}]));
	const select = page.locator('select[name="enabled"]');
	for (const [value, entry] of [[null, ''], [true, 'true'], [false, 'false']]) {
		assert.deepEqual(await select.evaluate(el => new FormData(el.form).getAll(el.name)), [entry]);
		assert.equal(await page.evaluate(() => window.getValue().enabled), value);
		await page.getByRole('checkbox').click();
	}
});


// Native controls keep empty text, skip disabled fields and submit only checked choices.
test('generic form submits successful native controls', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([
		{ type: 'text', fields: [{ fieldName: 'title', default: 'Original', readonly: true }] },
		{ type: 'textarea', fields: [{ fieldName: 'notes' }] },
		{ type: 'text', fields: [{ fieldName: 'ignored', disabled: true }] },
		{ type: 'checkbox', fields: [{ fieldName: 'flag' }] },
		{ type: 'switch', fields: [{ fieldName: 'active', default: true }] },
		{ type: 'radio', choices: [{ label: 'One', value: 1 }], fields: [{ fieldName: 'level' }] },
	]));
	for (const name of ['title', 'notes', 'ignored', 'flag', 'active', 'level']) {
		await page.locator(`[name="${name}"]`).waitFor({ state: 'attached' });
	}
	const entries = () => page.evaluate(() => Object.fromEntries(new FormData(document.querySelector('form'))));
	assert.deepEqual(await entries(), { title: 'Original', notes: '', active: 'on' });
	await page.locator('[name=flag]').check();
	await page.locator('[name=active]').uncheck();
	await page.locator('[name=level]').check();
	await page.locator('[name=notes]').fill('Updated');
	assert.deepEqual(await entries(), { title: 'Original', notes: 'Updated', flag: 'on', level: '1' });
});


// Locked choice fields retain keyboard focus, their checked state and their submitted value.
for (const [type, allowNull, initial] of [
	['checkbox', false, true], ['switch', false, false], ['switch', true, null], ['radio', false, 1],
]) {
	test(`readonly ${allowNull ? 'nullable ' : ''}${type} preserves selection on activation`, async t => {
		const page = await fixture(t);
		await page.evaluate(({ type, allowNull, initial }) => window.mountGenericForm([{
			type, choices: [{ label: 'One', value: 1 }, { label: 'Two', value: 2 }],
			fields: [{ fieldName: 'choice', default: initial, readonly: true, allowNull }],
		}]), { type, allowNull, initial });
		const control = page.locator('[aria-readonly=true]').first();
		await control.click();
		await control.press('Space');
		await control.press('ArrowRight');
		assert.ok(await control.evaluate(el => document.activeElement === el));
		if (type === 'radio') await page.getByRole('radio').nth(1).click();
		assert.equal(await page.evaluate(() => window.getValue().choice), initial);
		const expected = type === 'radio' ? ['1'] : allowNull ? [''] : initial ? ['on'] : [];
		assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), expected);
	});
}

// The readonly picker retains its tab stop while blocking typing and both step buttons.
test('readonly number picker keeps a focusable submitted number', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'number_picker', fields: [{ fieldName: 'quantity', readonly: true, default: 4 }],
	}]));
	const input = page.getByRole('spinbutton');
	await input.focus();
	await input.press('ArrowUp');
	await input.press('5');
	assert.equal(await input.evaluate(el => el.readOnly && el.tabIndex === 0), true);
	assert.equal(await page.getByTitle('Increase').isDisabled(), true);
	assert.equal(await page.getByTitle('Decrease').isDisabled(), true);
	assert.equal(await input.evaluate(el => new FormData(el.form).get(el.name)), '4');
});

// All four select widgets stay closed, focusable and submittable through form metadata.
for (const type of ['select', 'multiselect', 'select_combo', 'multiselect_combo']) {
	test(`readonly ${type} preserves its value on touch and keyboard activation`, async t => {
		const page = await fixture(t, { hasTouch: true, isMobile: true });
		await page.evaluate(type => window.mountGenericForm([{
			type, choices: [{ value: 3, label: 'Three' }],
			requestHandler: () => { window.readonlyRequested = true; return { options: [], hasNext: false }; },
			fields: [{ fieldName: 'choice', readonly: true, default: type.startsWith('multi') ? [3] : 3 }],
		}]), type);
		const control = page.getByRole('combobox');
		await control.tap();
		await control.press('ArrowDown');
		await control.press('Space');
		assert.equal(await control.getAttribute('aria-expanded'), 'false');
		assert.ok(await control.evaluate(el => el === document.activeElement));
		assert.equal(await page.getByRole('listbox').count(), 0);
		assert.ok(!await page.evaluate(() => window.readonlyRequested));
		assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), ['3']);
	});
}


// The tag filter can change its mode independently of the selected statuses.
test('generic form tag filter updates its two metadata fields', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tag_filter',
		label: 'Order status',
		choices: [
			{ value: 'draft', label: 'Draft' },
			{ value: 'blocked', label: 'Blocked' },
		],
		fields: [
			{ fieldName: 'statuses', default: ['draft'], attrs: { maxVisiblePx: null } },
			{ fieldName: 'exclude_statuses', default: false },
		],
	}]));
	const panel = page.getByRole('group', { name: 'Order status' });
	const mode = panel.getByRole('switch', { name: 'Exclude selected options' });
	assert.equal(await mode.isChecked(), false);
	assert.ok(await panel.evaluate(el => el.classList.contains('fui-tag-panel-size-m')));
	assert.ok(await panel.getByRole('button', { name: 'Clear' }).evaluate(el => el.classList.contains('fui-b-size-s')));
	await mode.press('Space');
	assert.equal(await mode.isChecked(), true);
	assert.deepEqual(await page.evaluate(() => window.getValue()), {
		statuses: ['draft'],
		exclude_statuses: true,
	});
	await panel.getByRole('checkbox', { name: 'Blocked' }).press('Space');
	assert.deepEqual(await page.evaluate(() => window.getValue()), {
		statuses: ['draft', 'blocked'],
		exclude_statuses: true,
	});
	await panel.getByRole('button', { name: 'Clear' }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), {
		statuses: [],
		exclude_statuses: true,
	});
});


// Without explicit defaults, a filter starts with an empty array and inclusion mode.
test('generic form initializes tag filter fields without explicit defaults', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tag_filter',
		label: 'Order status',
		choices: [{ value: 'draft', label: 'Draft' }],
		fields: [{ fieldName: 'statuses', attrs: { maxVisiblePx: null } }, { fieldName: 'exclude' }],
	}]));
	const panel = page.getByRole('group', { name: 'Order status' });
	const mode = panel.getByRole('switch', { name: 'Exclude selected options' });
	await mode.waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { statuses: [], exclude: false });
	assert.equal(await mode.isChecked(), false);
	await panel.getByRole('checkbox', { name: 'Draft' }).press('Space');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { statuses: ['draft'], exclude: false });
});


// A field error marks the entire tag filter panel as invalid.
test('generic form forwards a tag filter error to its panel', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tag_filter',
		label: 'Order status',
		choices: [{ value: 'draft', label: 'Draft' }],
		fields: [
			{ fieldName: 'statuses', default: [] },
			{ fieldName: 'exclude_statuses', default: false },
		],
	}], { exclude_statuses: 'Choose another filter mode.' }));
	const panel = page.getByRole('group', { name: 'Order status' });
	await panel.waitFor();
	assert.equal(await panel.getAttribute('aria-invalid'), 'true');
	assert.equal(await panel.evaluate(el => el.classList.contains('has-error')), true);
});


// A tag panel writes one array field and accepts grouped options, colors and panel attributes.
test('generic form tag panel saves selected values and supports panel actions', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tag_panel',
		label: 'Order status',
		choices: [
			{ value: 'draft', label: 'Draft' },
			{ label: 'Issues', color: 'red', options: [{ value: 'blocked', label: 'Blocked' }] },
		],
		fields: [{
			fieldName: 'statuses',
			default: ['draft'],
			attrs: { maxVisiblePx: null, chipColor: 'blue', texts: { clear: 'Reset' } },
		}],
	}]));

	const panel = page.getByRole('group', { name: 'Order status' });
	await panel.getByRole('checkbox', { name: 'Draft' }).waitFor();
	assert.equal(await panel.getByRole('checkbox', { name: 'Draft' }).isChecked(), true);
	assert.equal(await panel.locator('[data-color="blue"]').count(), 1);
	assert.equal(await panel.locator('[data-color="red"]').count(), 1);
	await panel.getByRole('checkbox', { name: 'Blocked' }).press('Space');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { statuses: ['draft', 'blocked'] });
	await panel.getByRole('button', { name: 'Reset' }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { statuses: [] });
	await panel.getByRole('button', { name: 'Select all' }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { statuses: ['draft', 'blocked'] });
});


// Field errors and read-only metadata are applied to the tag panel.
test('generic form tag panel forwards error and readonly states', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tag_panel',
		label: 'Order status',
		choices: [{ value: 'draft', label: 'Draft' }],
		fields: [{ fieldName: 'statuses', default: ['draft'], readonly: true, attrs: { maxVisiblePx: null } }],
	}], { statuses: 'Choose another status.' }));

	const panel = page.getByRole('group', { name: 'Order status' });
	await panel.waitFor();
	assert.equal(await panel.getAttribute('aria-invalid'), 'true');
	const tag = panel.getByRole('checkbox', { name: 'Draft' });
	assert.equal(await tag.getAttribute('aria-readonly'), 'true');
	await tag.press('Space');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { statuses: ['draft'] });
	assert.equal(await panel.getByRole('button', { name: 'Clear' }).isDisabled(), true);
});


// Number ranges store numeric bounds independently and allow either bound to be cleared.
test('number range supports zero and open-ended numeric bounds', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'number_range',
		label: 'Price range',
		fields: [
			{ fieldName: 'price_min', attrs: { min: 0, step: 0.01, 'aria-label': 'Minimum price' } },
			{ fieldName: 'price_max', allowNull: true, attrs: { 'aria-label': 'Maximum price' } },
		],
	}]));
	const range = page.getByRole('group', { name: 'Price range' });
	const min = range.getByRole('spinbutton', { name: 'Minimum price' });
	const max = range.getByRole('spinbutton', { name: 'Maximum price' });
	await min.waitFor();
	assert.equal(await min.getAttribute('step'), '0.01');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { price_min: '', price_max: null });
	await min.fill('0');
	await max.fill('42.5');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { price_min: 0, price_max: 42.5 });
	await max.fill('');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { price_min: 0, price_max: null });
	await min.fill('');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { price_min: '', price_max: null });
});

// Date ranges accept either bound and submit the ISO date under its own field name.
test('date range stores independent ISO dates and supports clearing', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'date_range',
		label: 'Created',
		fields: [
			{ fieldName: 'created_from' },
			{ fieldName: 'created_to', default: '2026-12-31' },
		],
	}]));
	const range = page.getByRole('group', { name: 'Created' });
	const from = range.getByLabel('From', { exact: true });
	const to = range.getByLabel('To', { exact: true });
	await from.waitFor();
	assert.equal(await from.getAttribute('type'), 'date');
	assert.equal(await to.inputValue(), '2026-12-31');
	await from.fill('2026-12-01');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { created_from: '2026-12-01', created_to: '2026-12-31' });
	await to.fill('');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { created_from: '2026-12-01', created_to: '' });
	assert.deepEqual(await page.evaluate(() => Object.fromEntries(new FormData(document.querySelector('form')))), {
		created_from: '2026-12-01', created_to: '',
	});
});

// Field flags and validation errors are applied to the corresponding endpoint.
test('range field flags and errors are independent', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'number_range',
		label: 'Price range',
		fields: [
			{ fieldName: 'price_min', readonly: true, default: 0 },
			{ fieldName: 'price_max', required: true, disabled: true },
		],
	}], { price_max: 'Choose a maximum.' }));
	const range = page.getByRole('group', { name: 'Price range' });
	const min = range.getByRole('spinbutton', { name: 'Minimum' });
	const max = range.getByRole('spinbutton', { name: 'Maximum' });
	await min.waitFor();
	assert.equal(await min.getAttribute('readonly'), '');
	assert.equal(await min.getAttribute('aria-invalid'), null);
	assert.equal(await max.isDisabled(), true);
	assert.equal(await max.getAttribute('required'), '');
	assert.equal(await max.getAttribute('aria-invalid'), 'true');
	assert.equal(await range.locator('..').locator('.has-error').count() > 0, true);
});


// A validation error on each endpoint highlights both inputs in the same row.
test('range highlights both endpoints when both fields have errors', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'number_range',
		label: 'Price range',
		fields: [{ fieldName: 'price_min', default: 100 }, { fieldName: 'price_max', default: 10 }],
	}], { price_min: 'Invalid range.', price_max: 'Invalid range.' }));
	const range = page.getByRole('group', { name: 'Price range' });
	await range.getByRole('spinbutton', { name: 'Minimum' }).waitFor();
	assert.equal(await range.locator('input[aria-invalid="true"]').count(), 2);
	assert.equal(await range.locator('.fui-input.has-error').count(), 2);
});


// Repeated forms have unique DOM identifiers while retaining independently submitted field names.
test('repeated generic forms keep their IDs, labels and models independent', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountRepeatedForms([
		{ type: 'text', label: 'Title', fields: [{ fieldName: 'title' }] },
		{ type: 'number_range', label: 'Price', fields: [{ fieldName: 'price_min' }, { fieldName: 'price_max' }] },
	]));
	const first = page.locator('form').first();
	const second = page.locator('form').last();
	await second.getByRole('spinbutton', { name: 'Maximum' }).waitFor();
	const ids = await page.locator('form input[id]').evaluateAll(inputs => inputs.map(input => input.id));
	assert.equal(ids.length, 6);
	assert.equal(new Set(ids).size, ids.length);
	for (const form of [first, second]) {
		const title = form.getByLabel('Title');
		assert.equal(await title.getAttribute('name'), 'title');
		assert.equal(await form.locator('label.fui-fr-label').first().getAttribute('for'), await title.getAttribute('id'));
	}
	await second.getByRole('spinbutton', { name: 'Minimum' }).fill('0');
	assert.deepEqual(await page.evaluate(() => window.getRepeatedValues()), [
		{ title: '', price_min: '', price_max: '' },
		{ title: '', price_min: 0, price_max: '' },
	]);
	assert.deepEqual(await page.locator('form input[id]').evaluateAll(inputs => inputs.map(input => input.id)), ids);
});


// An explicitly configured ID associates the field label with its input and leaves the name intact.
test('generic form honors explicit field IDs', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'text', label: 'Title', fields: [{ fieldName: 'title', attrs: { id: 'custom-title' } }],
	}]));
	const input = page.getByLabel('Title');
	assert.equal(await input.getAttribute('id'), 'custom-title');
	assert.equal(await input.getAttribute('name'), 'title');
	assert.equal(await page.locator('label.fui-fr-label').getAttribute('for'), 'custom-title');
});
