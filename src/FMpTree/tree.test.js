import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InvalidTreeError, Tree, buildRows, planMove, resolveDrop } from './tree.js';

const items = () => [
	{ id: 'a', depth: 1, path: '0001' },
	{ id: 'b', depth: 2, path: '00010001' },
	{ id: 'c', depth: 3, path: '000100010001' },
	{ id: 'd', depth: 2, path: '00010002' },
	{ id: 'e', depth: 1, path: '0002' },
];

// Complete preorder input produces parent links and exclusive subtree boundaries.
test('builds rows without changing input', () => {
	const input = items();
	const rows = buildRows(input);
	assert.deepEqual(rows.map(row => row.end), [4, 3, 3, 4, 5]);
	assert.deepEqual(rows[2].parents.map(row => row.id), ['a', 'b']);
	assert.deepEqual(rows[0].children.map(row => row.id), ['b', 'd']);
	assert.deepEqual(input, items());
});

// Invalid input fails explicitly instead of silently constructing a different hierarchy.
test('rejects duplicate IDs, missing IDs and invalid depth jumps', () => {
	for (const input of [null, {}, [null], [{ id: NaN, depth: 1 }], [{ id: Infinity, depth: 1 }], [{ id: 1, depth: 2 }], [{ depth: 1 }], [{ id: 1, depth: 1 }, { id: 1, depth: 1 }], [{ id: 1, depth: 1 }, { id: 2, depth: 3 }]]) {
		assert.throws(() => buildRows(input), InvalidTreeError);
	}
});

// Alternate field names and a numeric zero ID work without path parsing.
test('supports custom identity and depth fields', () => {
	const rows = buildRows([{ key: 0, level: 1 }, { key: 1, level: 1 }], { idParam: 'key', depthParam: 'level' });
	const move = planMove(rows, 1, resolveDrop(rows, 0), 'level');
	assert.deepEqual(move.items, [{ key: 0, level: 1 }, { key: 1, level: 2 }]);
});

// Moving into another root preserves all descendants, changes their depths, and leaves paths untouched.
test('moves a whole branch immutably inside another root', () => {
	const input = items().map(Object.freeze);
	const rows = buildRows(Object.freeze(input));
	const move = planMove(rows, 'b', resolveDrop(rows, 'e'));
	assert.deepEqual(move.items.map(item => [item.id, item.depth]), [['a', 1], ['d', 2], ['e', 1], ['b', 2], ['c', 3]]);
	assert.equal(move.parent.id, 'e');
	assert.equal(move.items[3].path, '00010001');
	assert.deepEqual(input, items());
});

// Before/after refer to entire branches, including children hidden by the UI.
test('moves before and after a whole subtree in either direction', () => {
	const rows = buildRows(items());
	assert.deepEqual(planMove(rows, 'e', resolveDrop(rows, 'b', 'after')).items.map(item => [item.id, item.depth]), [['a', 1], ['b', 2], ['c', 3], ['e', 2], ['d', 2]]);
	assert.deepEqual(planMove(rows, 'b', resolveDrop(rows, 'd', 'after')).items.map(item => item.id), ['a', 'd', 'b', 'c', 'e']);
	assert.deepEqual(planMove(rows, 'e', resolveDrop(rows, 'a', 'before')).items.map(item => item.id), ['e', 'a', 'b', 'c', 'd']);
});

// A live preview may temporarily split a sibling's subtree before changing depth again.
test('keeps sibling and parent links consistent across consecutive preview moves', () => {
	const tree = new Tree(items());
	const [a, b, c, d, e] = tree.items;
	tree.move(4, 2, 2, 1);
	assert.deepEqual(tree.items.map(row => row.id), ['a', 'b', 'e', 'c', 'd']);
	assert.equal(c.parent, b);
	assert.equal(e.prevent, b);
	assert.equal(e.next, d);
	assert.deepEqual(a.children.map(row => row.id), ['b', 'e', 'd']);
	tree.move(2, 2, 3, 1);
	assert.equal(e.parent, b);
	assert.equal(e.prevent, null);
	assert.equal(c.prevent, e);
	assert.equal(d.prevent, b);
	tree.move(1, 2, 1, 3);
	assert.deepEqual(tree.items.map(row => [row.id, row.index, row.depth]), [
		['a', 0, 1], ['d', 1, 2], ['b', 2, 1], ['e', 3, 2], ['c', 4, 2],
	]);
	assert.equal(b.prevent, a);
	assert.equal(a.next, b);
	assert.equal(d.prevent, null);
	assert.equal(c.parents.length, 1);
	assert.equal(c.parent, b);
	assert.equal(b.end, 5);
});

// Root drops promote a branch and update every descendant's depth.
test('appends at root and supports empty external destinations', () => {
	const rows = buildRows(items());
	assert.deepEqual(planMove(rows, 'b', resolveDrop(rows, null)).items.map(item => [item.id, item.depth]), [['a', 1], ['d', 2], ['e', 1], ['b', 1], ['c', 2]]);
	assert.deepEqual(resolveDrop([], null), { target: null, position: 'inside', parent: null, index: 0, depth: 1 });
});

// Cycles, no-op moves and invalid targets cannot produce move requests.
test('rejects self, descendants, no-ops and unknown destinations', () => {
	const rows = buildRows(items());
	for (const target of ['a', 'b', 'c', 'd']) {
		for (const position of ['before', 'inside', 'after']) assert.equal(planMove(rows, 'a', resolveDrop(rows, target, position)), null);
	}
	assert.equal(planMove(rows, 'b', resolveDrop(rows, 'd', 'before')), null);
	assert.equal(planMove(rows, 'e', resolveDrop(rows, null)), null);
	assert.equal(resolveDrop(rows, 'missing'), null);
	assert.equal(resolveDrop(rows, 'a', 'invalid'), null);
});
