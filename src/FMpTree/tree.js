/* eslint-disable max-classes-per-file */

/** Invalid data supplied to the tree rather than a failed operation on a valid tree. */
export class InvalidTreeError extends TypeError {}

/**
 * A materialized-path row with sibling links and the original server item.
 */
export class Row {
	constructor(item, config) {
		this.item = item;
		this.id = item[config.idParam];
		this.path = item[config.pathParam];
		this.depth = item[config.depthParam];
		this.parents = [];
		this.prevent = null;
		this.next = null;
		this.childs = [];
		this.index = 0;
	}

	get parent() { return this.parents.at(-1) ?? null; }
	get children() { return this.childs; }
	get end() { return this.index + this.allChildCount + 1; }
	get allChildCount() {
		return this.childs.reduce((count, child) => count + child.allChildCount + 1, 0);
	}
}

/** Editable copy of the server's preorder list, including the phantom during a native drag. */
export class Tree {
	constructor(items, { idParam = 'id', depthParam = 'depth', pathParam = 'path' } = {}) {
		if (!Array.isArray(items)) throw new InvalidTreeError('Expected an array of tree nodes.');
		const config = { idParam, depthParam, pathParam };
		this.items = [];
		const parents = [];
		const roots = [];
		const ids = new Set();
		for (const [index, item] of items.entries()) {
			if (!item || typeof item !== 'object' || Array.isArray(item)) {
				throw new InvalidTreeError(`Row ${index + 1}: expected a node object.`);
			}
			const row = new Row(item, config);
			if (!(typeof row.id === 'string' || Number.isFinite(row.id))) {
				throw new InvalidTreeError(`Row ${index + 1}: the node ID must be a string or a finite number.`);
			}
			if (ids.has(row.id)) {
				throw new InvalidTreeError(`Row ${index + 1}: duplicate node ID.`);
			}
			if (!Number.isInteger(row.depth) || row.depth < 1 || row.depth > parents.length + 1) {
				throw new InvalidTreeError(`Row ${index + 1}: invalid depth. Depth must start at 1 and increase by at most one level per row.`);
			}
			ids.add(row.id);
			parents.length = row.depth - 1;
			row.parents = [...parents];
			const siblings = row.parent?.childs ?? roots;
			row.prevent = siblings.at(-1) ?? null;
			if (row.prevent) row.prevent.next = row;
			siblings.push(row);
			parents.push(row);
			row.index = this.items.length;
			this.items.push(row);
		}
	}

	/**
	 * Move the preview branch to an index in the list with that branch removed.
	 * Its placeholder can split another subtree, so preserve all other parent links.
	 */
	move(fromIndex, toIndex, toDepth, count) {
		const row = this.items[fromIndex];
		if (fromIndex === toIndex && row.depth === toDepth) return;

		const items = [...this.items];
		const branch = items.splice(fromIndex, count);
		if (row.parent) {
			const siblings = row.parent.children;
			siblings.splice(siblings.indexOf(row), 1);
		}
		if (row.prevent) row.prevent.next = row.next;
		if (row.next) row.next.prevent = row.prevent;

		// The preceding row's path gives both the new ancestors and the previous sibling.
		const previous = items[toIndex - 1];
		const path = previous ? [...previous.parents, previous] : [];
		row.parents = path.slice(0, toDepth - 1);
		row.prevent = path[toDepth - 1] ?? null;
		row.next = row.prevent ? row.prevent.next : items[toIndex]?.depth === toDepth ? items[toIndex] : null;
		if (row.prevent) row.prevent.next = row;
		if (row.next) row.next.prevent = row;
		if (row.parent) {
			const siblings = row.parent.children;
			siblings.splice(siblings.indexOf(row.prevent) + 1, 0, row);
		}

		row.depth = toDepth;
		for (const child of branch.slice(1)) {
			const parent = child.parent;
			child.parents = [...parent.parents, parent];
			child.depth = parent.depth + 1;
		}
		items.splice(toIndex, 0, ...branch);
		items.forEach((item, index) => { item.index = index; });
		this.items = items;
	}
}

export function buildRows(items, config) {
	return new Tree(items, config).items;
}

/** Resolve a drop relative to a row, or append at root when targetId is null. */
export function resolveDrop(rows, targetId, position = 'inside') {
	if (targetId === null) {
		return position === 'inside' ? { target: null, position, parent: null, index: rows.length, depth: 1 } : null;
	}
	const target = rows.find(row => row.id === targetId);
	if (!target || !['before', 'inside', 'after'].includes(position)) return null;
	return {
		target, position,
		parent: position === 'inside' ? target : target.parent,
		index: position === 'before' ? target.index : target.end,
		depth: target.depth + (position === 'inside' ? 1 : 0),
	};
}

/** Plan an immutable whole-branch move; reject cycles and unchanged placements. Paths remain server-owned. */
export function planMove(rows, sourceId, destination, depthParam = 'depth') {
	const source = rows.find(row => row.id === sourceId);
	if (!source || !destination) return null;
	const { index, depth, target } = destination;
	const end = source.end;
	if (target && target.index >= source.index && target.index < end) return null;
	const count = end - source.index;
	const toIndex = index >= end ? index - count : index;
	if (toIndex === source.index && depth === source.depth) return null;
	const branch = rows.slice(source.index, end);
	const items = rows.map(row => row.item);
	items.splice(source.index, count);
	items.splice(toIndex, 0, ...branch.map(row => ({ ...row.item, [depthParam]: row.depth + depth - source.depth })));
	return { ...destination, source, branch, toIndex, items };
}
