import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';
import ficonSpritemap from '../../scripts/ficonSpritemap.js';

const fixture = createBrowserFixture('/src/FIcon/FIcon.browser.fixture.js', 'mountIconStory', {
	plugins: [tailwindcss(), ficonSpritemap()],
});


async function hitsCookieStroke(page, size, column, offset) {
	const row = page.getByRole('row').filter({
		has: page.getByRole('rowheader', { name: `${size} px`, exact: true }),
	});
	const use = row.getByRole('cell').nth(column).locator('.fui-icon-cookie_outline use');
	await page.waitForFunction(element => element.getBBox().width > 0, await use.elementHandle());
	const { width, height, hit } = await use.evaluate((element, offset) => {
		const { x, y, width, height } = element.ownerSVGElement.getBoundingClientRect();
		// The cookie's left edge crosses the middle of its viewBox near x=3.1.
		const hit = document.elementFromPoint(x + width * 3.1 / 24 + offset, y + height / 2) === element;
		return { width, height, hit };
	}, offset);
	assert.equal(width, size);
	assert.equal(height, size);
	return hit;
}


// Resizing the external symbol increases the visible stroke only in the scaling column.
test('Sizes compares scaling and fixed strokes', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountIconStory('Sizes', '#app', { strokeWidth: 3 }));

	assert.equal(await hitsCookieStroke(page, 24, 0, 2.5), false);
	assert.equal(await hitsCookieStroke(page, 48, 0, 2.5), true);
	assert.equal(await hitsCookieStroke(page, 24, 1, 0.5), true);
	assert.equal(await hitsCookieStroke(page, 48, 1, 0.5), true);
	assert.equal(await hitsCookieStroke(page, 24, 1, 2.5), false);
	assert.equal(await hitsCookieStroke(page, 48, 1, 2.5), false);
});


// The strokeWidth prop changes the visible stroke even in fixed mode.
test('Sizes applies the strokeWidth prop through the external sprite', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountIconStory('Sizes', '#app', { strokeWidth: 4 }));

	assert.equal(await hitsCookieStroke(page, 24, 1, 1.5), true);
	assert.equal(await hitsCookieStroke(page, 48, 1, 1.5), true);
	assert.equal(await hitsCookieStroke(page, 48, 1, 2.5), false);
});


// The default stroke stays 2 px when the size prop resizes an existing sprite icon.
test('FIcon defaults to 24 px with a fixed 2 px stroke', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		const resized = document.createElement('div');
		document.body.append(resized);
		window.mountIconStory('Default', '#app', { name: 'minus' });
		window.mountIconStory('Default', resized, { name: 'minus', size: 48 });
	});

	const uses = page.locator('.fui-icon-minus use');
	await page.waitForFunction(() => [...document.querySelectorAll('.fui-icon-minus use')]
		.every(element => element.getBBox().width > 0));
	const dimensions = await uses.evaluateAll(elements => elements.map(element => {
		const { x, y, width, height } = element.ownerSVGElement.getBoundingClientRect();
		const hitsStroke = offset => document.elementFromPoint(x + width / 2, y + height / 2 + offset) === element;
		return [width, height, hitsStroke(0), hitsStroke(2)];
	}));
	assert.deepEqual(dimensions, [[24, 24, true, false], [48, 48, true, false]]);
});


// A thicker stroke increases the visible diameter of the grip dots.
test('grip_vertical applies strokeWidth to its dots', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		const thicker = document.createElement('div');
		document.body.append(thicker);
		window.mountIconStory('Default', '#app', { name: 'grip_vertical' });
		window.mountIconStory('Default', thicker, { name: 'grip_vertical', strokeWidth: 4 });
	});

	const selector = '.fui-icon-grip_vertical use';
	await page.waitForFunction(selector => [...document.querySelectorAll(selector)]
		.every(use => use.getBBox().width > 0), selector);
	const hits = await page.locator(selector).evaluateAll(uses => uses.map(use => {
		const { x, y } = use.ownerSVGElement.getBoundingClientRect();
		return document.elementFromPoint(x + 10.5, y + 6) === use;
	}));
	assert.deepEqual(hits, [false, true]);
});

// Every SVG source has exactly one gallery entry whose sprite symbol draws geometry.
test('Diversity renders every icon in the sprite', async t => {
	const page = await fixture(t);
	const expectedIds = readdirSync(new URL('./icons/', import.meta.url))
		.filter(file => file.endsWith('.svg'))
		.map(file => `ficon-${file.slice(0, -4)}`)
		.sort();
	await page.evaluate(() => window.mountIconStory('Diversity'));

	const selector = '#app .fui-icon use';
	await page.waitForFunction(selector => [...document.querySelectorAll(selector)]
		.some(use => use.getBBox().width > 0), selector);

	const icons = await page.locator(selector).evaluateAll(uses => uses.map(use => {
		const id = use.href.baseVal.split('#')[1];
		const { width, height } = use.getBBox();
		return { id, hasGeometry: width > 0 || height > 0 };
	}));
	assert.deepEqual(icons.map(icon => icon.id).sort(), expectedIds);
	assert.deepEqual(icons.filter(icon => !icon.hasGeometry).map(icon => icon.id), []);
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
