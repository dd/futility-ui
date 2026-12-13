import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FMpTree/FMpTree.browser.fixture.js', 'mountTree', { plugins: [tailwindcss()] });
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
	const mark = page.locator('.fui-mptree-empty-mark');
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

// The decorative schematic sits above the empty message and uses half-height nodes.
test('draws a larger tree schematic above the empty label', async t => {
	const page = await mount(t, { items: [] });
	const mark = page.locator('.fui-mptree-empty-mark');
	const iconBox = await mark.boundingBox();
	const textBox = await page.getByText('No items').boundingBox();
	assert.ok(iconBox.y + iconBox.height < textBox.y);
	assert.deepEqual(await mark.evaluate(element => {
		const connectors = getComputedStyle(element, '::before');
		const nodes = getComputedStyle(element, '::after');
		return [connectors.borderLeftWidth, nodes.height, parseFloat(connectors.top) - parseFloat(nodes.height), 24 - parseFloat(connectors.left) - parseFloat(connectors.width)];
	}), ['2px', '15px', 2, 2]);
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
	const page = await mount(t, { useComponentDefaults: true, items: branchingItems });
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
	const page = await mount(t, { items: branchingItems });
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

for (const [scheme, idleColor, hoverColor] of [
	['light', 'rgb(209, 213, 219)', 'rgb(0, 0, 0)'],
	['dark', 'rgb(229, 231, 235)', 'rgb(255, 255, 255)'],
]) {
	// The caret changes color only while the pointer is over its button.
	test(`emphasizes the branch toggle on hover in the ${scheme} scheme`, async t => {
		const page = await mount(t, { style: `color-scheme: ${scheme}; --fui-color-gray-300: #d1d5db; --fui-color-gray-200: #e5e7eb` });
		const catalog = page.getByRole('treeitem', { name: 'Catalog', exact: true });
		const toggle = catalog.getByRole('button', { name: 'Collapse branch' });
		const color = () => toggle.locator('svg').evaluate(element => getComputedStyle(element).color);
		assert.equal(await color(), idleColor);
		await toggle.hover();
		assert.equal(await color(), hoverColor);
		await catalog.getByText('Catalog', { exact: true }).hover();
		assert.equal(await color(), idleColor);
	});
}

// The intrinsic width includes labels and indentation but is capped by the parent.
test('sizes the tree to its content and lets callers opt into full width', async t => {
	const page = await mount(t, { collapsible: false, dragHandle: false });
	const tree = page.locator('.fui-mptree');
	const size = () => tree.evaluate(element => ({
		tree: element.offsetWidth,
		parent: element.parentElement.clientWidth,
	}));
	const initial = await size();
	assert.ok(initial.tree < initial.parent);
	await page.evaluate(() => window.setItems([{ id: 'long', depth: 1, label: 'A very long category label '.repeat(100) }]));
	const constrained = await size();
	assert.equal(constrained.tree, constrained.parent);
	assert.ok(await tree.locator('.fui-mptree-content').evaluate(element => element.scrollWidth > element.clientWidth));
	await page.evaluate(() => window.setItems([{ id: 'short', depth: 1, label: 'Short' }]));
	await tree.evaluate(element => { element.style.width = '100%'; });
	const full = await size();
	assert.equal(full.tree, full.parent);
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

// The drag outline contains both the pale label and the collapse caret.
test('shows pale labels and collapse controls on the dragged branch', async t => {
	const page = await mount(t, { items: branchingItems, style: '--fui-color-gray-50: #f1f3f5' });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const clothing = page.getByRole('treeitem', { name: 'Clothing', exact: true });
	const toggle = shoes.locator('.fui-mptree-toggle');
	const normalColor = await toggle.evaluate(element => getComputedStyle(element).color);
	await page.evaluate(() => { window.tree().startDrag('b'); window.tree().previewDrop('f'); });
	assert.equal(await toggle.isVisible(), true);
	const outline = shoes.locator('.fui-mptree-row-body');
	assert.equal(await outline.evaluate(element => getComputedStyle(element, '::after').outlineStyle), 'dotted');
	const box = await outline.boundingBox();
	const icon = await toggle.locator('svg').boundingBox();
	assert.ok(icon.x >= box.x + 4 && icon.x + icon.width <= box.x + box.width - 4);
	assert.equal(await toggle.evaluate(element => getComputedStyle(element).color), 'rgb(241, 243, 245)');
	assert.equal(await shoes.locator('.fui-mptree-label').evaluate(element => getComputedStyle(element).color), 'rgb(241, 243, 245)');
	assert.equal(await clothing.locator('.fui-mptree-toggle').evaluate(element => getComputedStyle(element).color), normalColor);
	await page.keyboard.press('Escape');
	assert.equal(await toggle.evaluate(element => getComputedStyle(element).color), normalColor);
});

for (const [mode, dragHandle] of [['whole-row', false], ['handle', true], ['inline handle', 'custom']]) {
	// Holding Alt shows the same placeholders as a pointer drag without opening a drag session.
	test(`marks the focused branch while Alt is held in ${mode} mode`, async t => {
		const page = await mount(t, { dragHandle, style: '--fui-color-gray-50: #f1f3f5' });
		const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
		const focusTarget = dragHandle ? shoes.getByRole('button', { name: 'Move Shoes' }) : shoes;
		await focusTarget.focus();
		await page.keyboard.down('Alt');
		const marked = page.locator('.is-keyboard-move');
		assert.deepEqual(await marked.evaluateAll(rows => rows.map(row => row.getAttribute('aria-label'))), ['Shoes', 'Boots']);
		assert.equal(await marked.locator('.fui-mptree-toggle:visible').count(), 1);
		assert.equal(await marked.locator('.fui-mptree-label:visible').count(), 2);
		assert.equal(await marked.locator('.fui-mptree-toggle').evaluate(element => getComputedStyle(element).color), 'rgb(241, 243, 245)');
		assert.deepEqual(await marked.locator('.fui-mptree-label').evaluateAll(elements =>
			elements.map(element => getComputedStyle(element).color)), ['rgb(241, 243, 245)', 'rgb(241, 243, 245)']);
		assert.equal(await focusTarget.evaluate(element => element === document.activeElement), true);
		assert.deepEqual(await marked.locator('.fui-mptree-row-body').evaluateAll(elements => elements.map(element => {
			return [getComputedStyle(element, '::after').outlineStyle, getComputedStyle(element).maxWidth];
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

// A row without a caret gets extra ring space without changing the label position.
test('draws keyboard focus around the row body only', async t => {
	const page = await mount(t, { items: branchingItems, style: '--fui-color-focus-secondary: #2563eb' });
	const row = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const label = row.locator('.fui-mptree-label');
	const beforeFocus = await label.boundingBox();
	await page.keyboard.press('Tab');
	const branch = page.getByRole('treeitem', { name: 'Catalog', exact: true });
	assert.equal(await branch.locator('.fui-mptree-row-body').evaluate(element => getComputedStyle(element, '::after').left), '0px');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	assert.equal(await row.evaluate(element => element.matches(':focus-visible')), true);
	assert.equal(await row.evaluate(element => getComputedStyle(element).outlineStyle), 'none');
	assert.deepEqual(await label.boundingBox(), beforeFocus);
	assert.deepEqual(await row.locator('.fui-mptree-row-body').evaluate(element => {
		const style = getComputedStyle(element, '::after');
		return [style.outlineStyle, style.outlineColor, style.outlineWidth, style.top, style.bottom, style.left, style.right, style.borderTopLeftRadius];
	}), ['solid', 'rgb(37, 99, 235)', '2px', '1px', '1px', '-4px', '-4px', '6px']);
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

// The hover fill and focus ring cover the same area, leaving hierarchy lines outside.
test('highlights a standard item using the focus ring geometry', async t => {
	const page = await mount(t);
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const body = shoes.locator('.fui-mptree-row-body');
	const background = () => body.evaluate(element => getComputedStyle(element, '::after').backgroundColor);
	const geometry = () => body.evaluate(element => {
		const style = getComputedStyle(element, '::after');
		return [style.top, style.right, style.bottom, style.left, style.borderTopLeftRadius];
	});
	const original = await background();
	await shoes.locator('.fui-mptree-label').hover();
	assert.notEqual(await background(), original);
	const hover = await geometry();
	await shoes.locator('.fui-mpt-row-line').hover();
	assert.equal(await background(), original);
	await page.keyboard.press('Tab');
	await page.keyboard.press('ArrowDown');
	assert.equal(await shoes.evaluate(element => element.matches(':focus-visible')), true);
	assert.deepEqual(await geometry(), hover);
});

// A custom row keeps ownership of its hover appearance.
test('leaves the hover background of custom rows alone', async t => {
	const page = await mount(t, { slot: true });
	const shoes = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	const body = shoes.locator('.fui-mptree-row-body');
	const background = () => body.evaluate(element => getComputedStyle(element, '::after').backgroundColor);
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

// Starting a drag keeps the label aligned to the same contour used for hover.
test('aligns the dragged outline with the hover fill', async t => {
	const page = await mount(t, { dragHandle: false });
	const leaf = page.getByRole('treeitem', { name: 'Boots', exact: true });
	const label = leaf.locator('.fui-mptree-label');
	const body = leaf.locator('.fui-mptree-row-body');
	const leftInset = () => body.evaluate(element => getComputedStyle(element, '::after').left);
	await label.hover();
	const before = await label.boundingBox();
	const hoverInset = await leftInset();
	const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
	await body.dispatchEvent('dragstart', { dataTransfer });
	assert.equal(await body.evaluate(element => getComputedStyle(element, '::after').outlineStyle), 'dotted');
	assert.equal(await leftInset(), hoverInset);
	assert.equal((await label.boundingBox()).x, before.x);
});

// Dark theme uses its own muted color for the label and caret inside the outline.
test('uses a muted dark-theme color inside the drag outline', async t => {
	const page = await mount(t, { style: 'color-scheme: dark; --fui-color-gray-500: #6b7280' });
	const row = page.getByRole('treeitem', { name: 'Shoes', exact: true });
	await page.evaluate(() => window.tree().startDrag('b'));
	for (const selector of ['.fui-mptree-label', '.fui-mptree-toggle']) {
		assert.equal(await row.locator(selector).evaluate(element => getComputedStyle(element).color), 'rgb(107, 114, 128)');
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
