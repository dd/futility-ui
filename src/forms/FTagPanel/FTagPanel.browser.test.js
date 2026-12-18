import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FTagPanel/FTagPanel.browser.fixture.js', 'mountTagPanel', {
	plugins: [tailwindcss()],
});

// The footer indicates hidden options and keyboard expansion enters the newly revealed tags.
test('collapsed panel moves focus to newly revealed tags', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTagPanel({
		label: 'Status',
		maxVisiblePx: 45,
		optionList: [
			{ value: 'draft', label: 'Draft' },
			{ label: 'Review group', options: [{ value: 'review', label: 'Review' }] },
		],
	}, ['review']));
	const expand = page.getByRole('button', { name: /Show all.*1 selected/ });
	await expand.waitFor();
	assert.equal(await expand.getAttribute('aria-expanded'), 'false');
	assert.equal(await page.getByRole('checkbox', { name: 'Review' }).count(), 0);

	assert.equal(await expand.getAttribute('title'), 'Show all · 1 hidden option · 1 selected among hidden options');
	assert.equal((await expand.textContent()).trim(), 'Show all');
	await expand.press('Enter');
	const review = page.getByRole('checkbox', { name: 'Review' });
	assert.equal(await review.evaluate(el => document.activeElement === el), true);
	assert.equal(await review.isChecked(), true);
	await review.press('Space');
	assert.deepEqual(await page.evaluate(() => window.getSelected()), []);
});

// Bulk selection includes collapsed options while skipping disabled ones.
test('select all selects enabled options across groups', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTagPanel({
		maxVisiblePx: 45,
		optionList: [
			{ value: 'draft', label: 'Draft' },
			{ label: 'Closed', options: [
				{ value: 'complete', label: 'Complete' },
				{ value: 'cancelled', label: 'Cancelled', disabled: true },
			] },
		],
	}, []));
	const selectAll = page.getByRole('button', { name: 'Select all' });
	assert.equal((await selectAll.boundingBox()).height, 36);
	assert.equal((await page.locator('.fui-tag-panel-controls').boundingBox()).height, 37);
	assert.equal(await selectAll.evaluate(el => getComputedStyle(el).borderRadius), '7px 0px 0px');
	assert.equal(await page.getByRole('button', { name: 'Clear' }).evaluate(el => getComputedStyle(el).borderRadius), '0px');
	await selectAll.click();
	assert.deepEqual(await page.evaluate(() => window.getSelected()), ['draft', 'complete']);
	const clear = page.getByRole('button', { name: 'Clear' });
	const normalColor = await clear.evaluate(el => getComputedStyle(el).color);
	await clear.hover();
	assert.equal(await clear.evaluate(el => getComputedStyle(el).color), normalColor);
	assert.notEqual(await clear.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
	await clear.click();
	assert.deepEqual(await page.evaluate(() => window.getSelected()), []);
});

// Options override their group color and both types of chip accept custom CSS colors.
test('chip colors resolve through the group and accept custom names', async t => {
	const page = await fixture(t);
	await page.addStyleTag({ content: '[data-color="teal"] { --fui-chip-bg: rgb(12, 90, 80); }' });
	await page.evaluate(() => window.mountTagPanel({
		chipColor: 'blue',
		optionList: [
			{ value: 'draft', label: 'Draft' },
			{ label: 'Group', color: 'teal', options: [
				{ value: 'complete', label: 'Complete' },
				{ value: 'review', label: 'Review', color: 'yellow' },
			] },
		],
	}, ['complete']));
	const color = label => page.locator('[data-color]').filter({ hasText: label });
	assert.equal(await color('Draft').getAttribute('data-color'), 'blue');
	assert.equal(await color('Draft').evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
	assert.equal(await color('Review').getAttribute('data-color'), 'yellow');
	assert.equal(await color('Complete').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(12, 90, 80)');

	await page.evaluate(() => window.mountTagPanel({ chipColor: 'teal' }, ['Dispatch'], 'input'));
	assert.equal(await color('Dispatch').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(12, 90, 80)');
});

// Read-only tags remain keyboard focusable but ignore attempts to toggle them.
test('read-only selection stays intact after pressing Space', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTagPanel({
		readonly: true,
		optionList: [{ value: 'draft', label: 'Draft' }],
	}, ['draft']));
	const draft = page.getByRole('checkbox', { name: 'Draft' });
	await draft.press('Space');
	assert.equal(await draft.evaluate(el => document.activeElement === el), true);
	assert.equal(await draft.isChecked(), true);
	assert.deepEqual(await page.evaluate(() => window.getSelected()), ['draft']);
});

// One tab stop covers all visible tags. Arrow navigation crosses groups and skips disabled tags.
test('keyboard navigation moves within the panel using one tab stop', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		const next = document.createElement('button');
		next.textContent = 'Next field';
		document.querySelector('#app').after(next);
		window.mountTagPanel({
			maxVisiblePx: null,
			optionList: [
				{ value: 'draft', label: 'Draft' },
				{ value: 'processing', label: 'Processing', disabled: true },
				{ label: 'Closed', options: [
					{ value: 'complete', label: 'Complete' },
					{ value: 'returned', label: 'Returned' },
				] },
			],
		}, []);
	});
	const draft = page.getByRole('checkbox', { name: 'Draft' });
	const complete = page.getByRole('checkbox', { name: 'Complete' });
	const returned = page.getByRole('checkbox', { name: 'Returned' });
	await page.getByRole('button', { name: 'Select all' }).focus();
	await page.keyboard.press('Tab');
	assert.equal(await draft.evaluate(el => document.activeElement === el), true);

	await page.keyboard.press('ArrowRight');
	assert.equal(await complete.evaluate(el => document.activeElement === el), true);
	assert.deepEqual(await page.evaluate(() => window.getSelected()), []);

	await page.keyboard.press('End');
	assert.equal(await returned.evaluate(el => document.activeElement === el), true);
	await page.keyboard.press('Space');
	assert.deepEqual(await page.evaluate(() => window.getSelected()), ['returned']);

	await page.keyboard.press('Tab');
	assert.equal(await page.getByRole('button', { name: 'Next field' }).evaluate(el => document.activeElement === el), true);
	await page.keyboard.press('Shift+Tab');
	assert.equal(await returned.evaluate(el => document.activeElement === el), true);
});


// An invalid panel applies the error styling to the whole 1 px frame.
test('error changes the panel border and background', async t => {
	const page = await fixture(t);
	const mount = error => page.evaluate(error => window.mountTagPanel({ label: 'Status', error }, []), error);
	const panel = page.getByRole('group', { name: 'Status' });
	const appearance = () => panel.evaluate(el => {
		const { borderTopWidth, borderTopColor, backgroundColor } = getComputedStyle(el);
		const { borderBottomWidth, borderBottomColor } = getComputedStyle(el.querySelector('.fui-tag-panel-controls'));
		return { borderTopWidth, borderTopColor, backgroundColor, borderBottomWidth, borderBottomColor };
	});

	await mount(false);
	const normal = await appearance();
	await mount(true);
	const invalid = await appearance();
	assert.equal(await panel.getAttribute('aria-invalid'), 'true');
	assert.equal(normal.borderTopWidth, '1px');
	assert.equal(invalid.borderTopWidth, '1px');
	assert.equal(normal.borderBottomWidth, '1px');
	assert.equal(invalid.borderBottomWidth, '1px');
	assert.equal(normal.borderBottomColor, normal.borderTopColor);
	assert.equal(invalid.borderBottomColor, invalid.borderTopColor);
	assert.notEqual(invalid.borderTopColor, normal.borderTopColor);
	assert.notEqual(invalid.backgroundColor, normal.backgroundColor);
});


// The entire footer is actionable and shares the option area background without a divider.
test('show all fills the footer and uses the panel text color', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTagPanel({
		label: 'Status',
		maxVisiblePx: 45,
		optionList: [
			{ value: 'draft', label: 'Draft' },
			{ label: 'Review group', options: [{ value: 'review', label: 'Review' }] },
		],
	}, []));
	const panel = page.getByRole('group', { name: 'Status' });
	const expand = page.getByRole('button', { name: /Show all/ });
	await expand.waitFor();
	const footer = panel.locator('.fui-tag-panel-footer');
	const options = panel.locator('.fui-tag-panel-options');
	const style = (locator, property) => locator.evaluate((el, name) => getComputedStyle(el)[name], property);

	assert.equal((await expand.boundingBox()).width, (await footer.boundingBox()).width);
	assert.equal(await style(expand, 'color'), await style(panel, 'color'));
	assert.equal(await style(footer, 'borderTopWidth'), '0px');
	assert.equal(await style(footer, 'backgroundColor'), 'rgba(0, 0, 0, 0)');
	assert.equal(await style(footer, 'position'), 'relative');
	assert.equal(await style(footer, 'backdropFilter'), 'blur(5px)');
	const viewport = panel.locator('.fui-tag-panel-viewport');
	const content = panel.locator('.fui-tag-panel-content');
	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => { document.documentElement.style.colorScheme = scheme; }, scheme);
		assert.equal(await style(options, 'borderTopLeftRadius'), '0px');
		assert.equal(await style(viewport, 'borderTopLeftRadius'), '0px');
		assert.equal(await style(panel, 'borderTopLeftRadius'), '8px');
		assert.equal(await style(content, 'borderBottomLeftRadius'), '7px');
	}
	const label = expand.locator('.fui-tag-panel-expand-label');
	assert.equal(await style(expand, 'outlineStyle'), 'none');
	assert.equal(await style(label, 'outlineColor'), 'rgba(0, 0, 0, 0)');
	await expand.focus();
	assert.equal(await style(expand, 'outlineStyle'), 'none');
	assert.equal(await style(label, 'outlineWidth'), '2px');
	assert.ok((await label.boundingBox()).width < (await expand.boundingBox()).width);
	await page.waitForFunction(() => getComputedStyle(document.querySelector('.fui-tag-panel-expand-label')).outlineColor !== 'rgba(0, 0, 0, 0)');
	await page.getByRole('checkbox', { name: 'Draft' }).focus();
	assert.equal(await style(expand, 'outlineStyle'), 'none');
	await page.waitForFunction(() => getComputedStyle(document.querySelector('.fui-tag-panel-expand-label')).outlineColor === 'rgba(0, 0, 0, 0)');
	assert.equal(await style(expand, 'outlineStyle'), 'none');
	await expand.click({ position: { x: 2, y: 8 } });
	assert.equal(await page.getByRole('checkbox', { name: 'Review' }).isVisible(), true);
	assert.equal(await style(footer, 'backgroundColor'), 'rgba(0, 0, 0, 0)');
	assert.equal(await style(footer, 'position'), 'relative');
	assert.equal(await style(footer, 'backdropFilter'), 'blur(5px)');
	assert.equal(await style(options, 'backgroundColor'), 'rgba(0, 0, 0, 0)');
	assert.notEqual(await style(content, 'backgroundColor'), 'rgba(0, 0, 0, 0)');
});


// Collapsing preserves the complete wrapped rows, and resizing recomputes the visible tags.
test('collapsed grouped options fill available row width', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		document.querySelector('#app').style.width = '600px';
		window.mountTagPanel({
			maxVisiblePx: 105,
			optionList: [
				{ value: 'draft', label: 'Draft' },
				{ value: 'processing', label: 'In progress' },
				{ label: 'Needs attention', options: [
					{ value: 'blocked', label: 'Blocked' },
					{ value: 'review', label: 'Awaiting review' },
				] },
				{ label: 'Closed', options: [{ value: 'done', label: 'Complete' }] },
			],
		}, ['done']);
	});
	const expand = page.getByRole('button', { name: /Show all.*1 hidden option/ });
	await expand.waitFor();
	const visible = page.getByRole('checkbox');
	assert.equal(await visible.count(), 4);
	assert.ok((await page.locator('.fui-tag-panel-viewport').boundingBox()).height <= 105);
	const review = page.getByRole('checkbox', { name: 'Awaiting review' });
	const before = await review.boundingBox();
	const heading = await page.getByText('Needs attention', { exact: true }).boundingBox();
	const headingGap = before.y - (heading.y + heading.height);
	assert.ok(headingGap >= 2 && headingGap <= 4);
	await expand.click();
	assert.deepEqual(await review.boundingBox(), before);

	await page.getByRole('button', { name: 'Show less' }).click();
	await page.evaluate(() => { document.querySelector('#app').style.width = '140px'; });
	await page.getByRole('button', { name: /Show all.*3 hidden options/ }).waitFor();
	assert.equal(await visible.count(), 3);
	assert.equal(await page.locator('[data-option-index="2"]').evaluate(el => el.inert), false);
	assert.equal(await page.locator('[data-option-index="3"]').evaluate(el => el.inert), true);
	await page.evaluate(() => { document.querySelector('#app').style.width = '600px'; });
	await expand.waitFor();
	assert.equal(await visible.count(), 4);
});


// A pixel limit smaller than a row preserves the limit and leaves the expand control available.
test('a fractional pixel limit below one row can still be expanded', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTagPanel({
		maxVisiblePx: 20.5,
		optionList: [{ value: 'draft', label: 'Draft' }],
	}, []));
	const expand = page.getByRole('button', { name: /Show all.*1 hidden option/ });
	await expand.waitFor();
	assert.equal(await page.getByRole('checkbox').count(), 1);
	assert.ok((await page.locator('.fui-tag-panel-viewport').boundingBox()).height <= 20.5);
	await expand.press('Enter');
	assert.equal(await page.getByRole('checkbox', { name: 'Draft' }).isVisible(), true);
});


// A partially visible tag can be clicked while obscured tags remain inaccessible.
test('default height leaves partially visible tags interactive', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		document.querySelector('#app').style.width = '140px';
		window.mountTagPanel({
			optionList: [
				{ value: 1, label: 'First tag' },
				{ value: 2, label: 'Second tag' },
				{ value: 3, label: 'Third tag' },
				{ value: 4, label: 'Fourth tag' },
			],
		}, []);
	});
	await page.getByRole('button', { name: /Show all/ }).waitFor();
	const viewport = await page.locator('.fui-tag-panel-viewport').boundingBox();
	const footer = await page.locator('.fui-tag-panel-footer').boundingBox();
	const third = page.locator('[data-option-index="2"]');
	const preview = await third.boundingBox();
	assert.equal(footer.y - viewport.y, 82);
	assert.ok(preview.y < footer.y);
	assert.ok(preview.y + preview.height > footer.y);
	assert.equal(await third.evaluate(el => el.inert), false);
	assert.equal(await page.locator('[data-option-index="3"]').evaluate(el => el.inert), true);
	assert.equal(await page.getByRole('checkbox').count(), 3);
	await page.mouse.click(preview.x + 5, preview.y + 1);
	assert.deepEqual(await page.evaluate(() => window.getSelected()), [3]);
	await page.getByRole('checkbox', { name: 'Third tag' }).press('End');
	assert.equal(await page.getByRole('checkbox', { name: 'Third tag' }).evaluate(el => document.activeElement === el), true);
	await page.getByRole('button', { name: /Show all/ }).press('Enter');
	assert.ok(await page.getByRole('checkbox', { name: 'Fourth tag' }).isVisible());
});


// Error colors apply to built-in actions and explicitly styled slot controls only.
test('control slot actions opt in to panel error styling', async t => {
	const page = await fixture(t);
	const mount = (error, component) => page.evaluate(({ error, component }) => window.mountTagPanel({
		error,
		optionList: [{ value: 'draft', label: 'Draft' }, { value: 'review', label: 'Review' }],
	}, ['draft'], component), { error, component });
	const color = name => page.getByRole('button', { name, exact: true }).evaluate(el => getComputedStyle(el).color);
	await mount(false, 'panel');
	const normal = await color('Clear');
	await mount(true, 'panel');
	const error = await color('Clear');
	assert.notEqual(error, normal);
	assert.equal(await color('Select all'), error);

	const selectAll = page.getByRole('button', { name: 'Select all', exact: true });
	for (const scheme of ['light', 'dark']) {
		await page.evaluate(scheme => { document.documentElement.style.colorScheme = scheme; }, scheme);
		await selectAll.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
		const restingColor = await color('Select all');
		await selectAll.hover();
		await selectAll.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
		assert.equal(await color('Select all'), restingColor);
		assert.match(await selectAll.evaluate(el => getComputedStyle(el).backgroundColor), /^color\(srgb/);
		await page.mouse.move(0, 0);
	}

	await page.evaluate(() => { document.documentElement.style.colorScheme = 'light'; });
	await mount(false, 'custom-control');
	const customColor = await color('Custom');
	await mount(true, 'custom-control');
	assert.equal(await color('Custom'), customColor);
	assert.equal(await color('Styled'), error);
});


// The panel uses its contents' intrinsic width without exceeding the available width.
test('panel fits its content and wraps within its parent', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		document.querySelector('#app').style.width = '600px';
		window.mountTagPanel({ optionList: [{ value: 'draft', label: 'Draft' }] }, []);
	});
	const panel = page.locator('.fui-tag-panel');
	const small = (await panel.boundingBox()).width;
	assert.ok(small < 600);

	await page.evaluate(() => window.mountTagPanel({
		optionList: [{ value: 'draft', label: 'Draft with a considerably longer option label' }],
	}, []));
	assert.ok((await panel.boundingBox()).width > small);
	await page.evaluate(() => { document.querySelector('#app').style.width = '140px'; });
	assert.ok((await panel.boundingBox()).width <= 140);
});


// Panel sizes apply consistently to control buttons, selectable chips and internal spacing.
test('panel sizes scale controls, chips and spacing', async t => {
	const page = await fixture(t);
	const expected = [
		{ size: 's', chip: 'xs', chipHeight: 20, buttonHeight: 28, spacing: 6 },
		{ size: 'm', chip: 's', chipHeight: 22, buttonHeight: 36, spacing: 8 },
		{ size: 'xl', chip: 'm', chipHeight: 25, buttonHeight: 42, spacing: 10 },
	];
	const button = page.getByRole('button', { name: 'Select all' });
	const chip = page.locator('.fui-tag-panel-chip-content');
	const options = page.locator('.fui-tag-panel-options');
	for (const { size, chip: chipSize, chipHeight, buttonHeight, spacing } of expected) {
		await page.evaluate(size => window.mountTagPanel({
			size,
			optionList: [{ value: 'draft', label: 'Draft' }],
		}, []), size);
		assert.equal((await button.boundingBox()).height, buttonHeight);
		assert.ok(await chip.evaluate((el, value) => el.classList.contains(`fui-chip-size-${value}`), chipSize));
		assert.equal((await chip.boundingBox()).height, chipHeight);
		assert.equal(await options.evaluate(el => getComputedStyle(el).padding), `${spacing}px`);
		assert.equal(await options.evaluate(el => getComputedStyle(el).gap), `${spacing}px`);
	}
});
