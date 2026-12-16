import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';
import ficonSpritemap from '../../scripts/ficonSpritemap.js';

const fixture = createBrowserFixture('/src/FPaginationNumbered/pagination.browser.fixture.js', 'paginationFixture', {
	plugins: [tailwindcss(), ficonSpritemap()],
});

// The focus ring can paint outside the 36 px strip without changing its bounds.
test('pagination has the FButton focus ring and no layout padding', async t => {
	const page = await fixture(t);
	await page.addStyleTag({ content: '.fui-button { transition: none; }' });
	const next = page.getByRole('button', { name: 'Next page' });
	const reference = page.getByRole('button', { name: 'Primary action' });
	const outline = button => button.evaluate(element => {
		const { outlineColor, outlineOffset, outlineStyle, outlineWidth } = getComputedStyle(element);
		return { outlineColor, outlineOffset, outlineStyle, outlineWidth };
	});

	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => { document.documentElement.style.colorScheme = scheme; }, scheme);
		await next.press('Tab');
		assert.equal(await reference.evaluate(element => element.matches(':focus-visible')), true);
		const expected = await outline(reference);
		await page.keyboard.press('Shift+Tab');
		const focused = await outline(next);
		assert.deepEqual(focused, expected);
		assert.equal(focused.outlineWidth, '4px');
		assert.equal(focused.outlineOffset, '0px');
		assert.equal(await next.evaluate(element => element.matches(':focus-visible')), true);
	}
	const layout = await next.evaluate(element => {
		const strip = element.parentElement;
		const bounds = strip.getBoundingClientRect();
		const button = element.getBoundingClientRect();
		const { overflowX, padding } = getComputedStyle(strip);
		return [bounds.height, button.height, bounds.right - button.right, overflowX, padding];
	});
	assert.deepEqual(layout, [36, 36, 0, 'visible', '0px']);
});

// Both arrows use the same thin fixed stroke next to the page numbers.
test('numbered pagination arrows use a fixed 1.6 px stroke', async t => {
	const page = await fixture(t);
	const icons = page.locator('.fui-pagination-arrow svg');
	await icons.last().waitFor();
	const strokes = await icons.evaluateAll(elements => elements.map(icon => {
		const style = getComputedStyle(icon);
		return [style.getPropertyValue('--fui-icon-stroke-width'), style.getPropertyValue('--fui-icon-vector-effect')];
	}));
	assert.deepEqual(strokes, [['1.6', 'non-scaling-stroke'], ['1.6', 'non-scaling-stroke']]);
});

// The size prop sets the height of the standalone strip and keeps its current page.
test('standalone numbered pagination accepts compact sizes', async t => {
	const page = await fixture(t);
	const current = page.getByRole('button', { name: 'Page 1', exact: true });
	for (const [size, height] of [['xs', 34], ['2xs', 28], ['s', 36]]) {
		await page.evaluate(size => window.paginationFixture({ size }), size);
		assert.equal((await current.boundingBox()).height, height);
		assert.equal(await current.getAttribute('aria-current'), 'page');
	}
});

// The page strip reserves the same space at the start, in the middle and at the end.
test('the arrows and active page stay in the same positions as the page window changes', async t => {
	const page = await fixture(t, { viewport: { width: 900, height: 600 } });
	const strip = page.locator('.fui-pagination-pages');
	const measure = () => strip.evaluate(element => {
		const stripBounds = element.getBoundingClientRect();
		const previous = element.firstElementChild.getBoundingClientRect();
		const current = element.querySelector('[aria-current="page"]').getBoundingClientRect();
		const next = element.lastElementChild.getBoundingClientRect();
		return [stripBounds.width, previous.x, current.x, next.x];
	});
	await page.evaluate(() => window.paginationFixture({ pageCount: 100, page: 2 }));
	const reference = await measure();
	for (const number of [5, 7, 100]) {
		await page.evaluate(page => window.paginationFixture({ page }), number);
		assert.deepEqual(await measure(), reference);
	}
});

// The numbered strip adapts to its container and keeps the arrows accessible without scrolling.
test('the pager compacts to fit its container and restores the desktop slots', async t => {
	const page = await fixture(t, { viewport: { width: 900, height: 600 } });
	await page.evaluate(() => {
		document.querySelector('#app').style.width = '320px';
		window.paginationFixture({ pageCount: 100, page: 7 });
	});
	const strip = page.locator('.fui-pagination-pages');
	await page.waitForFunction(() => document.querySelector('.fui-pagination-pages')?.children.length === 9);
	const layout = await strip.evaluate(element => {
		const cells = [...element.children];
		const positions = cells.map(cell => cell.getBoundingClientRect());
		return {
			cells: cells.length,
			cellWidth: positions[0].width,
			rows: new Set(positions.map(position => position.top)).size,
			gaps: positions.slice(1).map((position, index) => position.left - positions[index].right),
			internalStartBorder: getComputedStyle(cells[1]).borderInlineStartColor,
			internalSeam: getComputedStyle(cells[1], '::before').content,
			radii: [cells[0], cells[1], cells.at(-1)].map(cell => getComputedStyle(cell).borderRadius),
			overflow: element.scrollWidth > element.clientWidth,
		};
	});
	assert.equal(layout.cells, 9);
	assert.equal(layout.cellWidth, 34);
	assert.equal(layout.rows, 1);
	assert.ok(layout.gaps.every(gap => gap === 0));
	assert.equal(layout.internalStartBorder, 'rgba(0, 0, 0, 0)');
	assert.equal(layout.internalSeam, 'none');
	assert.deepEqual(layout.radii, ['8px 0px 0px 8px', '0px', '0px 8px 8px 0px']);
	assert.equal(layout.overflow, false);
	await strip.getByRole('button', { name: 'Next page' }).press('Enter');
	assert.equal(await strip.getByRole('button', { name: 'Page 8', exact: true }).getAttribute('aria-current'), 'page');

	await page.locator('#app').evaluate(element => { element.style.width = '140px'; });
	await page.waitForFunction(() => document.querySelector('.fui-pagination-pages')?.children.length === 3);
	assert.equal(await strip.evaluate(element => element.scrollWidth === element.clientWidth), true);
	assert.equal(await strip.getByRole('button', { name: 'Page 8', exact: true }).isVisible(), true);
	const minimalSizes = await strip.getByRole('button').evaluateAll(buttons => buttons.map(button => {
		const { width, height } = button.getBoundingClientRect();
		return [width, height];
	}));
	assert.deepEqual(minimalSizes, [[34, 36], [34, 36], [34, 36]]);

	await page.locator('#app').evaluate(element => { element.style.width = '900px'; });
	await page.waitForFunction(() => document.querySelector('.fui-pagination-pages')?.children.length === 11);
	assert.equal(await strip.getByRole('button', { name: 'Page 8', exact: true }).getAttribute('aria-current'), 'page');
});

// A strip narrower than three minimum-width buttons scrolls and keeps the keyboard outline visible.
test('the smallest numbered pager can still reach the next button by keyboard', async t => {
	const page = await fixture(t);
	await page.locator('#app').evaluate(element => { element.style.width = '96px'; });
	const strip = page.locator('.fui-pagination-pages-scrollable');
	const next = strip.getByRole('button', { name: 'Next page' });
	await next.press('Enter');
	assert.equal(await strip.getByRole('button', { name: 'Page 2', exact: true }).getAttribute('aria-current'), 'page');
	assert.equal(await next.evaluate(element => getComputedStyle(element).outlineOffset), '-4px');
	assert.equal(await strip.evaluate(element => element.scrollWidth > element.clientWidth), true);
});

// Wide page numbers reserve the same larger cell width before the user navigates there.
test('the numbered pager widens its cells for long page numbers', async t => {
	const page = await fixture(t, { viewport: { width: 1400, height: 600 } });
	await page.evaluate(() => window.paginationFixture({ pageCount: 100_000_000 }));
	const strip = page.locator('.fui-pagination-pages');
	const widths = () => strip.getByRole('button').evaluateAll(buttons =>
		buttons.map(button => button.getBoundingClientRect().width));
	const initial = await widths();
	assert.ok(initial[0] > 34);
	assert.ok(initial.every(width => width === initial[0]));
	await strip.getByRole('button', { name: 'Page 100000000', exact: true }).click();
	assert.ok((await widths()).every(width => width === initial[0]));
});

// A missing preceding cell keeps the seam and the button content aligned to the same grid.
test('reserved spaces do not shift the numbered pager seams or button contents', async t => {
	const page = await fixture(t, { viewport: { width: 900, height: 600 } });
	const measure = button => button.evaluate(element => {
		const buttonBounds = element.getBoundingClientRect();
		const preceding = element.previousElementSibling;
		const precedingStyle = getComputedStyle(preceding);
		const borderWidth = parseFloat(precedingStyle.borderInlineEndWidth);
		const before = getComputedStyle(element, '::before');
		const range = document.createRange();
		range.selectNodeContents(element);
		const content = element.querySelector('svg') ?? range;
		const contentBounds = content.getBoundingClientRect();
		const detached = precedingStyle.visibility === 'hidden';
		const seam = detached
			? element.clientLeft + parseFloat(before.insetInlineStart)
			: preceding.getBoundingClientRect().right - borderWidth - buttonBounds.left;
		return {
			contentOffset: contentBounds.left - buttonBounds.left,
			seam,
			seamColor: detached ? before.backgroundColor : precedingStyle.borderInlineEndColor,
		};
	});
	const setPage = number => page.evaluate(page => {
		window.paginationFixture({ pageCount: 100, page });
	}, number);
	const first = page.getByRole('button', { name: 'Page 1', exact: true });
	const next = page.getByRole('button', { name: 'Next page', exact: true });

	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => { document.documentElement.style.colorScheme = scheme; }, scheme);
		await setPage(5);
		const joinedFirst = await measure(first);
		assert.equal(joinedFirst.seam, -1);
		for (const number of [4, 3, 2, 1]) {
			await setPage(number);
			assert.deepEqual(await measure(first), joinedFirst);
		}

		await setPage(96);
		const joinedNext = await measure(next);
		assert.equal(joinedNext.seam, -1);
		await setPage(97);
		assert.deepEqual(await measure(next), joinedNext);
	}
});

// The standalone control emits a page number on keyboard activation and renders only navigation.
test('standalone numbered pagination emits a page number without rendering row controls', async t => {
	const page = await fixture(t);
	const second = page.getByRole('button', { name: 'Page 2', exact: true });
	await second.press('Enter');
	assert.equal(await second.getAttribute('aria-current'), 'page');
	assert.equal(await page.getByRole('status').count(), 0);
	assert.equal(await page.getByRole('button', { name: 'Rows per page' }).count(), 0);
	assert.deepEqual(await page.evaluate(() => window.paginationFixture({})), [2]);
});
