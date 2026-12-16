import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const rows = `
	<thead><tr><th scope="col">Order</th><th scope="col">Status</th><th scope="col">Total</th></tr></thead>
	<tbody>
		<tr><th scope="row">Order #1042</th><td>Paid</td><td>$199.00</td></tr>
		<tr><th scope="row">Order #1035</th><td>Pending</td><td>$399.00</td></tr>
	</tbody>
	<tfoot><tr><th scope="row" colspan="2">Total</th><td>$598.00</td></tr></tfoot>
`;

const fixture = createBrowserFixture('/src/table/table.browser.fixture.js', 'setTableScheme', {
	plugins: [tailwindcss()],
	markup: `
		<div class="fui-table-wrap">
			<table class="fui-table" aria-label="Default">${rows}</table>
		</div>
		<div class="fui-table-wrap">
			<table class="fui-table fui-table-density-compact" aria-label="Compact">${rows}</table>
		</div>
		<div class="fui-table-wrap">
			<table class="fui-table fui-table-density-dense fui-table-striped fui-table-hover" aria-label="Dense striped">${rows}</table>
		</div>
		<div class="fui-table-wrap">
			<table class="fui-table fui-table-plain" aria-label="Plain">${rows}</table>
		</div>
	`,
});

// The table surface, header and row dividers adapt to each scheme.
test('table surfaces and dividers follow the color scheme', async t => {
	const page = await fixture(t);
	const table = page.getByRole('table', { name: 'Default', exact: true });
	const colors = () => table.evaluate(element => ({
		surface: getComputedStyle(element).backgroundColor,
		header: getComputedStyle(element.querySelector('thead th')).backgroundColor,
		divider: getComputedStyle(element.querySelector('tbody tr + tr td')).borderBlockStartColor,
	}));

	await page.evaluate(() => window.setTableScheme('light'));
	const light = await colors();
	await page.evaluate(() => window.setTableScheme('dark'));
	const dark = await colors();

	for (const key of Object.keys(light)) assert.notEqual(light[key], dark[key]);
	assert.notEqual(light.header, light.surface);
	assert.notEqual(dark.header, dark.surface);
	const widths = await table.locator('tbody tr + tr > *').evaluateAll(
		cells => cells.map(cell => getComputedStyle(cell).borderBlockStartWidth),
	);
	assert.deepEqual(widths, ['1px', '1px', '1px']);
});

// Column headings use regular text, while row headings keep their emphasis.
test('column headings have regular font weight', async t => {
	const page = await fixture(t);
	const table = page.getByRole('table', { name: 'Default', exact: true });
	const weights = await table.locator('thead th:first-child, tbody tr:first-child th').evaluateAll(
		cells => cells.map(cell => getComputedStyle(cell).fontWeight),
	);
	assert.deepEqual(weights, ['400', '500']);
});

// Each density applies the same insets to header, body, and total cells.
test('table densities set padding across all sections', async t => {
	const page = await fixture(t);
	for (const [name, inline, block, fontSize] of [
		['Default', '20px', '20px', '14px'],
		['Compact', '16px', '6px', '14px'],
		['Dense striped', '8px', '2px', '12px'],
	]) {
		const table = page.getByRole('table', { name, exact: true });
		const cells = table.locator('thead th:first-child, tbody td:first-of-type, tfoot td');
		const styles = await cells.evaluateAll(elements => elements.map(cell => {
			const style = getComputedStyle(cell);
			return [style.paddingInlineStart, style.paddingInlineEnd, style.paddingBlockStart, style.paddingBlockEnd, style.fontSize];
		}));
		assert.deepEqual(styles, Array.from({ length: 4 }, () => [inline, inline, block, block, fontSize]));
	}
});

// Dense padding and type size apply independently of the striped appearance.
test('dense and striped classes work together', async t => {
	const page = await fixture(t);
	const cell = page.getByRole('table', { name: 'Dense striped' }).getByRole('cell').first();
	const size = await cell.evaluate(element => {
		const { fontSize, paddingBlockStart, paddingInlineStart } = getComputedStyle(element);
		return [fontSize, paddingBlockStart, paddingInlineStart];
	});
	assert.deepEqual(size, ['12px', '2px', '8px']);
});

// Striped rows alternate their background and have no dividers between them in either theme.
test('striped appearance replaces row dividers with alternating backgrounds', async t => {
	const page = await fixture(t);
	const table = page.getByRole('table', { name: 'Dense striped' });
	const styles = () => table.locator('tbody tr').evaluateAll(elements => elements.map(row => [
		getComputedStyle(row.cells[0]).backgroundColor,
		getComputedStyle(row.cells[0]).borderBlockStartWidth,
	]));

	await page.evaluate(() => window.setTableScheme('light'));
	const [lightOdd, lightEven] = await styles();
	await page.evaluate(() => window.setTableScheme('dark'));
	const [darkOdd, darkEven] = await styles();

	assert.notEqual(lightOdd[0], lightEven[0]);
	assert.notEqual(darkOdd[0], darkEven[0]);
	assert.notEqual(lightEven[0], darkEven[0]);
	assert.equal(lightEven[1], '0px');
	assert.equal(darkEven[1], '0px');
});

// A frameless table has a continuous header fill with rounding only at the outside edges.
test('frameless appearance rounds only the outside corners of the filled header', async t => {
	const page = await fixture(t);
	const table = page.getByRole('table', { name: 'Plain' });
	const styles = await table.evaluate(element => {
		const frame = getComputedStyle(element.parentElement);
		const headers = [...element.querySelectorAll('thead th')].map(cell => getComputedStyle(cell));
		return {
			frameBorder: frame.borderBlockStartWidth,
			frameShadow: frame.boxShadow,
			headerFills: headers.map(style => style.backgroundColor),
			headerRadii: headers.map(style => style.borderRadius),
			bodyBorders: [...element.querySelectorAll('tbody th')].map(cell => getComputedStyle(cell).borderBlockStartWidth),
		};
	});
	assert.equal(styles.frameBorder, '0px');
	assert.equal(styles.frameShadow, 'none');
	assert.notEqual(styles.headerFills[0], 'rgba(0, 0, 0, 0)');
	assert.equal(new Set(styles.headerFills).size, 1);
	assert.deepEqual(styles.headerRadii, ['8px 0px 0px 8px', '0px', '0px 8px 8px 0px']);
	assert.deepEqual(styles.bodyBorders, ['0px', '1px']);
});

// In the frameless striped mode, only filled rows have rounded outside corners.
test('frameless stripes round the edges of filled rows', async t => {
	const page = await fixture(t);
	const table = page.getByRole('table', { name: 'Plain' });
	await table.evaluate(element => element.classList.add('fui-table-striped'));
	const result = await table.evaluate(element => {
		const [first, second] = element.tBodies[0].rows;
		return {
			frameBorder: getComputedStyle(element.parentElement).borderBlockStartWidth,
			rowBorder: getComputedStyle(second.cells[0]).borderBlockStartWidth,
			rowFills: [first, second].map(row => getComputedStyle(row.cells[0]).backgroundColor),
			rowRadii: [first, second].map(row => [...row.cells].map(cell => getComputedStyle(cell).borderRadius)),
		};
	});
	assert.equal(result.frameBorder, '0px');
	assert.equal(result.rowBorder, '0px');
	assert.notEqual(...result.rowFills);
	assert.deepEqual(result.rowRadii, [
		['0px', '0px', '0px'],
		['8px 0px 0px 8px', '0px', '0px 8px 8px 0px'],
	]);
});

// The none mode has neither dividers between data rows nor alternating fills.
test('none row style removes dividers without adding a fill', async t => {
	const page = await fixture(t);
	const table = page.getByRole('table', { name: 'Default', exact: true });
	await table.evaluate(element => element.classList.add('fui-table-no-row-lines'));
	const styles = await table.locator('tbody td').evaluateAll(cells => cells.map(cell => {
		const { backgroundColor, borderBlockStartWidth } = getComputedStyle(cell);
		return [backgroundColor, borderBlockStartWidth];
	}));
	assert.deepEqual(styles, [
		['rgba(0, 0, 0, 0)', '1px'],
		['rgba(0, 0, 0, 0)', '1px'],
		['rgba(0, 0, 0, 0)', '0px'],
		['rgba(0, 0, 0, 0)', '0px'],
	]);
});

// Column dividers are optional and skip the boundary after a highlighted first column.
test('column highlighting combines with dividers without a line after the first column', async t => {
	const page = await fixture(t);
	const table = page.getByRole('table', { name: 'Default', exact: true });
	const firstRowCells = table.locator('tbody tr').first().locator('th, td');
	const borders = () => firstRowCells.evaluateAll(cells => cells.map(cell => getComputedStyle(cell).borderInlineStartWidth));
	const fills = () => firstRowCells.evaluateAll(cells => cells.map(cell => getComputedStyle(cell).backgroundColor));

	await table.evaluate(element => element.classList.add('fui-table-column-lines'));
	assert.deepEqual(await borders(), ['0px', '1px', '1px']);
	await table.evaluate(element => element.classList.add('fui-table-highlight-first'));
	const [first, second, third] = await fills();
	assert.notEqual(first, second);
	assert.equal(second, third);
	assert.deepEqual(await borders(), ['0px', '0px', '1px']);
	await table.evaluate(element => element.classList.remove('fui-table-column-lines'));
	assert.deepEqual(await borders(), ['0px', '0px', '0px']);
	assert.deepEqual(await fills(), [first, second, third]);
});

// A striped row can be highlighted and returns to its stripe color when the pointer leaves.
test('row highlight works on striped rows', async t => {
	const page = await fixture(t, { viewport: { width: 800, height: 800 } });
	const row = page.getByRole('table', { name: 'Dense striped' }).locator('tbody tr').last();
	const background = () => row.evaluate(element => getComputedStyle(element.cells[0]).backgroundColor);
	const resting = await background();

	await row.hover();
	assert.notEqual(await background(), resting);
	await page.mouse.move(0, 0);
	assert.equal(await background(), resting);
});

// Wide content scrolls inside the rounded frame on narrow screens.
test('table frame contains horizontal overflow', async t => {
	const page = await fixture(t, { viewport: { width: 390, height: 800 } });
	await page.addStyleTag({ content: '.fui-table { min-inline-size: 600px; }' });
	const frame = page.locator('.fui-table-wrap').first();
	const dimensions = await frame.evaluate(element => ({
		radius: getComputedStyle(element).borderRadius,
		shadow: getComputedStyle(element).boxShadow,
		frameWidth: element.clientWidth,
		contentWidth: element.scrollWidth,
		pageWidth: document.documentElement.scrollWidth,
	}));

	assert.equal(dimensions.radius, '8px');
	assert.equal(dimensions.shadow, 'none');
	assert.equal(dimensions.contentWidth, 600);
	assert.ok(dimensions.frameWidth < dimensions.contentWidth);
	assert.equal(dimensions.pageWidth, 390);
});
