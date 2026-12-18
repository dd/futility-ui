import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';
import ficonSpritemap from '../../scripts/ficonSpritemap.js';

const openFixture = createBrowserFixture('/src/FPaginationRow/pagination.browser.fixture.js', 'paginationFixture', {
	plugins: [tailwindcss(), ficonSpritemap()],
});

async function fixture(t, options) {
	const page = await openFixture(t, options);
	await page.getByRole('button', { name: 'Rows per page' }).or(page.getByRole('combobox', { name: 'Rows per page' })).waitFor();
	return page;
}


// All three navigators share the height of the page-size selector on the same row.
test('pagination controls are 36 px high across navigation modes', async t => {
	const page = await fixture(t, { viewport: { width: 1000, height: 700 } });
	const row = page.locator('.fui-pagination-row');
	const picker = row.getByRole('button', { name: 'Rows per page' });
	assert.equal((await picker.boundingBox()).height, 36);
	for (const [variant, buttons] of [
		['numbered', ['Previous page', 'Page 1', 'Next page']],
		['prev-next', ['Previous', 'Next']],
		['more', ['Load more']],
	]) {
		await page.evaluate(variant => window.paginationFixture({ variant }), variant);
		const controls = row.locator('.fui-pagination-row-controls');
		assert.equal((await controls.boundingBox()).height, 36);
		for (const name of buttons) {
			assert.equal((await row.getByRole('button', { name, exact: true }).boundingBox()).height, 36);
		}
	}
	const standalone = page.getByRole('button', { name: 'Load more' }).last();
	assert.equal((await standalone.boundingBox()).height, 36);
});

// The card scrolls wide columns independently of the footer, with a single outer border.
test('the table footer stays in place while its columns scroll', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		document.querySelector('#app').style.width = '300px';
		window.paginationFixture({ inTable: true, variant: 'prev-next', total: 18, model: { page: 1, pageSize: 3 } });
	});
	const card = page.locator('.fui-table-card');
	const scroller = card.getByRole('region', { name: 'Order columns' });
	const navigation = card.getByRole('navigation');
	const firstColumn = scroller.getByRole('columnheader', { name: 'Order', exact: true });
	await card.locator('.fui-pagination-row-stacked').waitFor();

	assert.equal(await card.evaluate(element => getComputedStyle(element).borderTopWidth), '1px');
	assert.equal(await card.evaluate(element => getComputedStyle(element).boxShadow), 'none');
	assert.equal(await scroller.evaluate(element => getComputedStyle(element).borderTopWidth), '0px');
	assert.equal(await card.locator('footer').evaluate(element => getComputedStyle(element).borderTopWidth), '1px');
	const footerX = (await navigation.boundingBox()).x;
	const columnX = (await firstColumn.boundingBox()).x;
	await scroller.evaluate(element => { element.scrollLeft = element.scrollWidth; });
	assert.ok((await firstColumn.boundingBox()).x < columnX);
	assert.equal((await navigation.boundingBox()).x, footerX);

	await navigation.getByRole('button', { name: 'Next', exact: true }).click();
	assert.equal(await card.getByRole('rowheader').first().textContent(), '#1045');
	assert.equal(await card.locator('.fui-pagination-summary').innerText(), 'Showing 4–6 of 18');
});

// Footer spacing is even and the numbered buttons align with the end edge in either layout.
test('the numbered table footer keeps a 20 px inset on wide and narrow cards', async t => {
	const page = await fixture(t, { viewport: { width: 1000, height: 700 } });
	await page.evaluate(() => window.paginationFixture({ inTable: true, total: 300, model: { page: 7, pageSize: 3 } }));
	const footer = page.locator('.fui-table-card-footer');
	const app = page.locator('#app');
	for (const width of [900, 335]) {
		await app.evaluate((element, width) => { element.style.width = `${width}px`; }, width);
		await page.waitForFunction(stacked => document.querySelector('.fui-pagination-row')
			.classList.contains('fui-pagination-row-stacked') === stacked, width < 400);
		const spacing = await footer.evaluate(element => {
			const { paddingTop, paddingRight, paddingBottom, paddingLeft } = getComputedStyle(element);
			const next = element.querySelector('.fui-pagination-arrow:last-child');
			return {
				padding: [paddingTop, paddingRight, paddingBottom, paddingLeft],
				right: element.getBoundingClientRect().right - next.getBoundingClientRect().right,
			};
		});
		assert.deepEqual(spacing.padding, ['20px', '20px', '20px', '20px']);
		assert.equal(spacing.right, 20);
	}
});

// Table density controls footer padding while the pager keeps its own default size.
test('table density changes the footer inset without changing the paginator size', async t => {
	const page = await fixture(t, { viewport: { width: 1000, height: 700 } });
	await page.evaluate(() => window.paginationFixture({ inTable: true, model: { page: 1, pageSize: 3 } }));
	const footer = page.locator('.fui-table-card-footer');
	const table = page.locator('.fui-table-card .fui-table');
	for (const [density, inline, block] of [
		['', 20, 20],
		['fui-table-density-compact', 16, 6],
		['fui-table-density-dense', 8, 2],
		['fui-table-compact', 16, 6],
		['fui-table-dense', 8, 2],
	]) {
		await table.evaluate((element, modifier) => { element.className = ['fui-table', modifier].join(' ').trim(); }, density);
		const layout = await footer.evaluate(element => {
			const style = getComputedStyle(element);
			const next = element.querySelector('.fui-pagination-arrow:last-child').getBoundingClientRect();
			return [
				style.paddingInlineStart, style.paddingInlineEnd,
				style.paddingBlockStart, style.paddingBlockEnd,
				element.getBoundingClientRect().right - next.right, next.height,
			];
		});
		assert.deepEqual(layout, [`${inline}px`, `${inline}px`, `${block}px`, `${block}px`, inline, 36]);
		assert.equal((await footer.getByRole('button', { name: 'Rows per page' }).boundingBox()).height, 36);
	}
});

// Row size is passed to the active navigator and also sets the selector height.
test('the size prop reaches each paginator and stays independent of table density', async t => {
	const page = await fixture(t, { viewport: { width: 1000, height: 700 } });
	await page.evaluate(() => window.paginationFixture({ inTable: true, model: { page: 2, pageSize: 3 } }));
	await page.locator('.fui-table-card .fui-table').evaluate(element => element.classList.add('fui-table-density-dense'));
	const footer = page.locator('.fui-table-card-footer');

	for (const variant of ['numbered', 'prev-next', 'more']) {
		await page.evaluate(variant => window.paginationFixture({ variant, size: '2xs' }), variant);
		const sizeMarker = variant === 'numbered' ? '[data-fui-pagination-size="2xs"].fui-pagination-pages' : '.fui-b-size-2xs';
		assert.ok(await footer.locator(sizeMarker).count());
		assert.ok((await footer.getByRole('button').evaluateAll(buttons => buttons.map(button => button.offsetHeight)))
			.every(height => height === 28));
		await page.evaluate(() => window.paginationFixture({ size: 's' }));
		assert.ok((await footer.getByRole('button').evaluateAll(buttons => buttons.map(button => button.offsetHeight)))
			.every(height => height === 36));
	}
});

// The page size popup remains actionable when it extends below the table card.
test('the page size menu opens outside the table card', async t => {
	const page = await fixture(t, { viewport: { width: 900, height: 700 } });
	await page.evaluate(() => window.paginationFixture({ inTable: true, total: 18, model: { page: 1, pageSize: 3 } }));
	const card = page.locator('.fui-table-card');
	await card.getByRole('button', { name: 'Rows per page' }).click();
	const option = page.getByRole('option', { name: '6', exact: true });
	await option.waitFor();
	const cardBounds = await card.boundingBox();
	assert.ok((await option.boundingBox()).y >= cardBounds.y + cardBounds.height);
	await option.click();
	assert.equal(await card.getByRole('rowheader').count(), 6);
	assert.equal(await card.locator('.fui-pagination-summary').innerText(), 'Showing 1–6 of 18');
});

// Native buttons support keyboard navigation, expose the active page and stop at the boundaries.
test('pagination can navigate by keyboard and exposes the current page', async t => {
	const page = await fixture(t);
	const previous = page.getByRole('button', { name: 'Previous page', exact: true });
	assert.equal(await previous.isDisabled(), true);
	await page.getByRole('button', { name: 'Rows per page' }).focus();
	await page.keyboard.press('Tab');
	const first = page.getByRole('button', { name: 'Page 1', exact: true });
	assert.equal(await first.evaluate(element => element.matches(':focus-visible')), true);
	await page.keyboard.press('Tab');
	await page.keyboard.press('Enter');
	assert.equal(await page.getByRole('button', { name: 'Page 2', exact: true }).getAttribute('aria-current'), 'page');
	assert.equal(await page.getByRole('status').innerText(), 'Showing 11–20 of 95');

	await page.getByRole('button', { name: 'Page 10', exact: true }).click();
	assert.equal(await page.getByRole('button', { name: 'Next page' }).isDisabled(), true);
	assert.equal(await page.getByRole('status').innerText(), 'Showing 91–95 of 95');
});

// The numbers carry more contrast and emphasis than the surrounding words in each scheme.
test('pagination summary emphasizes the range and total in both schemes', async t => {
	const page = await fixture(t);
	const summary = page.getByRole('status');
	assert.deepEqual(await summary.locator('strong').allTextContents(), ['1–10', '95']);

	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => { document.documentElement.style.colorScheme = scheme; }, scheme);
		const colors = await summary.evaluate(element => {
			const reference = document.createElement('span');
			reference.style.color = 'var(--fui-color-header)';
			element.append(reference);
			const headingColor = getComputedStyle(reference).color;
			reference.remove();
			return {
				label: getComputedStyle(element).color,
				headingColor,
				digits: [...element.querySelectorAll('strong')].map(number => {
					const { color, fontWeight } = getComputedStyle(number);
					return [color, fontWeight];
				}),
			};
		});
		assert.notEqual(colors.label, colors.headingColor);
		assert.deepEqual(colors.digits, [[colors.headingColor, '500'], [colors.headingColor, '500']]);
	}
});

// The stacked row shows the compact numbered strip even when the full strip would fit by itself.
test('a stacked row uses compact numbered navigation', async t => {
	const page = await fixture(t, { viewport: { width: 900, height: 600 } });
	await page.evaluate(() => {
		document.querySelector('#app').style.width = '580px';
		window.paginationFixture({ total: 1000, model: { page: 7, pageSize: 10 } });
	});
	await page.waitForFunction(() => document.querySelector('.fui-pagination-pages')?.children.length === 9);
	const strip = page.locator('.fui-pagination-pages');
	assert.equal(await strip.evaluate(element => element.scrollWidth === element.clientWidth), true);
});

// The summary aligns with the end when sharing a line and with the start after wrapping.
test('a narrow pagination row aligns metadata according to how it wraps', async t => {
	const page = await fixture(t, { viewport: { width: 900, height: 600 } });
	await page.evaluate(() => {
		document.querySelector('#app').style.width = '335px';
		window.paginationFixture({ variant: 'prev-next', model: { page: 2, pageSize: 10 } });
	});
	const row = page.locator('.fui-pagination-row');
	await page.locator('.fui-pagination-row-stacked').waitFor();
	const layout = () => row.evaluate(element => {
		const [picker, summary, controls] = element.children;
		const [previous, next] = controls.children;
		const metadataBottom = Math.max(picker.getBoundingClientRect().bottom, summary.getBoundingClientRect().bottom);
		return {
			stacked: controls.getBoundingClientRect().top >= metadataBottom,
			summaryStart: summary.getBoundingClientRect().left - element.getBoundingClientRect().left,
			summaryEnd: element.getBoundingClientRect().right - summary.getBoundingClientRect().right,
			summaryWrapped: summary.getBoundingClientRect().top >= picker.getBoundingClientRect().bottom,
			rowWidth: element.clientWidth,
			controlsWidth: controls.clientWidth,
			buttonWidths: [previous.getBoundingClientRect().width, next.getBoundingClientRect().width],
		};
	});
	const narrow = await layout();
	assert.equal(narrow.stacked, true);
	assert.equal(narrow.summaryWrapped, false);
	assert.equal(narrow.summaryEnd, 0);
	assert.equal(narrow.controlsWidth, narrow.rowWidth);
	assert.equal(narrow.buttonWidths[0], narrow.buttonWidths[1]);

	await page.locator('#app').evaluate(element => { element.style.width = '275px'; });
	const wrapped = await layout();
	assert.equal(wrapped.summaryWrapped, true);
	assert.equal(wrapped.summaryStart, 0);

	await page.locator('#app').evaluate(element => { element.style.width = '900px'; });
	await page.locator('.fui-pagination-row-stacked').waitFor({ state: 'detached' });
	assert.equal((await layout()).stacked, false);
});

// The row contributes its natural width when a centered preview sizes to its content.
test('pagination keeps its width in a centered preview', async t => {
	const page = await fixture(t, { viewport: { width: 900, height: 600 } });
	await page.locator('#app').evaluate(element => {
		Object.assign(element.style, { display: 'grid', justifyItems: 'center', width: '375px' });
	});
	const row = page.locator('.fui-pagination-row');
	const nav = row.getByRole('navigation');
	await nav.getByRole('button', { name: 'Next page' }).waitFor();
	const layout = await row.evaluate(element => {
		const bounds = element.getBoundingClientRect();
		const summary = element.querySelector('.fui-pagination-summary');
		const next = element.querySelector('.fui-pagination-arrow:last-child').getBoundingClientRect();
		return { width: bounds.width, summaryHeight: summary.clientHeight, nextFits: next.right <= bounds.right };
	});
	assert.ok(layout.width >= 320);
	assert.equal(layout.summaryHeight, 20);
	assert.equal(layout.nextFits, true);
});

// A size change emits one model update containing both the new size and the reset page.
test('changing page size resets to page one in a single update', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.paginationFixture({ model: { page: 4, pageSize: 10 } }));
	const select = page.getByRole('button', { name: 'Rows per page' });
	await select.press('ArrowDown');
	const list = page.getByRole('listbox', { name: 'Rows per page' });
	await list.press('ArrowDown');
	await list.press('Enter');

	assert.deepEqual(await page.evaluate(() => window.paginationFixture({})), [{ page: 1, pageSize: 25 }]);
	assert.equal(await page.locator('.fui-pagination-summary').innerText(), 'Showing 1–25 of 95');
	await page.waitForFunction(() => document.activeElement?.matches('.fui-select-custom-trigger'));
	assert.equal(await select.innerText(), '25');
});

// FSelect uses its system picker for touch input and still submits a numeric page size.
test('changing page size through the system picker resets to page one on touch devices', async t => {
	const page = await fixture(t, { isMobile: true, hasTouch: true });
	await page.evaluate(() => window.paginationFixture({ model: { page: 4, pageSize: 10 } }));
	await page.getByRole('combobox', { name: 'Rows per page' }).selectOption('25');

	assert.deepEqual(await page.evaluate(() => window.paginationFixture({})), [{ page: 1, pageSize: 25 }]);
});

// Empty data has no numbered navigation and a zero result summary even with a stale model.
test('empty pagination does not expose a phantom page', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.paginationFixture({ total: 0, model: { page: 5, pageSize: 10 } }));
	assert.equal(await page.getByRole('button', { name: 'Page 1', exact: true }).count(), 0);
	assert.equal(await page.getByRole('button', { name: 'Next page', exact: true }).count(), 0);
	assert.equal(await page.getByRole('status').textContent(), '0 items');
});

// Disabled pagination blocks both the numbered controls and page size selector.
test('disabled pagination locks controls during loading', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.paginationFixture({ disabled: true }));
	assert.equal(await page.getByRole('button', { name: 'Page 2', exact: true }).isDisabled(), true);
	assert.equal(await page.getByRole('button', { name: 'Rows per page' }).isDisabled(), true);
});

// The load-more control requests another batch by keyboard and locks while busy or exhausted.
test('load more emits on activation and rejects activation while unavailable', async t => {
	const page = await fixture(t);
	const more = page.getByRole('button', { name: 'Load more' });
	await more.press('Enter');
	assert.equal(await page.locator('#requests').textContent(), '1');
	await page.evaluate(() => window.paginationFixture({ loading: true }));
	assert.equal(await more.getAttribute('aria-busy'), 'true');
	assert.equal(await more.isDisabled(), true);

	await page.evaluate(() => window.paginationFixture({ loading: false, hasMore: false }));
	assert.equal(await more.isDisabled(), true);
	assert.equal(await page.locator('#requests').textContent(), '1');
});

// Load more matches the neutral previous/next controls both standalone and in the row.
test('load more uses the neutral outline in both color schemes', async t => {
	const page = await fixture(t);
	await page.addStyleTag({ content: '.fui-button { transition: none; }' });
	const row = page.locator('.fui-pagination-row');
	const more = page.getByRole('button', { name: 'Load more', exact: true });
	const next = row.getByRole('button', { name: 'Next', exact: true });
	const appearance = button => button.evaluate(element => {
		const { color, backgroundColor, borderTopColor, borderTopWidth } = getComputedStyle(element);
		return { color, backgroundColor, borderTopColor, borderTopWidth };
	});

	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => {
			document.documentElement.style.colorScheme = scheme;
			window.paginationFixture({ variant: 'prev-next' });
		}, scheme);
		const expected = await appearance(next);
		assert.equal(expected.borderTopWidth, '1px');
		assert.deepEqual(await appearance(more), expected);

		await page.evaluate(() => window.paginationFixture({ variant: 'more' }));
		assert.deepEqual(await appearance(row.getByRole('button', { name: 'Load more' })), expected);
	}
});

// The row delegates to the two-arrow navigator and writes its page to the combined model.
test('previous and next buttons navigate the row and honor the page boundaries', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.paginationFixture({ variant: 'prev-next' }));
	const previous = page.getByRole('button', { name: 'Previous', exact: true });
	const next = page.getByRole('button', { name: 'Next', exact: true });
	assert.equal(await previous.isDisabled(), true);
	await next.press('Enter');
	assert.equal(await previous.isEnabled(), true);
	assert.deepEqual(await page.evaluate(() => window.paginationFixture({})), [{ page: 2, pageSize: 10 }]);

	await page.evaluate(() => window.paginationFixture({ model: { page: 10, pageSize: 10 } }));
	assert.equal(await next.isDisabled(), true);
});

// Both secondary navigation buttons render a small sprite arrow and mirror it in RTL.
test('previous and next use the shared direction icons', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.paginationFixture({ variant: 'prev-next' }));
	for (const [label, name] of [['Previous', 'arrow_left'], ['Next', 'arrow_right']]) {
		const icon = page.getByRole('button', { name: label, exact: true }).locator(`.fui-icon-${name}`);
		const use = await icon.locator('use').elementHandle();
		await page.waitForFunction(element => element.getBBox().width > 0, use);
		assert.equal(await icon.getAttribute('aria-hidden'), 'true');
		const { width, height } = await icon.boundingBox();
		assert.deepEqual([width, height], [12, 12]);
	}
	await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
	const transforms = await page.locator('.fui-pagination-prev-next-arrow').evaluateAll(icons =>
		icons.map(icon => new DOMMatrix(getComputedStyle(icon).transform).a));
	assert.deepEqual(transforms, [-1, -1]);
});

// The row uses matching buttons by default and can accent Next independently in either theme.
test('previous and next share an appearance until the next button is accented', async t => {
	const page = await fixture(t);
	await page.addStyleTag({ content: '.fui-button { transition: none; }' });
	await page.evaluate(() => window.paginationFixture({ variant: 'prev-next', model: { page: 2, pageSize: 10 } }));
	const previous = page.getByRole('button', { name: 'Previous', exact: true });
	const next = page.getByRole('button', { name: 'Next', exact: true });
	const appearance = button => button.evaluate(element => {
		const { color, backgroundColor } = getComputedStyle(element);
		return { color, backgroundColor };
	});

	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => {
			document.documentElement.style.colorScheme = scheme;
			window.paginationFixture({ prevNextAppearance: undefined });
		}, scheme);
		const neutral = await appearance(previous);
		assert.deepEqual(await appearance(next), neutral);

		await page.evaluate(() => window.paginationFixture({ prevNextAppearance: 'accented' }));
		const forward = await appearance(next);
		assert.notEqual(forward.color, neutral.color);
		assert.notEqual(forward.backgroundColor, neutral.backgroundColor);
		assert.deepEqual(await appearance(previous), neutral);
	}
});

// More mode forwards the request and leaves the page and data to the caller.
test('more mode requests a batch without changing the page model', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.paginationFixture({ variant: 'more' }));
	const more = page.locator('.fui-pagination-row').getByRole('button', { name: 'Load more' });
	await more.click();
	assert.equal(await page.locator('#row-requests').textContent(), '1');
	assert.deepEqual(await page.evaluate(() => window.paginationFixture({})), []);
	await page.evaluate(() => window.paginationFixture({ model: { page: 10, pageSize: 10 } }));
	assert.equal(await more.isDisabled(), true);
	assert.equal(await page.getByRole('status').innerText(), 'Showing 1–95 of 95');
});

// Each visibility prop affects only its own part of the row.
test('the row can hide its summary and size picker independently', async t => {
	const page = await fixture(t);
	const picker = page.getByRole('button', { name: 'Rows per page' });
	const summary = page.getByRole('status');

	await page.evaluate(() => window.paginationFixture({ showSummary: false }));
	assert.equal(await summary.count(), 0);
	assert.equal(await picker.isVisible(), true);
	await page.evaluate(() => window.paginationFixture({ showSummary: true, showPageSize: false }));
	assert.equal(await summary.isVisible(), true);
	assert.equal(await picker.count(), 0);
	await page.evaluate(() => window.paginationFixture({ showPageSize: true }));
	await picker.waitFor();
	assert.equal(await picker.isVisible(), true);
});

// A pending request locks the row and gives only its own direction an accessible loading state.
test('prev-next loading shows one spinner and locks both buttons and the page size picker', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.paginationFixture({ variant: 'prev-next', model: { page: 2, pageSize: 10 } }));
	const previous = page.getByRole('button', { name: 'Previous', exact: true });
	const next = page.getByRole('button', { name: 'Next', exact: true });
	const picker = page.getByRole('button', { name: 'Rows per page' });
	const previousWidth = (await previous.boundingBox()).width;
	const nextWidth = (await next.boundingBox()).width;

	for (const [direction, pending, other] of [['previous', previous, next], ['next', next, previous]]) {
		await page.evaluate(loadingDirection => window.paginationFixture({ loadingDirection }), direction);
		assert.equal(await pending.getAttribute('aria-busy'), 'true');
		assert.equal(await other.getAttribute('aria-busy'), null);
		assert.equal(await pending.locator('.fui-pagination-prev-next-spinner').isVisible(), true);
		assert.equal(await other.locator('.fui-pagination-prev-next-spinner').count(), 0);
		assert.equal(await pending.isDisabled(), true);
		assert.equal(await other.isDisabled(), true);
		assert.equal(await picker.isDisabled(), true);
		assert.equal((await previous.boundingBox()).width, previousWidth);
		assert.equal((await next.boundingBox()).width, nextWidth);
	}

	await page.evaluate(() => window.paginationFixture({ loadingDirection: null }));
	assert.equal(await previous.isEnabled(), true);
	assert.equal(await next.isEnabled(), true);
	assert.equal(await picker.isEnabled(), true);
});

// Explicitly disabling an available load-more action also silences the event.
test('disabled load more stays unavailable even when another page exists', async t => {
	const page = await fixture(t);
	const more = page.getByRole('button', { name: 'Load more' });
	await page.evaluate(() => window.paginationFixture({ disabled: true }));
	assert.equal(await more.isDisabled(), true);
	await more.press('Enter');
	assert.equal(await page.locator('#requests').textContent(), '0');
});
