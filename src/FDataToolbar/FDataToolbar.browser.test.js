import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FDataToolbar/FDataToolbar.browser.fixture.js', 'mountToolbar', {
	plugins: [tailwindcss()],
});

const props = {
	showFilters: true, filterCount: 20, filtersOpen: false,
	showRefresh: true, showSave: true, showSearch: true,
	actionOptions: [{ value: 0, label: 'Export' }, { value: 'delete', label: 'Delete', disabled: true }],
	selectedCount: 15, totalCount: 199,
};

// Built-in controls emit page-owned actions and update the controlled search text.
test('toolbar sends filter, search, refresh and save actions to the page', async t => {
	const page = await fixture(t);
	await page.evaluate(props => window.mountToolbar(props), props);
	const filter = page.getByRole('button', { name: 'Filters (20 active)' });
	assert.equal(await filter.getAttribute('aria-expanded'), 'false');
	await filter.click();
	await page.getByRole('button', { name: 'Refresh' }).click();
	await page.getByRole('button', { name: 'Save' }).click();
	await page.getByRole('searchbox', { name: 'Search' }).fill('Order 42');
	assert.deepEqual(await page.evaluate(() => window.toolbarState()), {
		search: 'Order 42', action: null, events: [['filter'], ['refresh'], ['save']],
	});
	await page.evaluate(() => window.updateToolbar({ filtersOpen: true, filterCount: 120 }));
	assert.equal(await page.getByRole('button', { name: 'Filters (120 active)' }).getAttribute('aria-expanded'), 'true');
	assert.equal(await page.locator('.fui-data-toolbar-badge').innerText(), '99+');
	await page.evaluate(() => window.updateToolbar({ filterCount: 0 }));
	assert.equal(await page.locator('.fui-data-toolbar-badge').count(), 0);
});

// An action value of zero is valid; execution requires a selection when a count is supplied.
test('bulk execution supports zero action values and explicit all selection', async t => {
	const page = await fixture(t);
	await page.evaluate(props => window.mountToolbar({ ...props, selectedCount: 0 }), props);
	const selector = page.getByRole('button', { name: 'Action', exact: true });
	const execute = page.getByRole('button', { name: 'Execute' });
	await selector.click();
	await page.getByRole('option', { name: 'Export' }).click();
	assert.equal(await page.locator('.fui-data-toolbar-actions .fui-select-clear').count(), 0);
	assert.equal(await execute.isDisabled(), true);
	await page.evaluate(() => window.updateToolbar({ selectedCount: 1 }));
	assert.equal(await execute.isEnabled(), true);
	await execute.click();
	await page.evaluate(() => window.updateToolbar({ selectedCount: 0, allSelected: true }));
	assert.equal(await execute.isEnabled(), true);
	assert.equal(await page.locator('.fui-data-toolbar-selection').innerText(), 'All 199 selected');
	await execute.click();
	await page.evaluate(() => window.updateToolbar({ totalCount: 0 }));
	assert.equal(await execute.isDisabled(), true);
	assert.deepEqual((await page.evaluate(() => window.toolbarState())).events, [['execute', 0], ['execute', 0]]);
});

// Toolbar theme tokens can be inherited from the surrounding page.
test('toolbar supports inherited theme overrides', async t => {
	const page = await fixture(t);
	await page.evaluate(props => {
		document.documentElement.style.setProperty('--fui-data-toolbar-padding', '12px');
		document.documentElement.style.setProperty('--fui-data-toolbar-icon-stroke-m', '2.5');
		document.documentElement.style.setProperty('--fui-color-data-toolbar-bg', 'rgb(12 34 56)');
		window.mountToolbar(props);
	}, props);
	const toolbar = page.locator('.fui-data-toolbar');
	await toolbar.waitFor();
	const styles = await toolbar.evaluate(el => ({
		padding: getComputedStyle(el).paddingTop,
		background: getComputedStyle(el).backgroundColor,
		stroke: getComputedStyle(el.querySelector('.fui-data-toolbar-filter svg')).getPropertyValue('--fui-icon-stroke-width').trim(),
	}));
	assert.deepEqual(styles, { padding: '12px', background: 'rgb(12, 34, 56)', stroke: '2.5' });
});

// Keyboard focus on Execute uses a contrasting gray outline in both schemes.
test('Execute uses a contrasting gray focus color', async t => {
	const page = await fixture(t);
	await page.evaluate(props => window.mountToolbar({ ...props, action: 0 }), props);
	const execute = page.getByRole('button', { name: 'Execute' });
	await execute.waitFor();
	await page.keyboard.press('Tab');
	await execute.focus();
	assert.equal(await execute.evaluate(el => el.matches(':focus-visible')), true);
	for (const scheme of ['light', 'dark']) {
		const styles = await execute.evaluate(async (button, scheme) => {
			document.documentElement.style.colorScheme = scheme;
			const sample = document.createElement('span');
			sample.style.color = 'var(--fui-color-data-toolbar-execute-focus)';
			document.body.append(sample);
			await new Promise(requestAnimationFrame);
			await Promise.all(button.getAnimations().map(animation => animation.finished));
			const result = {
				outline: getComputedStyle(button).outlineColor,
				expected: getComputedStyle(sample).color,
				width: getComputedStyle(button).outlineWidth,
			};
			sample.remove();
			return result;
		}, scheme);
		assert.equal(styles.outline, styles.expected, scheme);
		assert.equal(styles.width, '4px');
	}
});

// Busy controls cannot be reactivated while the caller is processing an operation.
test('refresh save and bulk actions expose their independent busy states', async t => {
	const page = await fixture(t);
	await page.evaluate(props => window.mountToolbar({ ...props, action: 0, refreshing: true, saving: true, actionBusy: true }), props);
	for (const label of ['Refresh', 'Save', 'Execute']) {
		const button = page.getByRole('button', { name: label });
		assert.equal(await button.isDisabled(), true);
		assert.equal(await button.getAttribute('aria-busy'), 'true');
	}
	assert.equal(await page.getByRole('searchbox', { name: 'Search' }).isEnabled(), true);
	await page.evaluate(() => window.updateToolbar({ refreshing: false, saving: false, saveDisabled: true, actionBusy: false }));
	assert.equal(await page.getByRole('button', { name: 'Refresh' }).isEnabled(), true);
	assert.equal(await page.getByRole('button', { name: 'Save' }).isDisabled(), true);
});

// A custom action slot replaces the built-in action selector, and arbitrary menu content can close the dropdown.
test('toolbar exposes custom controls and an accessible overflow menu', async t => {
	const page = await fixture(t);
	await page.evaluate(props => window.mountToolbar(props, true), props);
	assert.equal(await page.getByRole('button', { name: 'Create' }).isVisible(), true);
	assert.equal(await page.getByRole('button', { name: 'Custom action' }).isVisible(), true);
	assert.equal(await page.getByRole('button', { name: 'Execute' }).count(), 0);
	const trigger = page.getByRole('button', { name: 'More actions' });
	await trigger.press('Enter');
	assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
	await page.getByRole('button', { name: 'Export history' }).click();
	assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
});

// Wide toolbars fit on one level, while narrow toolbars wrap without horizontal overflow.
test('toolbar wraps its control groups in a narrow container', async t => {
	const page = await fixture(t, { viewport: { width: 340, height: 700 } });
	await page.evaluate(props => window.mountToolbar(props), props);
	await page.getByRole('button', { name: 'Action', exact: true }).waitFor();
	await page.locator('.fui-data-toolbar-bulk.is-wrapped').waitFor();
	await page.locator('.fui-data-toolbar-end.is-wrapped').waitFor();
	const layout = await page.locator('.fui-data-toolbar').evaluate(el => {
		const search = el.querySelector('.fui-data-toolbar-search');
		const filter = el.querySelector('.fui-data-toolbar-filter');
		const bulk = el.querySelector('.fui-data-toolbar-bulk');
		const actions = el.querySelector('.fui-data-toolbar-actions');
		const end = el.querySelector('.fui-data-toolbar-end');
		const style = getComputedStyle(el);
		const contentWidth = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
		return {
			width: el.clientWidth, scrollWidth: el.scrollWidth,
			searchTop: search.getBoundingClientRect().top,
			filterTop: filter.getBoundingClientRect().top,
			contentWidth,
			bulkWidth: bulk.getBoundingClientRect().width,
			actionsWidth: actions.getBoundingClientRect().width,
			endWidth: end.getBoundingClientRect().width,
		};
	});
	assert.ok(layout.searchTop > layout.filterTop);
	assert.ok(layout.scrollWidth <= layout.width + 1);
	assert.ok(Math.abs(layout.bulkWidth - layout.contentWidth) < 2);
	assert.ok(Math.abs(layout.actionsWidth - layout.contentWidth) < 2);
	assert.ok(Math.abs(layout.endWidth - layout.contentWidth) < 2);

	await page.setViewportSize({ width: 1350, height: 700 });
	await page.locator('.fui-data-toolbar-bulk.is-wrapped').waitFor({ state: 'detached' });
	await page.locator('.fui-data-toolbar-end.is-wrapped').waitFor({ state: 'detached' });
	assert.ok((await page.locator('.fui-data-toolbar-actions').boundingBox()).width < layout.actionsWidth);
});


// The filter's open state is conveyed by its ARIA state, while its idle background remains transparent.
test('toolbar uses balanced padding and consistent button colors and strokes', async t => {
	const page = await fixture(t);
	await page.evaluate(props => window.mountToolbar({ ...props, filtersOpen: true, selectedCount: 0 }), props);
	await page.getByRole('button', { name: 'Action', exact: true }).waitFor();
	const styles = await page.locator('.fui-data-toolbar').evaluate(el => {
		const root = getComputedStyle(el);
		const filter = el.querySelector('.fui-data-toolbar-filter');
		const execute = el.querySelector('.fui-data-toolbar-execute');
		const select = el.querySelector('.fui-select-custom-trigger');
		return {
			padding: [root.paddingTop, root.paddingRight, root.paddingBottom, root.paddingLeft],
			filterBackground: getComputedStyle(filter).backgroundColor,
			stroke: getComputedStyle(filter.querySelector('svg')).getPropertyValue('--fui-icon-stroke-width').trim(),
			executeBackground: getComputedStyle(execute).backgroundColor,
			executeOpacity: getComputedStyle(execute).opacity,
			selectBorder: getComputedStyle(select).borderTopColor,
		};
	});
	assert.equal(new Set(styles.padding).size, 1);
	assert.equal(styles.filterBackground, 'rgba(0, 0, 0, 0)');
	assert.equal(styles.stroke, '1.4');
	assert.equal(styles.executeBackground, styles.selectBorder);
	assert.equal(styles.executeOpacity, '1');
});


// Every built-in control and a custom button using the slot size share the toolbar height.
test('toolbar sizes align buttons select and search at 28, 36 and 42 pixels', async t => {
	const page = await fixture(t, { viewport: { width: 1400, height: 800 } });
	await page.evaluate(props => window.mountToolbar(props), props);
	await page.getByRole('button', { name: 'Action', exact: true }).waitFor();
	for (const [size, height] of [['s', 28], ['m', 36], ['xl', 42]]) {
		await page.evaluate(size => window.updateToolbar({ size }), size);
		const heights = await page.locator('.fui-data-toolbar').evaluate(el =>
			[...el.querySelectorAll('.fui-button, .fui-select-custom-trigger, .fui-data-toolbar-search')]
				.map(control => control.getBoundingClientRect().height));
		assert.equal(heights.length, 8);
		assert.ok(heights.every(value => Math.abs(value - height) < 1), `${size}: ${heights.join(', ')}`);
	}
});


// Filter counts stay anchored to the icon corner and leave room for two digits at each size.
test('filter badge fits two digits and follows the icon across sizes', async t => {
	const page = await fixture(t, { viewport: { width: 1400, height: 800 } });
	await page.evaluate(props => window.mountToolbar(props), props);
	const badge = page.locator('.fui-data-toolbar-badge');
	await badge.waitFor();
	for (const size of ['s', 'm', 'xl']) {
		for (const filterCount of [2, 99]) {
			await page.evaluate(next => window.updateToolbar(next), { size, filterCount });
			const geometry = await badge.evaluate(el => {
				const icon = el.parentElement.querySelector('svg').getBoundingClientRect();
				const rect = el.getBoundingClientRect();
				const text = document.createRange();
				text.selectNodeContents(el);
				const fontSize = parseFloat(getComputedStyle(el).fontSize);
				const textRect = text.getBoundingClientRect();
				return {
					x: rect.left + rect.width / 2 - icon.right,
					y: rect.top + rect.height / 2 - icon.top,
					expectedX: -fontSize * 0.1,
					expectedY: fontSize * 0.1 + rect.height * 0.1,
					leftPadding: textRect.left - rect.left,
					rightPadding: rect.right - textRect.right,
				};
			});
			assert.ok(Math.abs(geometry.x - geometry.expectedX) < 1);
			assert.ok(Math.abs(geometry.y - geometry.expectedY) < 1);
			assert.ok(geometry.leftPadding >= 1);
			assert.ok(geometry.rightPadding >= 1);
		}
	}
});


// The centered divider leaves twice the panel padding on the action side.
test('toolbar divider leaves extra space before the action selector', async t => {
	const page = await fixture(t, { viewport: { width: 1400, height: 800 } });
	await page.evaluate(props => window.mountToolbar(props), props);
	await page.getByRole('button', { name: 'Action', exact: true }).waitFor();
	const geometry = await page.locator('.fui-data-toolbar').evaluate(el => {
		const controls = el.querySelector('.fui-data-toolbar-controls').getBoundingClientRect();
		const bulk = el.querySelector('.fui-data-toolbar-bulk');
		const select = el.querySelector('.fui-data-toolbar-actions').getBoundingClientRect();
		const divider = getComputedStyle(bulk, '::before');
		const start = bulk.getBoundingClientRect().left + parseFloat(divider.insetInlineStart);
		return {
			padding: parseFloat(getComputedStyle(el).paddingLeft),
			leftGap: start - controls.right,
			rightGap: select.left - start - parseFloat(divider.borderInlineStartWidth),
			height: parseFloat(divider.blockSize),
			controlHeight: controls.height,
		};
	});
	assert.ok(Math.abs(geometry.leftGap - geometry.padding) < 1);
	assert.ok(Math.abs(geometry.rightGap - geometry.padding * 2) < 1);
	assert.equal(geometry.height, 16);
	assert.ok(geometry.height < geometry.controlHeight);
});


// When only search wraps, the action selector fills the remaining space while the divider retains its spacing.
test('toolbar expands the action selector when search wraps alone', async t => {
	const page = await fixture(t, { viewport: { width: 1400, height: 800 } });
	await page.evaluate(props => window.mountToolbar(props), props);
	const select = page.locator('.fui-data-toolbar-actions > .fui-select');
	await select.waitFor();
	const initialWidth = (await select.boundingBox()).width;
	await page.setViewportSize({ width: 700, height: 800 });
	await page.locator('.fui-data-toolbar-end.is-wrapped').waitFor();
	const layout = await page.locator('.fui-data-toolbar').evaluate(el => {
		const controls = el.querySelector('.fui-data-toolbar-controls');
		const bulk = el.querySelector('.fui-data-toolbar-bulk');
		const divider = getComputedStyle(bulk, '::before');
		const left = bulk.getBoundingClientRect().left;
		return {
			wrapped: bulk.classList.contains('is-wrapped'),
			leftGap: left + parseFloat(divider.insetInlineStart) - controls.getBoundingClientRect().right,
			rightGap: el.getBoundingClientRect().right - bulk.getBoundingClientRect().right,
			padding: parseFloat(getComputedStyle(el).paddingRight),
		};
	});
	assert.equal(layout.wrapped, false);
	assert.ok(Math.abs(layout.leftGap - layout.padding) < 1);
	assert.ok(Math.abs(layout.rightGap - layout.padding) < 1);
	assert.ok((await select.boundingBox()).width > initialWidth);
	await page.setViewportSize({ width: 1400, height: 800 });
	await page.locator('.fui-data-toolbar-end.is-wrapped').waitFor({ state: 'detached' });
	assert.ok(Math.abs((await select.boundingBox()).width - initialWidth) < 1);
});


// Disabled action controls retain a visible outline and use the same joined color in both schemes.
test('disabled action selector and Execute use matching colors in both schemes', async t => {
	const page = await fixture(t);
	await page.evaluate(props => window.mountToolbar({ ...props, actionOptions: [] }), props);
	const selector = page.getByRole('button', { name: 'Action', exact: true });
	await selector.waitFor();
	assert.equal(await selector.isDisabled(), true);
	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => { document.documentElement.style.colorScheme = scheme; }, scheme);
		await page.waitForFunction(() => {
			const select = document.querySelector('.fui-data-toolbar-actions .fui-select-custom-trigger');
			const execute = document.querySelector('.fui-data-toolbar-execute');
			return getComputedStyle(select).borderTopColor === getComputedStyle(execute).backgroundColor;
		});
		const styles = await page.locator('.fui-data-toolbar').evaluate(el => ({
			panel: getComputedStyle(el).backgroundColor,
			border: getComputedStyle(el.querySelector('.fui-select-custom-trigger')).borderTopColor,
			execute: getComputedStyle(el.querySelector('.fui-data-toolbar-execute')).backgroundColor,
		}));
		assert.notEqual(styles.border, styles.panel);
		assert.equal(styles.execute, styles.border);
	}
});
