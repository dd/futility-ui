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
	 * Method to move branch.
	 *
	 * @param {integer} fromIndex - index of first moved item (from 0)
	 * @param {integer} toIndex   - target index (from 0 in current list)
	 * @param {integer} toDepth   - target depth (from 1)
	 * @param {integer} count     - count of moved items
	 */
	move(fromIndex, toIndex, toDepth, count) {
		const movedRow = this.items[fromIndex];
		const fromDepth = movedRow.depth;

		if (fromIndex === toIndex && fromDepth === toDepth) {
			// pass if dragged on dragged elements
			return;
		}

		const newTree = [ ...this.items ];


		// MOVE //
		// move by index
		if (fromIndex !== toIndex) {
			const branch = newTree.splice(fromIndex, count);
			newTree.splice(toIndex, 0, ...branch);
		}

		// move depth
		for (let index = 0; index < count; index += 1) {
			newTree[toIndex + index].depth = newTree[toIndex + index].depth - fromDepth + toDepth;
		}
		// END OF MOVE //


		// REMOVE FROM OLD PLACE //
		// remove from parent
		if (movedRow.parent) {
			const index = movedRow.parent.childs.indexOf(movedRow);
			movedRow.parent.childs = [
				...movedRow.parent.childs.slice(0, index),
				...movedRow.parent.childs.slice(index + 1),
			];
		}

		// remove from neighbors
		if (movedRow.next && movedRow.prevent) {
			movedRow.next.prevent = movedRow.prevent;
			movedRow.prevent.next = movedRow.next;
		} else if (movedRow.next) {
			movedRow.next.prevent = null;
		} else if (movedRow.prevent) {
			movedRow.prevent.next = null;
		}
		// END OF REMOVE FROM OLD PLACE //


		// INSERT TO NEW PLACE //
		// insert to parent
		if (toDepth !== 1) {
			if (toDepth > newTree[toIndex - 1].depth) {
				movedRow.parents = [ ...newTree[toIndex - 1].parents, newTree[toIndex - 1] ];
			} else {
				movedRow.parents = newTree[toIndex - 1].parents.slice(0, toDepth - 1);
			}

		} else {
			movedRow.parents = [];
		}

		// update parents in childs
		for (let index = 1; index < count; index += 1) {
			newTree[toIndex + index].parents = [
				...newTree[toIndex + index].parent.parents,
				newTree[toIndex + index].parent,
			];
		}

		// insert to neighbors
		movedRow.prevent = null;
		movedRow.next = null;

		// search through prevent
		if (toIndex > 0) {
			for (let index = toIndex - 1; index >= 0; index -= 1) {
				const preventRow = newTree[index];

				if (movedRow.parent === preventRow.parent && movedRow.depth === preventRow.depth) {
					movedRow.prevent = preventRow;
					if (preventRow.next) {
						// to disable iteration for search next
						movedRow.next = preventRow.next;
						preventRow.next.prevent = movedRow;
					}
					preventRow.next = movedRow;
					break;
				} else if (preventRow.depth < movedRow.depth) {
					break;
				}
			}
		}

		// search through next
		if (toIndex < newTree.length - count && !movedRow.next) {
			for (let index = toIndex + count; index < newTree.length; index += 1) {
				if (movedRow.parent === newTree[index].parent && movedRow.depth === newTree[index].depth) {
					movedRow.next = newTree[index];
					newTree[index].prevent = movedRow;
					break;
				}
			}
		}
		// END OF INSERT TO NEW PLACE //

		if (movedRow.parent) {
			const siblings = movedRow.parent.childs;
			siblings.splice(movedRow.prevent ? siblings.indexOf(movedRow.prevent) + 1 : 0, 0, movedRow);
		}
		newTree.forEach((row, index) => { row.index = index; });
		this.items = newTree;
	}

	/**
	 * Return real position for row.
	 *
	 * When moving, the row can be transferred to a position in which in reality it cannot exist.
	 * This method will return the position (index) in which it should be after the end of the move.
	 *
	 * @param {number} row index
	 */
	getRealPosition(index) {
		const row = this.items[index];
		const previous = row.prevent;
		if (!previous) return index;
		return previous.index + previous.allChildCount + 1;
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
	if (target && target.index >= source.index && target.index < source.end) return null;
	const count = source.end - source.index;
	const toIndex = index >= source.end ? index - count : index;
	if (toIndex === source.index && depth === source.depth) return null;
	const branch = rows.slice(source.index, source.end);
	const items = rows.map(row => row.item);
	items.splice(source.index, count);
	items.splice(toIndex, 0, ...branch.map(row => ({ ...row.item, [depthParam]: row.depth + depth - source.depth })));
	return { ...destination, source, branch, toIndex, items };
}
