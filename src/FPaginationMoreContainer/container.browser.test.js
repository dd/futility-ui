import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FPaginationMoreContainer/container.browser.fixture.js', 'incrementalFixture', {
	plugins: [tailwindcss()],
});

// Each request has an accessible button, and starting a request only locks that button.
test('incremental controls request previous, missing and next pages independently', async t => {
	const page = await fixture(t);
	const previous = page.getByRole('button', { name: 'Load previous' });
	const gap = page.getByRole('button', { name: 'Load page 4' });
	const next = page.getByRole('button', { name: 'Load next' });

	await page.keyboard.press('Tab');
	assert.equal(await previous.evaluate(element => element.matches(':focus-visible')), true);
	await page.keyboard.press('Enter');
	assert.equal(await previous.getAttribute('aria-busy'), 'true');
	assert.equal(await gap.isEnabled(), true);
	assert.equal(await next.isEnabled(), true);

	await gap.click();
	await next.click();
	assert.deepEqual(await page.evaluate(() => window.incrementalFixture({})), [
		{ page: 2, direction: 'previous' },
		{ page: 4, direction: 'gap' },
		{ page: 8, direction: 'next' },
	]);
});

// Table slots keep controls and data in the same tbody and move the gap as results arrive.
test('incremental slots insert data and the next gap control in table order', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.incrementalFixture({ inTable: true }));
	const table = page.getByRole('table', { name: 'Results' });

	await table.getByRole('button', { name: 'Load page 4' }).click();
	await page.evaluate(() => window.incrementalFixture({ completed: 4 }));
	const rows = () => table.getByRole('row').allTextContents();
	assert.deepEqual(await rows(), [
		'Load previous', 'Page 3', 'Page 4', 'Load page 5', 'Page 6', 'Page 7', 'Load next',
	]);

	await table.getByRole('button', { name: 'Load page 5' }).click();
	await page.evaluate(() => window.incrementalFixture({ completed: 5 }));
	assert.deepEqual(await rows(), [
		'Load previous', 'Page 3', 'Page 4', 'Page 5', 'Page 6', 'Page 7', 'Load next',
	]);
});

// The size reaches both the default controls and buttons rendered through the control slot.
test('incremental pagination passes size to its load buttons', async t => {
	const page = await fixture(t);
	const next = page.getByRole('button', { name: 'Load next' });
	await page.evaluate(() => window.incrementalFixture({ size: 'xs' }));
	assert.equal((await next.boundingBox()).height, 34);
	await page.evaluate(() => window.incrementalFixture({ size: '2xs', inTable: true }));
	assert.equal((await next.boundingBox()).height, 28);
});

// Disabling the table container blocks every slotted load control and keeps existing data visible.
test('disabling incremental pagination locks all table controls', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.incrementalFixture({ inTable: true, disabled: true }));
	const table = page.getByRole('table', { name: 'Results' });

	assert.equal(await table.getByRole('button').count(), 3);
	for (const control of await table.getByRole('button').all()) assert.equal(await control.isDisabled(), true);
	assert.equal(await table.getByText('Page 3', { exact: true }).isVisible(), true);
	assert.deepEqual(await page.evaluate(() => window.incrementalFixture({})), []);

	await page.evaluate(() => window.incrementalFixture({ disabled: false }));
	assert.equal(await table.getByRole('button', { name: 'Load page 4' }).isEnabled(), true);
});
