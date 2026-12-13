import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FIcon/FIcon.browser.fixture.js', 'mountIconStory', {
	markup: '<style>.fui-icon { width: 24px; height: 24px; }</style><div id="app"></div>',
});


for (const story of ['Diversity', 'Scheme']) {
	// A click writes the icon name and confirms success only after the write completes.
	test(`${story} confirms copying after writing the selected icon name`, async t => {
		const page = await fixture(t);
		await page.evaluate(name => {
			navigator.clipboard.writeText = text => new Promise(resolve => {
				window.iconName = text;
				window.finishCopy = resolve;
			});
			document.execCommand = () => false;
			window.mountIconStory(name);
		}, story);

		await page.locator('.fui-icon-archive_solid').last().click();
		assert.equal(await page.evaluate(() => window.iconName), 'archive_solid');
		const success = page.getByText('Copied', { exact: true });
		assert.equal(await success.count(), 0);
		await page.evaluate(() => window.finishCopy());
		await success.waitFor();
	});
}


// Two story canvases on the same page produce one notification per click.
test('FIcon shows a single notification when multiple stories are mounted', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		navigator.clipboard.writeText = async () => {};
		const secondCanvas = document.createElement('div');
		document.body.append(secondCanvas);
		window.mountIconStory('Diversity');
		window.mountIconStory('Scheme', secondCanvas);
	});

	await page.locator('#app .fui-icon-archive_solid').click();
	const toasts = page.getByText('Copied', { exact: true });
	await toasts.first().waitFor();
	assert.equal(await toasts.count(), 1);
});


// A rejected clipboard write displays an error without reporting success.
test('Diversity reports a rejected clipboard write', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		navigator.clipboard.writeText = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError'));
		document.execCommand = () => false;
		window.mountIconStory('Diversity');
	});

	await page.locator('.fui-icon-archive_solid').click();
	await page.getByText('Could not copy icon name', { exact: true }).waitFor({ timeout: 2000 });
	assert.equal(await page.getByText('Copied', { exact: true }).count(), 0);
});


// Without the Clipboard API, Chrome can copy the selected text during the click.
test('Diversity copies the selected icon name without the Clipboard API', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', { value: undefined });
		document.execCommand = command => {
			window.copyCommand = command;
			const field = document.activeElement;
			window.selectedIconName = field.value.slice(field.selectionStart, field.selectionEnd);
			return true;
		};
		window.mountIconStory('Diversity');
	});

	await page.locator('.fui-icon-archive_solid').click();
	await page.getByText('Copied', { exact: true }).waitFor({ timeout: 2000 });
	assert.deepEqual(await page.evaluate(() => [window.copyCommand, window.selectedIconName]), ['copy', 'archive_solid']);
	assert.equal(await page.locator('textarea').count(), 0);
});


// A failed fallback reports an error and discards the temporary text field.
test('Scheme reports a failed copy without the Clipboard API', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', { value: undefined });
		document.execCommand = () => false;
		window.mountIconStory('Scheme');
	});

	await page.locator('.fui-icon-archive_solid').last().click();
	await page.getByText('Could not copy icon name', { exact: true }).waitFor({ timeout: 2000 });
	assert.equal(await page.getByText('Copied', { exact: true }).count(), 0);
	assert.equal(await page.locator('textarea').count(), 0);
});
