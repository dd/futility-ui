import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/select-kit/FSelectDropdown.browser.fixture.js', 'mountDropdown');

// A custom rule disables the row for pointer selection, type-ahead and arrow navigation.
test('the dropdown uses the same custom availability rule as navigation', async (t) => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountDropdown());
	const listbox = page.getByRole('listbox');
	const blocked = listbox.getByRole('option', { name: 'Beta' });
	const available = listbox.getByRole('option', { name: 'Alpha' });
	assert.equal(await blocked.isDisabled(), true);
	assert.equal(await blocked.getAttribute('aria-disabled'), 'true');
	await blocked.dispatchEvent('click');
	assert.equal(await page.evaluate(() => window.getValue()), null);

	await listbox.press('b');
	assert.equal(await listbox.getAttribute('aria-activedescendant'), null);
	await listbox.press('ArrowDown');
	assert.equal(await listbox.getAttribute('aria-activedescendant'), await available.getAttribute('id'));
	await listbox.press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 'a');
});
