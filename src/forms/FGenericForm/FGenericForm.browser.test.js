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
