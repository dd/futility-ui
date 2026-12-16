import { computed, ref, shallowRef, watch } from 'vue';
import { Tree, planMove, resolveDrop } from './tree.js';

/** Manage native and programmatic drag sessions, drop validation, and the insertion preview. */
export function useTreeDrag({ props, emit, rows, treeError, isExpanded }) {
	const drag = shallowRef(null);
	const statusKey = ref(null);
	let blockedDragBody;
	const draggedTmp = ref(null);
	const preparedId = ref(null);
	const dragList = computed(() => {
		if (preparedId.value === null) return [];
		const source = rows.value.find(row => row.id === preparedId.value);
		return source ? rows.value.slice(source.index, source.end).filter(row => row.parents.every(isExpanded)) : [];
	});
	let lastDragPoint;
	const destination = computed(() => drag.value?.destination);
	const movePreview = computed(() => destination.value?.kind === 'internal' ? destination.value : null);
	const previewAncestors = computed(() => {
		const parent = movePreview.value?.parent;
		return new Set(parent ? [...parent.parents, parent].map(row => row.id) : []);
	});
	const actualTree = ref(null);
	const nativePreview = ref(false);
	const dragCurrentPosition = ref(null);
	const dragCount = ref(0);
	const displayRows = computed(() => actualTree.value?.items ?? rows.value);
	const availableDepth = computed(() => (displayRows.value[dragCurrentPosition.value - 1]?.depth ?? 0) + 1);

	const transferBlocked = computed(() => props.disabled || props.busy || treeError.value !== null);
	const isDraggable = row => !transferBlocked.value && props.canDrag(row) === true;

	// A shallow placeholder can split a sibling's subtree. Point to the actual
	// insertion boundary, ending on a visible row even when the tail is collapsed.
	const guide = computed(() => {
		const move = movePreview.value;
		const start = dragCurrentPosition.value;
		if (!nativePreview.value || !move || move.toIndex <= start) return null;
		const last = displayRows.value[move.toIndex + move.branch.length - 1];
		const end = last.parents.find(parent => !isExpanded(parent))?.index ?? last.index;
		if (end < start + move.branch.length) return null;
		return { start, end, column: Math.max(1, move.depth - 1), root: move.depth === 1 };
	});

	function guideClass(index, column) {
		const line = guide.value;
		if (!line || column !== line.column || index < line.start || index > line.end) return null;
		if (index === line.start) return 'line-from-present';
		if (index === line.end) return line.root ? 'line-to-here-present' : 'line-to-present';
		return 'line-pass-present';
	}

	function clearPreparedDrag() {
		preparedId.value = null;
		blockedDragBody = null;
		if (typeof document !== 'undefined') document.removeEventListener('mouseup', clearPreparedDrag, true);
	}

	function rememberRowDragOrigin(event, row) {
		clearPreparedDrag();
		const source = event.target.closest?.('[draggable="true"]');
		if (event.button !== 0 || !source || !event.currentTarget.contains(source) || !isDraggable(row)) return;
		if (!props.dragHandle) {
			if (!source.classList.contains('fui-mptree-row-body')) return;
			const interactive = event.target.closest?.('button, a[href], input, select, textarea, label, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"]');
			if (interactive && source.contains(interactive)) blockedDragBody = source;
		}
		if (!blockedDragBody) preparedId.value = row.id;
		document.addEventListener('mouseup', clearPreparedDrag, true);
	}

	function onRowDragStart(event, row) {
		if (props.dragHandle || blockedDragBody === event.currentTarget) {
			event.preventDefault();
			return;
		}
		event.stopPropagation();
		startDrag(row.id, event);
	}

	function updateDrag(value) {
		drag.value = value;
		emit('drag-change', value);
	}

	/** Clear previews and global listeners, including when a native drag ends outside the tree. */
	function endDrag() {
		lastDragPoint = undefined;
		actualTree.value = null;
		nativePreview.value = false;
		clearPreparedDrag();
		dragCurrentPosition.value = null;
		dragCount.value = 0;
		if (typeof document !== 'undefined') {
			document.removeEventListener('dragend', endDrag);
			document.removeEventListener('drop', endDrag);
			document.removeEventListener('keydown', onDocumentKeydown);
		}
		if (drag.value) updateDrag(null);
	}
	function onDocumentKeydown(event) { if (event.key === 'Escape') endDrag(); }
	function beginDrag(value, event) {
		endDrag();
		if (value.kind === 'internal' && event?.dataTransfer) preparedId.value = value.sourceId;
		updateDrag(value);
		if (event?.dataTransfer) {
			event.dataTransfer.effectAllowed = value.kind === 'internal' ? 'move' : 'copy';
			event.dataTransfer.setData('application/x-futility-tree', value.kind);
		}
		if (typeof document !== 'undefined') {
			document.addEventListener('dragend', endDrag);
			document.addEventListener('drop', endDrag);
			document.addEventListener('keydown', onDocumentKeydown);
		}
		return true;
	}

	/** Begin moving a branch, optionally from a native dragstart event. */
	function startDrag(sourceId, event) {
		const row = rows.value.find(row => row.id === sourceId);
		if (!row || !isDraggable(row)) {
			event?.preventDefault();
			return false;
		}
		beginDrag({ kind: 'internal', sourceId, destination: null }, event);
		actualTree.value = new Tree(props.items, props);
		dragCurrentPosition.value = row.index;
		dragCount.value = row.end - row.index;
		if (draggedTmp.value) event?.dataTransfer?.setDragImage(draggedTmp.value, 0, 0);
		return true;
	}

	/** Register arbitrary external data, such as a product, without inserting it into the tree. */
	function beginExternalDrag(payload, event) {
		if (transferBlocked.value) {
			event?.preventDefault();
			return false;
		}
		return beginDrag({ kind: 'external', payload, destination: null }, event);
	}

	function getDrop(targetId, position, event) {
		const current = drag.value;
		if (!current || transferBlocked.value) return null;
		const destination = resolveDrop(rows.value, targetId, position);
		if (!destination) return null;
		let context;
		if (current.kind === 'internal') {
			const move = planMove(rows.value, current.sourceId, destination, props.depthParam);
			if (!move || !isDraggable(move.source)) return null;
			context = { ...move, kind: 'internal', event };
		} else {
			context = { ...destination, kind: 'external', payload: current.payload, event };
		}
		return props.canDrop(context) === true ? context : null;
	}

	/** Preview a valid destination; null targets append at the root. */
	function previewDrop(targetId, position = 'inside', event) {
		const context = getDrop(targetId, position, event);
		if (drag.value?.kind === 'internal') {
			actualTree.value = new Tree(props.items, props);
			nativePreview.value = false;
			dragCurrentPosition.value = actualTree.value.items.find(row => row.id === drag.value.sourceId).index;
			if (context) {
				actualTree.value.move(dragCurrentPosition.value, context.toIndex, context.depth, dragCount.value);
				dragCurrentPosition.value = context.toIndex;
			}
		}
		if (drag.value) updateDrag({ ...drag.value, destination: context });
		return context;
	}

	/** Revalidate and request a drop. The owner applies or persists the resulting change. */
	function commitDrop(targetId, position = 'inside', event) {
		const context = getDrop(targetId, position, event);
		endDrag();
		if (!context) return false;
		statusKey.value = context.kind === 'internal' ? 'branchMoveRequested' : 'externalDropRequested';
		emit(context.kind === 'internal' ? 'move' : 'external-drop', context);
		return true;
	}

	function pointerPosition(event) {
		const box = event.currentTarget.getBoundingClientRect();
		const ratio = (event.clientY - box.top) / box.height;
		return ratio < 0.25 ? 'before' : ratio > 0.75 ? 'after' : 'inside';
	}

	// The placeholder follows the pointer. The drop may land after a sibling's entire subtree.
	function dragEnter(index, requestedDepth, event) {
		const tree = actualTree.value;
		const position = Math.min(tree.items.length - dragCount.value, index);
		const from = dragCurrentPosition.value;
		const previousIndex = position > from ? position - 1 + dragCount.value : position - 1;
		const depth = Math.max(1, Math.min(requestedDepth, (tree.items[previousIndex]?.depth ?? 0) + 1));
		if (nativePreview.value && position === from && depth === tree.items[from].depth) return;
		tree.move(from, position, depth, dragCount.value);
		dragCurrentPosition.value = position;
		nativePreview.value = true;
		const row = tree.items[position];
		const target = row.prevent ?? row.next ?? row.parent;
		const placement = row.prevent ? 'after' : row.next ? 'before' : 'inside';
		const context = getDrop(target?.id ?? null, placement, event);
		updateDrag({ ...drag.value, destination: context });
	}

	function onDragOver(event, row) {
		const current = drag.value;
		if (!current) return;
		if (current.kind === 'internal') {
			const lane = event.target.closest?.('[data-drop-depth]');
			const depth = lane ? Number(lane.dataset.dropDepth) : row.depth;
			if (lastDragPoint?.x !== event.clientX || lastDragPoint?.y !== event.clientY) {
				dragEnter(row.index, depth, event);
				lastDragPoint = { x: event.clientX, y: event.clientY };
			}
		} else {
			previewDrop(row.id, pointerPosition(event), event);
			lastDragPoint = undefined;
		}
		const context = drag.value?.destination;
		// A phantom may need a horizontal depth change before it has a valid destination.
		if (context || current.kind === 'internal') event.preventDefault();
		if (event.dataTransfer) event.dataTransfer.dropEffect = context ? context.kind === 'internal' ? 'move' : 'copy' : 'none';
	}

	function onDrop(event, row) {
		if (!drag.value) return;
		event.preventDefault();
		if (drag.value.kind === 'internal') {
			const preview = movePreview.value;
			if (preview) commitDrop(preview.target?.id ?? null, preview.position, event);
			else endDrag();
			return;
		}
		commitDrop(row.id, pointerPosition(event), event);
	}

	function onDragLeave(event) {
		const root = event.currentTarget;
		const next = event.relatedTarget ?? root.ownerDocument.elementFromPoint(event.clientX, event.clientY);
		if (root.contains(next)) return;
		lastDragPoint = undefined;
		if (drag.value?.kind === 'internal') previewDrop(drag.value.sourceId);
		else if (drag.value?.destination) updateDrag({ ...drag.value, destination: null });
	}

	// A server refresh invalidates a drag based on the previous tree snapshot.
	watch(() => [props.items, props.idParam, props.pathParam, props.depthParam, props.disabled, props.busy], endDrag, { deep: true, flush: 'sync' });

	return {
		drag,
		statusKey,
		draggedTmp,
		dragList,
		destination,
		movePreview,
		previewAncestors,
		displayRows,
		nativePreview,
		dragCurrentPosition,
		availableDepth,
		guide,
		guideClass,
		isDraggable,
		rememberRowDragOrigin,
		onRowDragStart,
		onDragOver,
		onDrop,
		onDragLeave,
		startDrag,
		beginExternalDrag,
		previewDrop,
		commitDrop,
		endDrag,
	};
}
