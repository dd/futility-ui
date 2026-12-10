import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const browserFixture = createBrowserFixture('/src/FTooltip/FTooltip.browser.fixture.js', 'mountTooltip', {
	markup: '<p id="help">Help</p><p id="details">Details</p><div id="app"></div>',
});

async function fixture(t) {
	const page = await browserFixture(t);
	await page.evaluate(() => { window.mountTooltip(); });
	const tooltipId = await page.getByRole('tooltip').getAttribute('id');
	await page.waitForFunction(id => document.querySelector('button')?.getAttribute('aria-describedby')?.endsWith(id), tooltipId);
	return { page, tooltipId };
}

// An initially open tooltip adds its own ID and preserves current descriptions on close.
test('FTooltip preserves existing descriptions when it closes', async t => {
	const { page, tooltipId } = await fixture(t);
	const trigger = page.getByRole('button', { name: 'Trigger' });
	assert.equal(await trigger.getAttribute('aria-describedby'), `help details ${tooltipId}`);
	await trigger.evaluate(button => button.setAttribute('aria-describedby', button.getAttribute('aria-describedby') + ' extra'));
	await page.evaluate(() => window.closeTooltip());
	assert.equal(await trigger.getAttribute('aria-describedby'), 'help details extra');
});

// Replacing a slotted trigger moves the tooltip description to the new element.
test('FTooltip transfers its description to a replacement trigger', async t => {
	const { page, tooltipId } = await fixture(t);
	const original = await page.getByRole('button', { name: 'Trigger' }).elementHandle();
	await page.evaluate(() => window.replaceTrigger());
	await page.waitForFunction(id => document.querySelector('button')?.getAttribute('aria-describedby') === 'details ' + id, tooltipId);
	assert.equal(await original.getAttribute('aria-describedby'), 'help details');
});

// Unmounting an open tooltip cleans up its description ID.
test('FTooltip removes its own description on unmount', async t => {
	const { page } = await fixture(t);
	const original = await page.getByRole('button', { name: 'Trigger' }).elementHandle();
	await page.evaluate(() => window.unmountTooltip());
	assert.equal(await original.getAttribute('aria-describedby'), 'help details');
});
