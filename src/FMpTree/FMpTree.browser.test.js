import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';
import ficonSpritemap from '../../scripts/ficonSpritemap.js';

const fixture = createBrowserFixture('/src/FMpTree/FMpTree.browser.fixture.js', 'mountTree', {
	plugins: [tailwindcss(), ficonSpritemap()],
});
async function mount(t, options = {}) {
	const page = await fixture(t);
	await page.evaluate(options => window.mountTree(options), options);
	return page;
}

// Custom row content retains tree navigation and the library-owned drag handle.
test('supports row components, slot precedence and keyboard expansion', async t => {
	const page = await mount(t, { component: true, slot: true });
	assert.equal(await page.locator('.slot-row').count(), 4);
	assert.equal(await page.locator('.custom-row').count(), 0);
	const root = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	await root.focus();
	await root.press('ArrowLeft');
	assert.equal(await page.getByRole('treeitem').count(), 2);
	await root.press('ArrowRight');
	assert.equal(await page.getByRole('treeitem').count(), 4);
	await root.press('ArrowDown');
	assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Shoes');
});

// A native branch drag requests a move while keeping the input unchanged until the owner applies it.
test('native drag moves a whole branch through the controlled request API', async t => {
	const page = await mount(t, { component: true });
	assert.equal(await page.locator('.custom-row').count(), 4);
	assert.equal(await page.locator('.fui-mptree-footer').count(), 0);
	await page.getByRole('button', { name: 'Move Shoes', exact: true }).dragTo(page.getByRole('treeitem', { name: 'Clothing', exact: true }));
	assert.deepEqual(await page.evaluate(() => window.moves), [{ source: 'b', target: 'd', position: 'after' }]);
	assert.deepEqual(await page.evaluate(() => window.getItems().map(item => item.id)), ['a', 'b', 'c', 'd']);
	assert.equal(await page.evaluate(() => window.tree().drag), null);
});

// External products deliver their original payload without becoming category nodes.
test('accepts native product drops only in allowed categories', async t => {
	const page = await mount(t, { productsOnlyInside: true });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	await page.locator('#product').dragTo(shoes);
	assert.deepEqual(await page.evaluate(() => window.drops), [{ payload: { type: 'product', id: 42 }, target: 'b', position: 'inside' }]);
	assert.equal(await page.getByRole('treeitem').count(), 4);
	const { width, height } = await shoes.boundingBox();
	await page.locator('#product').dragTo(shoes, { targetPosition: { x: width / 2, y: height - 2 } });
	assert.equal(await page.evaluate(() => window.drops.length), 1);
});

// Preview approval does not bypass policy changes or cycle prevention at commit time.
test('revalidates drops and rejects descendants', async t => {
	const page = await mount(t);
	assert.deepEqual(await page.evaluate(() => {
		const api = window.tree();
		api.startDrag('a');
		const cycle = api.commitDrop('c');
		api.startDrag('b');
		const preview = !!api.previewDrop('d');
		window.setAllowed(false);
		return [cycle, preview, api.commitDrop('d'), window.moves.length, api.drag];
	}), [false, true, false, 0, null]);
});

// Escape, outside drops and server refreshes remove stale previews and prevent later commits.
test('cleans up canceled and stale drag sessions', async t => {
	const page = await mount(t);
	await page.evaluate(() => { window.tree().startDrag('b'); window.tree().previewDrop('d'); });
	await page.keyboard.press('Escape');
	assert.equal(await page.evaluate(() => window.tree().drag), null);
	await page.locator('#product').dragTo(page.locator('#outside'));
	assert.equal(await page.evaluate(() => window.tree().drag), null);
	await page.evaluate(async () => {
		window.tree().startDrag('b');
		await window.setItems([{ id: 'd', depth: 1, label: 'Clothing' }]);
	});
	assert.equal(await page.evaluate(() => window.tree().commitDrop('d')), false);
	assert.equal(await page.evaluate(() => window.moves.length + window.drops.length), 0);
});

// Disabled trees and per-row drag policies are enforced by the public API as well as the UI.
test('enforces disabled and canDrag policies', async t => {
	const page = await mount(t, { lockedId: 'b' });
	assert.equal(await page.getByRole('button', { name: 'Move Shoes', exact: true }).isDisabled(), true);
	assert.equal(await page.evaluate(() => window.tree().startDrag('b')), false);
	await page.evaluate(() => window.tree().beginExternalDrag({ id: 42 }));
	await page.evaluate(() => window.setDisabled(true));
	assert.deepEqual(await page.evaluate(() => [window.tree().drag, window.tree().beginExternalDrag({}), window.tree().startDrag('a')]), [null, false, false]);
});

// Keyboard moves use the same policy and immutable branch proposal as native dragging.
test('keyboard users can promote a branch through its handle', async t => {
	const page = await mount(t, { apply: true });
	await page.getByRole('button', { name: 'Move Shoes', exact: true }).press('Alt+ArrowLeft');
	assert.deepEqual(await page.evaluate(() => window.getItems().map(item => [item.id, item.depth])), [['a', 1], ['b', 1], ['c', 2], ['d', 1]]);
});

// An empty tree shows a message while an application can still request a root drop explicitly.
test('shows an empty state and preserves explicit root drops and unmount cleanup', async t => {
	const page = await mount(t, { items: [] });
	const mark = page.locator('svg.fui-mptree-empty-img');
	assert.equal(await mark.isVisible(), true);
	assert.equal(await mark.getAttribute('aria-hidden'), 'true');
	await page.locator('#product').dragTo(page.getByText('No items'));
	assert.deepEqual(await page.evaluate(() => window.drops), []);
	assert.equal(await page.evaluate(() => {
		window.tree().beginExternalDrag({ id: 42 });
		return window.tree().commitDrop(null);
	}), true);
	assert.equal(await page.evaluate(() => window.drops[0].position), 'inside');
	await page.evaluate(() => { window.savedApi = window.tree(); window.savedApi.beginExternalDrag({}); window.unmountTree(); });
	assert.equal(await page.evaluate(() => window.savedApi.drag), null);
});

// The decorative SVG keeps the three-node tree above the empty message.
test('draws the empty tree schematic as an SVG above the label', async t => {
	const page = await mount(t, { items: [] });
	const mark = page.locator('svg.fui-mptree-empty-img');
	const iconBox = await mark.boundingBox();
	const textBox = await page.getByText('No items').boundingBox();
	assert.deepEqual([iconBox.width, iconBox.height], [58, 61]);
	assert.ok(iconBox.y + iconBox.height < textBox.y);
	assert.deepEqual(await mark.locator('rect').evaluateAll(nodes => nodes.map(node => {
		const { x, y, width, height } = node.getBBox();
		return [x, y, width, height];
	})), [[0, 0, 34, 15], [24, 23, 34, 15], [24, 46, 34, 15]]);
	assert.equal(await mark.locator('path').evaluate(element => getComputedStyle(element).strokeWidth), '2px');
});

// A localized empty state replaces the tree only until items arrive.
test('uses the configured empty message only when there are no items', async t => {
	const page = await mount(t, { items: [], texts: { noItems: 'No categories yet' } });
	const empty = page.getByText('No categories yet', { exact: true });
	assert.equal(await empty.isVisible(), true);
	assert.equal(await page.getByRole('tree').count(), 0);
	await page.evaluate(() => window.setItems([{ id: 'a', depth: 1, label: 'Catalog' }]));
	assert.equal(await page.getByRole('treeitem', { name: 'Catalog' }).isVisible(), true);
	assert.equal(await empty.count(), 0);
});

// An empty tree uses the saving message and live announcement until busy clears.
test('replaces the empty state with the configured saving message while busy', async t => {
	const page = await mount(t, { items: [], texts: { saving: 'Saving categories…' } });
	await page.evaluate(() => window.setTreeProps({ busy: true }));
	const saving = page.locator('.fui-mptree-busy');
	assert.equal(await saving.isVisible(), true);
	assert.equal((await saving.innerText()).trim(), 'Saving categories…');
	assert.equal(await page.getByRole('status').textContent(), 'Saving categories…');
	assert.equal(await page.getByText('No items', { exact: true }).count(), 0);
	await page.evaluate(() => window.setTreeProps({ busy: false }));
	assert.equal(await page.getByText('No items', { exact: true }).isVisible(), true);
});

// Dropping a product previews its target without inserting a category into the tree.
test('highlights a category for an external drop without rearranging rows', async t => {
	const page = await mount(t);
	await page.evaluate(() => { window.tree().beginExternalDrag({ id: 42 }); window.tree().previewDrop('a'); });
	assert.equal(await page.locator('.is-drop-inside').getAttribute('aria-label'), 'Catalog');
	assert.equal(await page.getByRole('treeitem').count(), 4);
	assert.equal(await page.locator('.is-move-preview').count(), 0);
	await page.evaluate(() => window.tree().endDrag());
	assert.equal(await page.locator('.is-drop-inside').count(), 0);
});

const branchingItems = [
	{ id: 'a', label: 'Catalog', depth: 1, path: '0001' },
	{ id: 'b', label: 'Shoes', depth: 2, path: '00010001' },
	{ id: 'c', label: 'Boots', depth: 3, path: '000100010001' },
	{ id: 'd', label: 'Clothing', depth: 2, path: '00010002' },
	{ id: 'e', label: 'Coats', depth: 3, path: '000100020001' },
	{ id: 'f', label: 'Archive', depth: 1, path: '0002' },
];

// Connectors continue only for ancestors with a following sibling and terminate at the configured top offset of the last child.
test('draws connected branch lines and preserves them across collapsing and moving', async t => {
	const page = await mount(t, { items: branchingItems, apply: true });
	const row = name => page.getByRole('treeitem', { name, exact: true });
	assert.equal(await row('Catalog').locator('.fui-mpt-row-line').count(), 0);
	assert.equal(await row('Archive').locator('.fui-mpt-row-line').count(), 0);
	assert.equal(await row('Shoes').locator('.line-pass_and_here').count(), 1);
	assert.equal(await row('Boots').locator('.line-pass').count(), 1);
	assert.equal(await row('Coats').locator('.line-pass').count(), 0);
	const lineGeometry = await row('Clothing').locator('.line-end').evaluate(element => ({
		offset: parseFloat(getComputedStyle(element, '::before').left),
		stem: parseFloat(getComputedStyle(element, '::before').height),
		horizontal: getComputedStyle(element.firstElementChild, '::before').height,
	}));
	assert.equal(lineGeometry.stem, lineGeometry.offset);
	assert.equal(lineGeometry.horizontal, '1px');
	const shoes = await row('Shoes').boundingBox();
	const boots = await row('Boots').boundingBox();
	assert.equal(shoes.y + shoes.height, boots.y);
	await page.evaluate(() => window.tree().toggle('b'));
	assert.equal(await row('Boots').count(), 0);
	assert.equal(await row('Shoes').locator('.line-pass_and_here').count(), 1);
	await page.evaluate(() => { window.tree().toggle('b'); window.tree().startDrag('b'); window.tree().commitDrop('f'); });
	assert.equal(await row('Shoes').locator('.line-end').count(), 1);
	assert.equal(await row('Boots').locator('.line-pass').count(), 0);
});

// The row bodies leave a gap while their connecting columns still touch.
test('leaves four pixels between row bodies without breaking connectors', async t => {
	const page = await mount(t, { items: branchingItems });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const boots = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const shoesBody = await shoes.locator('.fui-mptree-row-body').boundingBox();
	const bootsBody = await boots.locator('.fui-mptree-row-body').boundingBox();
	const parentLine = await shoes.locator('.line-pass_and_here').boundingBox();
	const childLine = await boots.locator('.line-pass').boundingBox();
	assert.equal(bootsBody.y - (shoesBody.y + shoesBody.height), 4);
	assert.equal(shoesBody.height, parentLine.height - 4);
	assert.equal(bootsBody.height, childLine.height - 4);
	assert.equal(parentLine.y + parentLine.height, childLine.y);
});

// CSS density overrides reduce row height and connector width without replacing the row renderer.
test('supports compact row height and connector spacing', async t => {
	const page = await mount(t, { items: branchingItems, style: '--fui-spacing-tree-padding-block: 2px; --fui-leading-tree-label: 20px; --fui-spacing-tree-indent: 1.25rem; font-size: 13px' });
	assert.equal((await page.getByRole('treeitem', { name: 'Shoes', exact: true }).boundingBox()).height, 24);
	assert.equal((await page.locator('.fui-mpt-row-line').first().boundingBox()).width, 20);
});

// Item content determines the default row height, and CSS can set a minimum.
test('sizes rows to their content unless a minimum is set', async t => {
	const page = await mount(t, { collapsible: false, dragHandle: false });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	assert.equal((await shoes.boundingBox()).height, 30);
	assert.equal((await shoes.locator('.fui-mpt-row-line').boundingBox()).width, 30);
	await shoes.evaluate(element => { element.style.minHeight = '36px'; });
	assert.equal((await shoes.boundingBox()).height, 36);
});

// Story-only diagnostics show the current hierarchy after an applied move while clearly preserving source paths.
test('diagnostic rows update parents, depth and index after moving a branch', async t => {
	const page = await mount(t, { items: branchingItems, diagnostics: true, apply: true });
	const boots = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const field = name => boots.locator('dl > div').filter({ has: page.locator('dt', { hasText: new RegExp(`^${name}$`) }) }).locator('dd');
	const groups = await boots.locator('dt').evaluateAll(labels => Object.values(Object.groupBy(labels, label => label.getBoundingClientRect().top))
		.map(group => group.map(label => label.textContent)));
	assert.deepEqual(groups, [['index'], ['path', 'depth'], ['parents', 'children', 'descendants'], ['previous', 'next'], ['state']]);
	assert.equal(await field('index').textContent(), '02');
	assert.equal(await field('depth').textContent(), '03');
	assert.equal(await field('parents').textContent(), '#a, #b');
	assert.equal(await field('path').textContent(), '000100010001');
	const line = boots.locator('.fui-mpt-row-line').first();
	assert.equal((await line.boundingBox()).height, (await boots.boundingBox()).height);
	await page.evaluate(() => { window.tree().startDrag('b'); window.tree().commitDrop(null); });
	assert.equal(await field('parents').textContent(), '#b');
	assert.equal(await field('depth').textContent(), '02');
	assert.equal(await field('index').textContent(), '05');
	assert.equal(await field('path').textContent(), '000100010001');
});

// Diagnostic references distinguish node IDs (including zero) from counts and missing links.
test('formats diagnostic child and sibling references with a hash prefix', async t => {
	const page = await mount(t, { diagnostics: true, items: [
		{ id: 1, depth: 1, label: 'Root', path: '0001' },
		{ id: 0, depth: 2, label: 'First' },
		{ id: 6, depth: 2, label: 'Second' },
		{ id: 9, depth: 1, label: 'Next' },
	] });
	const values = name => page.getByRole('treeitem', { name, exact: true }).locator('dd').allTextContents();
	assert.deepEqual(await values('Root'), ['00', '0001', '01', '-', '#0, #6', '2', '-', '#9', 'expanded']);
	assert.deepEqual(await values('Second'), ['02', '-', '02', '#1', '-', '0', '#0', '-', 'leaf']);
});

// Turning off collapsing expands existing hidden branches, blocks API/keyboard collapse and clears saved state.
test('disables the entire collapsing mechanism dynamically', async t => {
	const page = await mount(t);
	await page.evaluate(() => window.tree().toggle('a'));
	assert.equal(await page.getByRole('treeitem').count(), 2);
	await page.evaluate(() => window.setTreeProps({ collapsible: false }));
	assert.equal(await page.getByRole('treeitem').count(), 4);
	assert.equal(await page.locator('.fui-mptree-toggle').count(), 0);
	assert.equal(await page.locator('[role="treeitem"][aria-expanded]').count(), 0);
	await page.evaluate(() => window.tree().toggle('a'));
	const catalog = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	await catalog.focus();
	await catalog.press('ArrowLeft');
	assert.equal(await page.getByRole('treeitem').count(), 4);
	await catalog.press('ArrowRight');
	assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Shoes');
	await page.getByRole('treeitem', { name: 'Shoes', exact: true }).press('ArrowLeft');
	assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Catalog');
	await page.evaluate(() => window.setTreeProps({ collapsible: true }));
	assert.equal(await page.getByRole('treeitem').count(), 4);
	assert.equal(await catalog.getAttribute('aria-expanded'), 'true');
});

// Hiding built-in arrows preserves existing collapse state and keyboard controls without leaving spacer elements.
test('hides only the built-in toggles without disabling collapse', async t => {
	const page = await mount(t);
	await page.evaluate(() => { window.tree().toggle('a'); return window.setTreeProps({ showToggle: false }); });
	assert.equal(await page.getByRole('treeitem').count(), 2);
	assert.equal(await page.locator('.fui-mptree-toggle').count(), 0);
	const catalog = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	assert.equal(await catalog.getAttribute('aria-expanded'), 'false');
	await catalog.focus();
	await catalog.press('ArrowRight');
	assert.equal(await page.getByRole('treeitem').count(), 4);
	await catalog.press('ArrowLeft');
	assert.equal(await page.getByRole('treeitem').count(), 2);
});

// Both customization mechanisms receive a working toggle and accurate enabled/expanded state.
for (const customToggle of ['slot', 'component']) {
	test(`custom ${customToggle} buttons control collapse and respect disabled policies`, async t => {
		const page = await mount(t, { customToggle, showToggle: false });
		assert.equal(await page.locator('.fui-mptree-toggle').count(), 0);
		await page.getByRole('button', { name: 'Hide Catalog', exact: true }).click();
		assert.equal(await page.getByRole('treeitem').count(), 2);
		assert.equal(await page.getByRole('button', { name: 'Show Catalog', exact: true }).getAttribute('aria-expanded'), 'false');
		await page.getByRole('button', { name: 'Show Catalog', exact: true }).click();
		assert.equal(await page.getByRole('treeitem').count(), 4);
		await page.evaluate(() => window.setDisabled(true));
		assert.equal(await page.getByRole('button', { name: 'Hide Catalog', exact: true }).isDisabled(), true);
		await page.evaluate(() => { window.tree().toggle('a'); return window.setDisabled(false); });
		assert.equal(await page.getByRole('treeitem').count(), 4);
		await page.evaluate(() => window.setTreeProps({ collapsible: false }));
		assert.equal(await page.getByRole('button', { name: 'Hide Catalog', exact: true }).isDisabled(), true);
	});
}


// Tall custom rows retain a fixed junction near the top; changing the offset moves both sides of the elbow.
test('anchors branch junctions near the top independently of custom row height', async t => {
	const page = await mount(t, { items: branchingItems, diagnostics: true });
	const boots = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const geometry = () => boots.locator('.line-end').evaluate(element => ({
		height: parseFloat(getComputedStyle(element).height),
		stem: parseFloat(getComputedStyle(element, '::before').height),
		junction: parseFloat(getComputedStyle(element.firstElementChild, '::before').top),
		inlineOffset: parseFloat(getComputedStyle(element, '::before').left),
	}));
	const initial = await geometry();
	assert.ok(initial.height > initial.junction * 2);
	assert.equal(initial.junction, initial.inlineOffset);
	assert.equal(initial.stem, initial.junction);
	await page.locator('.fui-mptree').evaluate(element => element.style.setProperty('--fui-tree-line-offset', '20px'));
	const adjusted = await geometry();
	assert.equal(adjusted.junction, 20);
	assert.equal(adjusted.stem, 20);
	assert.equal(adjusted.inlineOffset, initial.inlineOffset);
	const continuation = boots.locator('.line-pass');
	assert.equal(await continuation.evaluate(element => parseFloat(getComputedStyle(element, '::before').height) + parseFloat(getComputedStyle(element, '::after').height)), adjusted.height);
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const toggle = await shoes.locator('.fui-mptree-toggle').boundingBox();
	assert.equal(toggle.y + toggle.height / 2 - (await shoes.boundingBox()).y, 20);
});

// Preview positions and depths change immediately, while canceling restores the owner's tree.
test('previews an entire branch in its new position without mutating items', async t => {
	const page = await mount(t, { items: branchingItems, diagnostics: true });
	const layout = () => page.getByRole('treeitem').evaluateAll(rows =>
		rows.map(row => [row.getAttribute('aria-label'), Number(row.getAttribute('aria-level'))]));
	const original = await layout();
	await page.evaluate(() => { window.tree().startDrag('b'); window.tree().previewDrop('f'); });
	assert.deepEqual(await layout(), [['Catalog', 1], ['Clothing', 2], ['Coats', 3], ['Archive', 1], ['Shoes', 2], ['Boots', 3]]);
	assert.equal(await page.locator('.is-move-preview').count(), 2);
	assert.deepEqual(await page.evaluate(() => window.getItems()), branchingItems);
	assert.deepEqual(await page.evaluate(() => window.moves), []);
	await page.evaluate(() => window.tree().previewDrop('a', 'before'));
	assert.deepEqual((await layout()).slice(0, 3), [['Shoes', 1], ['Boots', 2], ['Catalog', 1]]);
	const boots = page.getByRole('treeitem', { name: 'Boots', exact: true });
	assert.equal(await boots.locator('.line-end').count(), 1);
	await page.keyboard.press('Escape');
	assert.deepEqual(await layout(), original);
	assert.equal(await page.locator('.is-move-preview').count(), 0);
});

// Previewing an insertion into a collapsed branch temporarily reveals the placement.
test('shows a move into a collapsed branch and restores collapse on cancel', async t => {
	const page = await mount(t, { items: branchingItems });
	const clothing = page.getByRole('treeitem', { name: 'Clothing', exact: true });
	const coats = page.getByRole('treeitem', { name: 'Coats', exact: true });
	await page.evaluate(() => window.tree().toggle('d'));
	assert.equal(await coats.count(), 0);
	await page.evaluate(() => { window.tree().startDrag('b'); window.tree().previewDrop('d'); });
	assert.equal(await clothing.getAttribute('aria-expanded'), 'true');
	assert.equal(await coats.count(), 1);
	assert.equal(await page.getByRole('treeitem', { name: 'Shoes', exact: true }).getAttribute('aria-level'), '3');
	await page.evaluate(() => window.tree().endDrag());
	assert.equal(await clothing.getAttribute('aria-expanded'), 'false');
	assert.equal(await coats.count(), 0);
});

// A relative drop can target a child hidden behind more than one collapsed ancestor.
test('reveals the full destination path during a preview only', async t => {
	const page = await mount(t, { items: branchingItems });
	await page.evaluate(() => {
		const tree = window.tree();
		tree.collapseAll();
		tree.startDrag('f');
		tree.previewDrop('c', 'before');
	});
	const labels = () => page.getByRole('treeitem').allTextContents();
	assert.deepEqual(await labels(), ['Catalog', 'Shoes', 'Archive', 'Boots', 'Clothing']);
	await page.evaluate(() => window.tree().endDrag());
	assert.deepEqual(await labels(), ['Catalog', 'Archive']);
});

// Vue may reinsert a keyed row when its owner applies a keyboard move.
test('keeps keyboard focus on the moved row for successive moves', async t => {
	const page = await mount(t, { dragHandle: false, apply: true, items: [
		{ id: 1, depth: 1, label: 'First' },
		{ id: 2, depth: 1, label: 'Second' },
		{ id: 3, depth: 1, label: 'Third' },
	] });
	const last = page.getByRole('treeitem', { name: 'Third' });
	await last.focus();
	await page.keyboard.press('Alt+ArrowUp');
	assert.equal(await last.evaluate(row => row === document.activeElement), true);
	await page.keyboard.press('Alt+ArrowUp');
	assert.deepEqual(await page.evaluate(() => window.getItems().map(item => item.id)), [3, 1, 2]);
});

// Each connector represents one depth, starting at root even on deeply nested rows.
test('offers distinct depth columns over the connector lines', async t => {
	const page = await mount(t, { items: branchingItems });
	const boots = page.getByRole('treeitem', { name: 'Boots' });
	assert.deepEqual(await boots.locator('.fui-mpt-row-line').evaluateAll(lines => lines.map(line => line.dataset.dropDepth)), ['1', '2']);
});

// A collapsed tail must not hide the endpoint of the native drag guide.
test('ends the insertion guide on the last visible descendant', async t => {
	const items = [branchingItems.at(-1), ...branchingItems.slice(0, -1)];
	const page = await mount(t, { items });
	await page.evaluate(() => window.tree().toggle('d'));
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await page.getByRole('button', { name: 'Move Archive' }).dispatchEvent('dragstart', { dataTransfer });
	await page.getByRole('treeitem', { name: 'Catalog' }).dispatchEvent('dragenter', { dataTransfer, clientX: 50, clientY: 40 });
	const tip = page.locator('.line-to-here-present .fui-mpt-row-arrow');
	assert.equal(await tip.count(), 1);
	assert.equal(await tip.evaluate(node => node.closest('[role="treeitem"]').getAttribute('aria-label')), 'Clothing');
});

// The pointer can still choose another depth, but a rejected move has no insertion arrow.
test('hides the insertion guide when canDrop rejects the placement', async t => {
	const items = [branchingItems.at(-1), ...branchingItems.slice(0, -1)];
	const page = await mount(t, { items });
	await page.evaluate(() => window.setAllowed(false));
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await page.getByRole('button', { name: 'Move Archive' }).dispatchEvent('dragstart', { dataTransfer });
	await page.getByRole('treeitem', { name: 'Catalog' }).dispatchEvent('dragenter', { dataTransfer, clientX: 50, clientY: 40 });
	assert.equal(await page.locator('.line-pass-present, .line-to-here-present').count(), 0);
	assert.equal(await page.evaluate(() => window.tree().drag.destination), null);
});

// Full-row mode supports native dragging and keyboard moves while leaving nested buttons clickable.
test('drags the row itself without a handle and lets nested controls handle their own interaction', async t => {
	const page = await mount(t, { dragHandle: false, customToggle: 'slot' });
	assert.equal(await page.locator('.fui-mptree-handle').count(), 0);
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const clothing = page.getByRole('treeitem', { name: 'Clothing', exact: true });
	await shoes.getByText('Shoes', { exact: true }).dragTo(clothing);
	assert.deepEqual(await page.evaluate(() => window.moves), [{ source: 'b', target: 'd', position: 'after' }]);
	assert.equal(await page.locator('.fui-mptree-drag-image').count(), 0);
	const customButton = shoes.getByRole('button', { name: 'Hide Shoes', exact: true });
	await customButton.dragTo(clothing);
	assert.equal(await page.evaluate(() => window.moves.length), 1);
	await customButton.click();
	assert.equal(await shoes.getAttribute('aria-expanded'), 'false');
	await shoes.press('Alt+ArrowLeft');
	assert.deepEqual(await page.evaluate(() => window.moves.at(-1)), { source: 'b', target: 'a', position: 'after' });
});

// A preview can move the hovered row away from the pointer before the browser emits drop.
test('commits the displayed native preview when a stationary pointer is over a different row', async t => {
	const page = await mount(t, { apply: true });
	const source = page.getByRole('button', { name: 'Move Shoes', exact: true });
	const clothing = page.getByRole('treeitem', { name: 'Clothing', exact: true });
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	const { x, y, height } = await clothing.boundingBox();
	const pointer = { dataTransfer, clientX: x + 10, clientY: y + height / 2 };
	await source.dispatchEvent('dragstart', { dataTransfer });
	await clothing.dispatchEvent('dragover', pointer);
	const boots = page.getByRole('treeitem', { name: 'Boots', exact: true });
	assert.equal(await boots.getAttribute('aria-level'), '2');
	assert.equal(await page.locator('.is-move-preview').count(), 2);

	// After the projection the original pointer coordinates are now over Boots.
	const rowUnderPointer = await page.evaluate(({ x, y }) =>
		document.elementFromPoint(x, y)?.closest('[role="treeitem"]')?.getAttribute('aria-label'),
		{ x: pointer.clientX, y: pointer.clientY });
	assert.equal(rowUnderPointer, 'Boots');
	await boots.dispatchEvent('dragover', pointer);
	await boots.dispatchEvent('drop', pointer);
	assert.deepEqual(await page.evaluate(() => window.moves), [{ source: 'b', target: 'd', position: 'after' }]);
	assert.deepEqual(await page.evaluate(() => window.getItems().map(item => item.id)), ['a', 'd', 'b', 'c']);
});

// The supplied button owns presentation while the tree supplies mouse and keyboard behavior.
test('supports a custom drag handle with the supplied bindings', async t => {
	const page = await mount(t, { customHandle: true });
	assert.equal(await page.locator('.fui-mptree-handle').count(), 0);
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	assert.equal(await shoes.locator('.fui-mptree-row-body').getByRole('button', { name: 'Move Shoes' }).count(), 0);
	const handle = page.getByRole('button', { name: 'Move Shoes', exact: true });
	await handle.dragTo(page.getByRole('treeitem', { name: 'Clothing', exact: true }));
	await handle.press('Alt+ArrowLeft');
	assert.deepEqual(await page.evaluate(() => window.moves), [
		{ source: 'b', target: 'd', position: 'after' },
		{ source: 'b', target: 'a', position: 'after' },
	]);
});

// Move the dotted branch across depth columns without changing its flat preview index.
test('promotes the phantom to root and draws the guide to the end of the previous subtree', async t => {
	const initial = [branchingItems.at(-1), ...branchingItems.slice(0, -1)];
	const page = await mount(t, { items: initial, apply: true, dragHandle: false });
	const archive = page.getByRole('treeitem', { name: 'Archive', exact: true });
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await archive.locator('.fui-mptree-row-body').dispatchEvent('dragstart', { dataTransfer });
	await page.getByRole('treeitem', { name: 'Catalog', exact: true }).dispatchEvent('dragenter', { dataTransfer, clientX: 70, clientY: 60 });
	assert.equal(await archive.getAttribute('aria-level'), '1');
	const inner = archive.locator('.drag-target_depth[data-drop-depth="2"]');
	await inner.dispatchEvent('dragenter', { dataTransfer, clientX: 44, clientY: 60 });
	assert.equal(await archive.getAttribute('aria-level'), '2');
	const lane = archive.locator('.drag-target_depth[data-drop-depth="1"]');
	await lane.dispatchEvent('dragenter', { dataTransfer, clientX: 12, clientY: 60 });
	assert.equal(await archive.getAttribute('aria-level'), '1');
	assert.deepEqual(await page.getByRole('treeitem').evaluateAll(rows => rows.map(row => row.getAttribute('aria-label'))),
		['Catalog', 'Archive', 'Shoes', 'Boots', 'Clothing', 'Coats']);
	assert.ok(await page.locator('.line-pass-present').count() >= 3);
	const arrow = page.getByRole('treeitem', { name: 'Coats' }).locator('.line-to-here-present .fui-mpt-row-arrow');
	assert.equal(await arrow.count(), 1);
	assert.notEqual(await arrow.evaluate(el => getComputedStyle(el).borderLeftColor), 'rgba(0, 0, 0, 0)');
	// Releasing commits the indicated insertion point beyond all four descendants.
	await lane.dispatchEvent('drop', { dataTransfer });
	assert.deepEqual(await page.evaluate(() => window.moves), [{ source: 'f', target: 'a', position: 'after' }]);
	assert.deepEqual(await page.evaluate(() => window.getItems()), branchingItems);
});

// The optional caret replaces the leading content padding only on branches with children.
test('renders plain rows and enables the sprite caret only on opt-in', async t => {
	const page = await mount(t, { useComponentDefaults: true, items: branchingItems, dragHandle: false });
	const catalog = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	assert.equal(await catalog.innerText(), 'Catalog');
	assert.equal(await catalog.getAttribute('aria-expanded'), null);
	assert.equal(await page.locator('.fui-mptree-toggle').count(), 0);
	await page.evaluate(() => window.setTreeProps({ collapsible: true }));
	const toggle = catalog.getByRole('button', { name: 'Collapse branch' });
	assert.equal(await toggle.locator('.fui-icon-caret_down_solid').count(), 1);
	const leadingPadding = row => row.locator('.fui-mptree-content').evaluate(element => getComputedStyle(element).paddingInlineStart);
	assert.equal(await leadingPadding(catalog), '0px');
	const leaf = page.getByRole('treeitem', { name: 'Boots', exact: true });
	assert.equal(await leadingPadding(leaf), '6px');
	assert.equal(await leaf.locator('.fui-mptree-toggle').count(), 0);
	const connector = await leaf.locator('.fui-mpt-row-line').last().boundingBox();
	const content = await leaf.locator('.fui-mptree-content').boundingBox();
	assert.equal(content.x, connector.x + connector.width);
	await toggle.click();
	assert.equal(await catalog.locator('.fui-mptree-caret-collapsed').count(), 1);
});

// The label sits close to the caret, which stays aligned with both connecting lines when rotated.
test('keeps the branch caret aligned with the connectors and close to the label', async t => {
	const page = await mount(t, { items: branchingItems, dragHandle: false });
	const row = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const toggle = row.locator('.fui-mptree-toggle');
	const icon = toggle.locator('svg');
	const labelText = row.getByText('Shoes', { exact: true });
	const caret = await icon.boundingBox();
	const label = await labelText.boundingBox();
	const childConnector = await page.getByRole('treeitem', { name: 'Boots', exact: true }).locator('.fui-mpt-row-line').last().boundingBox();
	const parentJunction = await row.locator('.fui-mpt-row-line_extra').evaluate(element =>
		element.parentElement.getBoundingClientRect().top + parseFloat(getComputedStyle(element, '::before').top));
	assert.equal(caret.x + caret.width / 2, childConnector.x + childConnector.width / 2);
	assert.equal(caret.y + caret.height / 2, parentJunction);
	assert.equal(label.x - (caret.x + caret.width), 2);
	await toggle.click();
	assert.equal(await toggle.getAttribute('aria-label'), 'Expand branch');
	assert.deepEqual(await icon.boundingBox(), caret);
	assert.equal((await labelText.boundingBox()).x, label.x);
});

// The built-in handle renders the grip symbol inside its labeled button.
test('renders the grip sprite in the built-in handle', async t => {
	const page = await mount(t);
	const handle = page.getByRole('button', { name: 'Move Catalog', exact: true });
	const icon = handle.locator('svg.fui-icon-grip_vertical');
	assert.equal(await icon.getAttribute('aria-hidden'), 'true');
	const use = icon.locator('use');
	await page.waitForFunction(element => element.getBBox().width > 0, await use.elementHandle());
});

// The built-in grip leaves less space after a caret and the same space before either label.
test('places the built-in handle before the label and after the caret', async t => {
	const page = await mount(t, { items: branchingItems });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const shoesBody = shoes.locator('.fui-mptree-row-body');
	const shoesHandle = await shoesBody.getByRole('button', { name: 'Move Shoes' }).boundingBox();
	const shoesGrip = await shoesBody.locator('.fui-mptree-grip').boundingBox();
	const shoesLabel = await shoes.getByText('Shoes', { exact: true }).boundingBox();
	const shoesCaret = await shoesBody.getByRole('button', { name: 'Collapse branch' }).boundingBox();
	assert.equal(shoesHandle.x, shoesCaret.x + shoesCaret.width);
	assert.equal(shoesGrip.x - shoesHandle.x, 4);
	assert.equal(shoesLabel.x, shoesHandle.x + shoesHandle.width);

	const boots = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const bootsBody = boots.locator('.fui-mptree-row-body');
	const bootsHandle = await bootsBody.getByRole('button', { name: 'Move Boots' }).boundingBox();
	const bootsGrip = await bootsBody.locator('.fui-mptree-grip').boundingBox();
	const bootsLabel = await boots.getByText('Boots', { exact: true }).boundingBox();
	assert.equal(bootsHandle.x, (await bootsBody.boundingBox()).x);
	assert.equal(bootsGrip.x - bootsHandle.x, 8);
	assert.equal(bootsLabel.x, bootsHandle.x + bootsHandle.width);
	assert.equal(shoesLabel.x - (shoesGrip.x + shoesGrip.width), bootsLabel.x - (bootsGrip.x + bootsGrip.width));
});

// The control labels can be translated and the move text can place the item label anywhere.
test('uses configured accessible labels for the branch controls', async t => {
	const page = await mount(t, { texts: { collapseBranch: 'Fold branch', expandBranch: 'Open branch', moveBranch: '{label} verschieben' } });
	const row = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	assert.equal(await row.getByRole('button', { name: 'Catalog verschieben', exact: true }).count(), 1);
	await row.getByRole('button', { name: 'Fold branch', exact: true }).click();
	assert.equal(await row.getByRole('button', { name: 'Open branch', exact: true }).count(), 1);
});

for (const [scheme, idleColor, hoverColor] of [
	['light', 'rgb(209, 213, 219)', 'rgb(0, 0, 0)'],
	['dark', 'rgb(75, 85, 99)', 'rgb(255, 255, 255)'],
]) {
	const style = `color-scheme: ${scheme}; --fui-color-gray-300: #d1d5db; --fui-color-gray-600: #4b5563`;

	// The caret changes color only while the pointer is over its button.
	test(`emphasizes the branch toggle on hover in the ${scheme} scheme`, async t => {
		const page = await mount(t, { style });
		const catalog = page.getByRole('treeitem', { name: 'Catalog', exact: true });
		const toggle = catalog.getByRole('button', { name: 'Collapse branch' });
		const color = () => toggle.locator('svg').evaluate(element => getComputedStyle(element).color);
		assert.equal(await color(), idleColor);
		await toggle.hover();
		assert.equal(await color(), hoverColor);
		await catalog.getByText('Catalog', { exact: true }).hover();
		assert.equal(await color(), idleColor);
	});

	// The handle stays visible outside the hovered row and gains contrast when hovered directly.
	test(`keeps the drag handle visible at rest in the ${scheme} scheme`, async t => {
		const page = await mount(t, { style });
		const catalog = page.getByRole('treeitem', { name: 'Catalog', exact: true });
		const handle = catalog.getByRole('button', { name: 'Move Catalog', exact: true });
		const appearance = () => handle.evaluate(element => {
			const { color, opacity } = getComputedStyle(element);
			const iconColor = getComputedStyle(element.querySelector('.fui-icon-grip_vertical')).color;
			return [color, opacity, iconColor];
		});
		await page.locator('#outside').hover();
		assert.deepEqual(await appearance(), [idleColor, '1', idleColor]);
		await handle.hover();
		assert.deepEqual(await appearance(), [hoverColor, '1', hoverColor]);
		await catalog.getByText('Catalog', { exact: true }).hover();
		assert.deepEqual(await appearance(), [idleColor, '1', idleColor]);
	});
}

// Short and long labels use the full container width and long labels are clipped within it.
test('fills the container regardless of label length', async t => {
	const page = await mount(t, { collapsible: false, dragHandle: false });
	const tree = page.locator('.fui-mptree');
	const size = () => tree.evaluate(element => ({
		tree: element.offsetWidth,
		parent: element.parentElement.clientWidth,
	}));
	const initial = await size();
	assert.equal(initial.tree, initial.parent);
	await page.evaluate(() => window.setItems([{ id: 'long', depth: 1, label: 'A very long category label '.repeat(100) }]));
	const constrained = await size();
	assert.equal(constrained.tree, constrained.parent);
	assert.ok(await tree.locator('.fui-mptree-content').evaluate(element => element.scrollWidth > element.clientWidth));
});

// A native drag keeps using the container width when its layout changes.
test('follows container width changes during a drag', async t => {
	const page = await mount(t);
	const tree = page.locator('.fui-mptree');
	await tree.evaluate(element => { element.parentElement.style.width = '320px'; });
	assert.equal((await tree.boundingBox()).width, 320);
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await page.getByRole('button', { name: 'Move Shoes', exact: true }).dispatchEvent('dragstart', { dataTransfer });
	assert.equal(await page.evaluate(() => window.tree().drag?.kind), 'internal');
	await tree.evaluate(element => { element.parentElement.style.width = '500px'; });
	assert.equal((await tree.boundingBox()).width, 500);
});

// Clipped labels keep their normal ellipsis after the dotted drag placeholder disappears.
test('suppresses ellipsis on dragged placeholders only', async t => {
	const label = 'Long category name '.repeat(20).trim();
	const page = await mount(t, {
		items: [{ id: 'long', depth: 1, label }],
		style: 'width: 180px',
		dragHandle: false,
	});
	const row = page.getByRole('treeitem', { name: label });
	const content = row.locator('.fui-mptree-content');
	const overflow = () => content.evaluate(element => getComputedStyle(element).textOverflow);
	assert.equal(await overflow(), 'ellipsis');
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await row.locator('.fui-mptree-row-body').dispatchEvent('dragstart', { dataTransfer });
	assert.equal(await overflow(), 'clip');
	await row.locator('.fui-mptree-row-body').dispatchEvent('dragend', { dataTransfer });
	assert.equal(await overflow(), 'ellipsis');
});

// Saving cancels the preview and blocks transfers while collapse remains available.
test('shows saving progress and blocks only transfers while busy', async t => {
	const page = await mount(t);
	const tree = page.getByRole('tree');
	await page.evaluate(async () => {
		window.tree().startDrag('b');
		window.tree().previewDrop('d');
		await window.setTreeProps({ busy: true });
	});
	assert.equal(await tree.getAttribute('aria-busy'), 'true');
	assert.equal(await page.locator('.fui-mptree-busy .fui-loader').isVisible(), true);
	assert.equal(await page.getByRole('button', { name: 'Move Shoes', exact: true }).isDisabled(), true);
	assert.deepEqual(await page.evaluate(() => {
		const api = window.tree();
		return [api.drag, api.startDrag('b'), api.beginExternalDrag({}), api.commitDrop('d')];
	}), [null, false, false, false]);
	const catalog = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	await catalog.press('ArrowLeft');
	assert.equal(await catalog.getAttribute('aria-expanded'), 'false');
	await page.evaluate(() => window.setTreeProps({ busy: false }));
	assert.equal(await tree.getAttribute('aria-busy'), null);
	assert.equal(await page.locator('.fui-mptree-busy').count(), 0);
	assert.equal(await page.evaluate(() => window.tree().startDrag('a')), true);
});

// The saving overlay follows the bottom of a short tree without affecting its layout.
test('overlays the saving footer without resizing the tree', async t => {
	const page = await mount(t);
	const tree = page.locator('.fui-mptree');
	const following = page.locator('#outside');
	const treeBox = await tree.boundingBox();
	const followingBox = await following.boundingBox();
	await page.evaluate(() => window.setTreeProps({ busy: true }));
	const footer = page.locator('.fui-mptree-footer');
	const footerBox = await footer.boundingBox();
	assert.equal(footerBox.y + footerBox.height, treeBox.y + treeBox.height);
	assert.deepEqual(await tree.boundingBox(), treeBox);
	assert.deepEqual(await following.boundingBox(), followingBox);
	assert.equal(await footer.evaluate(element => getComputedStyle(element).pointerEvents), 'none');
});

// A tree can set its own surface color for the saving footer gradient.
test('uses the tree footer surface token for the saving gradient', async t => {
	const page = await mount(t, { style: '--fui-color-tree-footer-surface: #224466' });
	await page.evaluate(() => window.setTreeProps({ busy: true }));
	const background = await page.locator('.fui-mptree-footer').evaluate(element => getComputedStyle(element).backgroundImage);
	assert.match(background, /^linear-gradient\(.*rgb\(34, 68, 102\)\)$/);
});

for (const scrollArea of ['page', 'container']) {
	// A long tree pins the footer to the visible bottom until the tree's own bottom comes into view.
	test(`keeps the saving footer visible when scrolling the ${scrollArea}`, async t => {
		const page = await mount(t, { items: Array.from({ length: 18 }, (_, id) => ({ id, depth: 1, label: `Category ${id}` })) });
		await page.setViewportSize({ width: 600, height: 280 });
		const tree = page.locator('.fui-mptree');
		await tree.evaluate((element, scrollArea) => {
			element.parentElement.querySelector('#outside').style.height = '240px';
			if (scrollArea === 'container') Object.assign(element.parentElement.style, { height: '160px', overflowY: 'auto' });
		}, scrollArea);
		await page.evaluate(() => window.setTreeProps({ busy: true }));
		const measure = () => tree.evaluate((element, scrollArea) => ({
			footerBottom: element.querySelector('.fui-mptree-footer').getBoundingClientRect().bottom,
			treeBottom: element.getBoundingClientRect().bottom,
			visibleBottom: scrollArea === 'page' ? window.innerHeight : element.parentElement.getBoundingClientRect().bottom,
		}), scrollArea);
		const initial = await measure();
		assert.ok(initial.treeBottom > initial.visibleBottom);
		assert.equal(initial.footerBottom, initial.visibleBottom);
		await tree.evaluate((element, scrollArea) => {
			const scroller = scrollArea === 'page' ? element.ownerDocument.scrollingElement : element.parentElement;
			scroller.scrollTop = 80;
		}, scrollArea);
		const middle = await measure();
		assert.ok(middle.treeBottom < initial.treeBottom);
		assert.equal(middle.footerBottom, middle.visibleBottom);
		await tree.evaluate((element, { scrollArea, visibleBottom }) => {
			const scroller = scrollArea === 'page' ? element.ownerDocument.scrollingElement : element.parentElement;
			scroller.scrollTop += element.getBoundingClientRect().bottom - visibleBottom + 40;
		}, { scrollArea, visibleBottom: middle.visibleBottom });
		const end = await measure();
		assert.ok(end.treeBottom < end.visibleBottom);
		assert.equal(end.footerBottom, end.treeBottom);
	});
}

// The drag outline keeps its layout while the label, caret and grip become transparent.
test('makes the dragged branch label and controls transparent in the light scheme', async t => {
	const page = await mount(t, { items: branchingItems, style: 'color-scheme: light' });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const clothing = page.getByRole('treeitem', { name: 'Clothing', exact: true });
	const toggle = shoes.locator('.fui-mptree-toggle');
	const handle = shoes.getByRole('button', { name: 'Move Shoes' });
	const normalColor = await toggle.evaluate(element => getComputedStyle(element).color);
	await page.evaluate(() => { window.tree().startDrag('b'); window.tree().previewDrop('f'); });
	assert.equal(await toggle.isVisible(), true);
	const outline = shoes.locator('.fui-mptree-row-body');
	assert.equal(await outline.evaluate(element => getComputedStyle(element).outlineStyle), 'dotted');
	const box = await outline.boundingBox();
	const icon = await toggle.locator('svg').boundingBox();
	assert.ok(icon.x >= box.x + 4 && icon.x + icon.width <= box.x + box.width - 4);
	assert.equal(await toggle.evaluate(element => getComputedStyle(element).color), 'rgba(0, 0, 0, 0)');
	assert.equal(await handle.evaluate(element => getComputedStyle(element).color), 'rgba(0, 0, 0, 0)');
	assert.equal(await shoes.locator('.fui-mptree-label').evaluate(element => getComputedStyle(element).color), 'rgba(0, 0, 0, 0)');
	assert.equal(await clothing.locator('.fui-mptree-toggle').evaluate(element => getComputedStyle(element).color), normalColor);
	await page.keyboard.press('Escape');
	assert.equal(await toggle.evaluate(element => getComputedStyle(element).color), normalColor);
	assert.equal(await handle.evaluate(element => getComputedStyle(element).color), normalColor);
});

for (const [mode, dragHandle] of [['whole-row', false], ['handle', true], ['inline handle', 'custom']]) {
	// Holding Alt shows the same placeholders as a pointer drag without opening a drag session.
	test(`marks the focused branch while Alt is held in ${mode} mode`, async t => {
		const page = await mount(t, { dragHandle });
		const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
		const focusTarget = dragHandle ? shoes.getByRole('button', { name: 'Move Shoes' }) : shoes;
		await focusTarget.focus();
		await page.keyboard.down('Alt');
		const marked = page.locator('.is-keyboard-move');
		assert.deepEqual(await marked.evaluateAll(rows => rows.map(row => row.getAttribute('aria-label'))), ['Shoes', 'Boots']);
		assert.equal(await marked.locator('.fui-mptree-toggle:visible').count(), 1);
		assert.equal(await marked.locator('.fui-mptree-label:visible').count(), 2);
		assert.equal(await marked.locator('.fui-mptree-toggle').evaluate(element => getComputedStyle(element).color), 'rgba(0, 0, 0, 0)');
		assert.deepEqual(await marked.locator('.fui-mptree-label').evaluateAll(elements =>
			elements.map(element => getComputedStyle(element).color)), ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
		assert.equal(await focusTarget.evaluate(element => element === document.activeElement), true);
		assert.deepEqual(await marked.locator('.fui-mptree-row-body').evaluateAll(elements => elements.map(element => {
			const { outlineStyle, maxWidth } = getComputedStyle(element);
			return [outlineStyle, maxWidth];
		})), [['dotted', '150px'], ['dotted', '150px']]);
		assert.deepEqual(await page.evaluate(() => [window.moves.length, window.tree().drag]), [0, null]);
		await page.keyboard.up('Alt');
		assert.equal(await marked.count(), 0);
		assert.equal(await shoes.locator('.fui-mptree-toggle').isVisible(), true);
		assert.equal(await shoes.locator('.fui-mptree-label').isVisible(), true);

		await page.keyboard.down('Alt');
		await page.keyboard.press('ArrowLeft');
		assert.deepEqual(await page.evaluate(() => window.moves), [{ source: 'b', target: 'a', position: 'after' }]);
		await page.keyboard.up('Alt');
		assert.equal(await marked.count(), 0);
	});
}

// Turning off keyboard transfer keeps plain arrow navigation and leaves pointer transfer enabled.
test('can disable keyboard moves without disabling the row', async t => {
	const page = await mount(t, { dragHandle: false });
	await page.evaluate(() => window.setTreeProps({ keyboardMove: false }));
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	await shoes.focus();
	await page.keyboard.down('Alt');
	assert.equal(await page.locator('.is-keyboard-move').count(), 0);
	await page.keyboard.press('ArrowLeft');
	await page.keyboard.up('Alt');
	assert.deepEqual(await page.evaluate(() => window.moves), []);
	assert.equal(await shoes.getAttribute('aria-expanded'), 'true');
	await shoes.focus();
	await page.keyboard.press('ArrowLeft');
	assert.equal(await shoes.getAttribute('aria-expanded'), 'false');
	await page.keyboard.press('ArrowDown');
	assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Clothing');
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await shoes.locator('.fui-mptree-row-body').dispatchEvent('dragstart', { dataTransfer });
	assert.equal(await page.evaluate(() => window.tree().drag?.sourceId), 'b');
});

// A custom combination activates the preview only once all configured modifiers are held.
test('uses the exact configured modifier combination for preview and moves', async t => {
	const page = await mount(t);
	await page.evaluate(() => window.setTreeProps({ keyboardMove: ['Alt', 'Shift'] }));
	const handle = page.getByRole('button', { name: 'Move Shoes', exact: true });
	await handle.focus();
	await page.keyboard.down('Alt');
	await page.keyboard.press('ArrowLeft');
	assert.equal(await page.locator('.is-keyboard-move').count(), 0);
	assert.deepEqual(await page.evaluate(() => window.moves), []);
	await page.keyboard.down('Shift');
	assert.equal(await page.locator('.is-keyboard-move').count(), 2);
	await page.keyboard.press('ArrowLeft');
	assert.deepEqual(await page.evaluate(() => window.moves), [{ source: 'b', target: 'a', position: 'after' }]);
	await page.keyboard.up('Shift');
	assert.equal(await page.locator('.is-keyboard-move').count(), 0);
	await page.keyboard.up('Alt');
});

// Mouse selection copies the visible hierarchy and skips collapsed descendants.
test('copies the visible tree structure as plain text', async t => {
	const page = await mount(t, { items: branchingItems, dragHandle: true });
	await page.getByRole('treeitem', { name: 'Clothing', exact: true }).getByRole('button', { name: 'Collapse branch' }).click();
	await page.context().grantPermissions(['clipboard-read']);
	const labels = page.getByRole('tree').locator('.fui-mptree-label');
	const first = await labels.first().boundingBox();
	const last = await labels.last().boundingBox();
	await page.mouse.move(first.x + 1, first.y + first.height / 2);
	await page.mouse.down();
	assert.equal(await page.locator('.fui-mptree-drag-image').count(), 0);
	await page.mouse.move(last.x + last.width - 1, last.y + last.height / 2, { steps: 10 });
	await page.mouse.up();
	await page.keyboard.press('ControlOrMeta+c');
	assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'Catalog\n├Shoes\n│└Boots\n└Clothing\nArchive');
});

// A press released outside the row without dragging must discard the offscreen preview.
test('discards the prepared image on mouseup outside the tree', async t => {
	const page = await mount(t, { dragHandle: false });
	await page.getByText('Shoes', { exact: true }).dispatchEvent('mousedown', { button: 0 });
	const image = page.locator('.fui-mptree-drag-image');
	assert.equal(await image.count(), 1);
	await page.locator('#outside').dispatchEvent('mouseup');
	assert.equal(await image.count(), 0);
});

// Reordering updates explicit sibling positions in the flat, accessible tree.
test('reports sibling positions during a move and after cancellation', async t => {
	const page = await mount(t, { items: branchingItems });
	const positions = () => page.getByRole('treeitem').evaluateAll(rows => rows.map(row =>
		[row.getAttribute('aria-label'), Number(row.getAttribute('aria-posinset')), Number(row.getAttribute('aria-setsize'))]));
	const initial = await positions();
	await page.evaluate(() => { window.tree().startDrag('f'); window.tree().previewDrop('b', 'before'); });
	assert.deepEqual(await positions(), [
		['Catalog', 1, 1], ['Archive', 1, 3], ['Shoes', 2, 3], ['Boots', 1, 1], ['Clothing', 3, 3], ['Coats', 1, 1],
	]);
	await page.evaluate(() => window.tree().endDrag());
	assert.deepEqual(await positions(), initial);
});

// A partial selection keeps its text boundaries and the rows' original indentation.
test('respects partially selected row labels when copying', async t => {
	const page = await mount(t, { items: branchingItems, dragHandle: false });
	await page.context().grantPermissions(['clipboard-read']);
	await page.getByRole('tree').evaluate(tree => {
		const labels = tree.querySelectorAll('.fui-mptree-label');
		tree.ownerDocument.getSelection().setBaseAndExtent(labels[1].firstChild, 2, labels[2].firstChild, 4);
	});
	await page.keyboard.press('ControlOrMeta+c');
	assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '├oes\n│└Boot');
});

// Keyboard focus outlines the row body without moving its label or covering the connector.
test('draws keyboard focus around the row body only', async t => {
	const page = await mount(t, { items: branchingItems, style: '--fui-color-focus-secondary: #2563eb' });
	const row = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const label = row.locator('.fui-mptree-label');
	const beforeFocus = await label.boundingBox();
	await page.keyboard.press('Tab');
	const branch = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	const branchBody = branch.locator('.fui-mptree-row-body');
	assert.equal(await branchBody.evaluate(element => getComputedStyle(element).outlineColor), 'rgb(37, 99, 235)');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	assert.equal(await row.evaluate(element => element.matches(':focus-visible')), true);
	assert.equal(await row.evaluate(element => getComputedStyle(element).outlineStyle), 'none');
	assert.equal(await branchBody.evaluate(element => getComputedStyle(element).outlineColor), 'rgba(0, 0, 0, 0)');
	assert.deepEqual(await label.boundingBox(), beforeFocus);
	assert.deepEqual(await row.locator('.fui-mptree-row-body').evaluate(element => {
		const { outlineStyle, outlineColor, outlineWidth, outlineOffset, borderTopLeftRadius } = getComputedStyle(element);
		return [outlineStyle, outlineColor, outlineWidth, outlineOffset, borderTopLeftRadius];
	}), ['solid', 'rgb(37, 99, 235)', '2px', '-2px', '6px']);
});

// The connector can receive a dragged branch but cannot start a drag itself.
test('starts pointer drags on the item and skips the connector', async t => {
	const page = await mount(t, { useComponentDefaults: true, dragHandle: false });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const target = page.getByRole('treeitem', { name: 'Clothing', exact: true });
	const line = shoes.locator('.fui-mpt-row-line');
	assert.equal(await shoes.getAttribute('draggable'), null);
	assert.equal(await line.evaluate(element => getComputedStyle(element).cursor), 'auto');
	await line.dragTo(target);
	assert.deepEqual(await page.evaluate(() => window.moves), []);
	assert.equal(await page.evaluate(() => window.getSelection().toString()), '');
	await shoes.locator('.fui-mptree-label').dragTo(target);
	assert.deepEqual(await page.evaluate(() => window.moves), [{ source: 'b', target: 'd', position: 'after' }]);
});

// A broken server refresh cancels the drag, displays the cause, and recovers with valid data.
test('reports invalid input in the tree and renders again after a valid refresh', async t => {
	const page = await mount(t, { items: branchingItems });
	await page.evaluate(async () => {
		window.tree().startDrag('b');
		window.tree().previewDrop('f');
		await window.setItems([{ id: 'a', depth: 1 }, { id: 'a', depth: 2 }]);
	});
	const alert = page.getByRole('alert');
	assert.match(await alert.innerText(), /Invalid tree data\s+Row 2: duplicate node ID\./);
	assert.equal(await page.getByRole('tree').count(), 0);
	assert.equal(await page.locator('.fui-mptree-footer').count(), 0);
	assert.deepEqual(await page.evaluate(() => {
		const api = window.tree();
		return [api.drag, api.beginExternalDrag({}), window.moves.length];
	}), [null, false, 0]);
	await page.evaluate(items => window.setItems(items), branchingItems);
	assert.equal(await alert.count(), 0);
	assert.equal(await page.getByRole('treeitem').count(), branchingItems.length);
});

// Configured error text replaces the default ready-to-display title and validation details.
test('uses configured messages for invalid data', async t => {
	const page = await mount(t, {
		items: [{ id: 'a', depth: 2 }],
		texts: { invalidData: 'Cannot open categories', invalidDataMessage: 'Refresh to try again.' },
	});
	const alert = page.getByRole('alert');
	assert.equal(await alert.getByText('Cannot open categories', { exact: true }).isVisible(), true);
	assert.equal(await alert.getByText('Refresh to try again.', { exact: true }).isVisible(), true);
	assert.equal(await page.locator('.fui-mptree-empty').count(), 0);
});

// Successful moves and external drops use their own announcement text.
test('uses configured announcements for committed transfers', async t => {
	const page = await mount(t, { texts: { branchMoveRequested: 'Moving category.', externalDropRequested: 'Adding product.' } });
	const status = page.getByRole('status');
	await page.evaluate(() => {
		window.tree().startDrag('b');
		window.tree().commitDrop('d', 'after');
	});
	assert.equal(await status.textContent(), 'Moving category.');
	await page.evaluate(() => {
		window.tree().beginExternalDrag({ id: 42 });
		window.tree().commitDrop('d');
	});
	assert.equal(await status.textContent(), 'Adding product.');
});

// Bulk collapse reopens shallower branches and moves focus to the nearest surviving ancestor.
test('collapses to a requested level and expands every branch from the ref API', async t => {
	const page = await mount(t, { items: branchingItems, showToggle: false });
	const labels = () => page.getByRole('treeitem').evaluateAll(rows => rows.map(row => row.getAttribute('aria-label')));
	await page.getByRole('treeitem', { name: 'Boots', exact: true }).focus();
	await page.evaluate(() => window.tree().collapseAll(2));
	assert.deepEqual(await labels(), ['Catalog', 'Shoes', 'Clothing', 'Archive']);
	assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Shoes');
	await page.evaluate(() => window.tree().collapseAll());
	assert.deepEqual(await labels(), ['Catalog', 'Archive']);
	await page.evaluate(() => window.tree().collapseAll(2));
	assert.deepEqual(await labels(), ['Catalog', 'Shoes', 'Clothing', 'Archive']);
	await page.evaluate(() => window.tree().expandAll());
	assert.deepEqual(await labels(), branchingItems.map(item => item.label));
});

// Opening a hidden branch repeatedly reveals its children and preserves neighboring branches.
test('opens a branch and its ancestors from the ref API', async t => {
	const page = await mount(t, { items: branchingItems, showToggle: false });
	await page.evaluate(() => {
		const tree = window.tree();
		tree.collapseAll();
		tree.expandBranch('b');
		tree.expandBranch('b');
	});
	const labels = await page.getByRole('treeitem').evaluateAll(rows => rows.map(row => row.getAttribute('aria-label')));
	assert.deepEqual(labels, ['Catalog', 'Shoes', 'Boots', 'Clothing', 'Archive']);
	assert.equal(await page.getByRole('treeitem', { name: 'Clothing', exact: true }).getAttribute('aria-expanded'), 'false');
});

// Selecting a leaf opens every ancestor so the leaf becomes visible.
test('reveals a leaf through its collapsed ancestors', async t => {
	const page = await mount(t, { items: branchingItems });
	await page.evaluate(() => {
		window.tree().collapseAll();
		window.tree().expandBranch('c');
	});
	assert.equal(await page.getByRole('treeitem', { name: 'Boots', exact: true }).isVisible(), true);
});

// The ref API ignores branch expansion while interaction is disabled.
test('ignores branch expansion on a disabled tree', async t => {
	const page = await mount(t, { items: branchingItems });
	await page.evaluate(async () => {
		window.tree().collapseAll();
		await window.setDisabled(true);
		window.tree().expandBranch('b');
	});
	assert.equal(await page.getByRole('treeitem', { name: 'Catalog', exact: true }).getAttribute('aria-expanded'), 'false');
});

// Bulk methods respect the same disabled and collapsible settings as the row toggle.
test('ignores bulk collapse when collapsing or interaction is disabled', async t => {
	const page = await mount(t, { items: branchingItems, collapsible: false });
	await page.evaluate(() => window.tree().collapseAll());
	assert.equal(await page.getByRole('treeitem').count(), branchingItems.length);
	await page.evaluate(async () => {
		await window.setTreeProps({ collapsible: true });
		window.tree().collapseAll();
		await window.setDisabled(true);
		window.tree().expandAll();
	});
	assert.equal(await page.getByRole('treeitem').count(), 2);
});

for (const [scheme, color] of [['light', 'rgb(17, 24, 39)'], ['dark', 'rgb(243, 244, 246)']]) {
	// Row labels use their scheme's text color even when the surrounding widget sets another color.
	test(`uses the tree text color for rows in the ${scheme} scheme`, async t => {
		const page = await mount(t, { style: `color-scheme: ${scheme}; color: #c026d3; --fui-color-gray-900: #111827; --fui-color-gray-100: #f3f4f6` });
		const label = page.getByRole('treeitem', { name: 'Shoes', exact: true }).locator('.fui-mptree-label');
		assert.equal(await label.evaluate(element => getComputedStyle(element).color), color);
	});
}

// Hover fills the row body and leaves the hierarchy lines outside.
test('highlights the row body when hovering a standard item', async t => {
	const page = await mount(t);
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const body = shoes.locator('.fui-mptree-row-body');
	const background = () => body.evaluate(element => getComputedStyle(element).backgroundColor);
	const original = await background();
	await shoes.locator('.fui-mptree-label').hover();
	assert.notEqual(await background(), original);
	await shoes.locator('.fui-mpt-row-line').hover();
	assert.equal(await background(), original);
});

// A custom row keeps ownership of its hover appearance.
test('leaves the hover background of custom rows alone', async t => {
	const page = await mount(t, { slot: true });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const body = shoes.locator('.fui-mptree-row-body');
	const background = () => body.evaluate(element => getComputedStyle(element).backgroundColor);
	const original = await background();
	await shoes.locator('.slot-row').hover();
	assert.equal(await background(), original);
});

for (const dragHandle of [false, true]) {
	// The drag source shows a closed hand on press and returns to an open hand when released.
	test(`uses the grabbing cursor on the pressed ${dragHandle ? 'handle' : 'item'}`, async t => {
		const page = await mount(t, { dragHandle });
		const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
		const source = dragHandle ? shoes.getByRole('button', { name: 'Move Shoes' }) : shoes.locator('.fui-mptree-row-body');
		await source.hover();
		const cursor = () => source.evaluate(element => getComputedStyle(element).cursor);
		assert.equal(await cursor(), 'grab');
		await page.mouse.down();
		assert.equal(await cursor(), 'grabbing');
		await page.mouse.up();
		assert.equal(await cursor(), 'grab');
	});
}

// Dragging outlines the leaf body without moving its label.
test('outlines the leaf body and preserves its label position while dragging', async t => {
	const page = await mount(t, { dragHandle: false });
	const leaf = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const label = leaf.locator('.fui-mptree-label');
	const body = leaf.locator('.fui-mptree-row-body');
	await label.hover();
	const before = await label.boundingBox();
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await body.dispatchEvent('dragstart', { dataTransfer });
	assert.deepEqual(await body.evaluate(element => {
		const { outlineStyle, outlineWidth, outlineOffset } = getComputedStyle(element);
		return [outlineStyle, outlineWidth, outlineOffset];
	}), ['dotted', '2px', '-2px']);
	assert.equal((await label.boundingBox()).x, before.x);
});

// The label and controls also become transparent against dark backgrounds.
test('makes the dragged branch label and controls transparent in the dark scheme', async t => {
	const page = await mount(t, { style: 'color-scheme: dark; --fui-color-gray-600: #4b5563' });
	const row = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	assert.equal(await row.locator('.fui-mptree-toggle').evaluate(element => getComputedStyle(element).color), 'rgb(75, 85, 99)');
	await page.evaluate(() => window.tree().startDrag('b'));
	for (const selector of ['.fui-mptree-label', '.fui-mptree-toggle', '.fui-mptree-handle']) {
		assert.equal(await row.locator(selector).evaluate(element => getComputedStyle(element).color), 'rgba(0, 0, 0, 0)');
	}
});

for (const [mode, options, selector, expected] of [
	['default', {}, '.fui-mptree-label', ['Shoes', 'Boots']],
	['row slot', { slot: true }, '.slot-row', ['Shoes', 'Boots']],
	['row component', { component: true }, '.custom-row', ['Shoes', 'Boots']],
	['preview slot', { customPreview: true, slot: true }, '.fui-mptree-content', ['row #b', 'row #c']],
]) {
	// The prepared drag image renders the dragged branch using the configured row presentation.
	test(`renders the branch in the ${mode} drag image`, async t => {
		const page = await mount(t, options);
		const handle = page.getByRole('button', { name: 'Move Shoes' });
		await handle.hover();
		await page.mouse.down();
		const image = page.locator('.fui-mptree-drag-image');
		assert.deepEqual(await image.locator(selector).allTextContents(), expected);
		assert.equal(await image.getAttribute('inert'), '');
		await page.mouse.up();
	});
}
