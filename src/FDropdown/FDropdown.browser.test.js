import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FDropdown/FDropdown.browser.fixture.js', 'mountDropdown', {
	plugins: [tailwindcss()],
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
