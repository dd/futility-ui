import { computed, nextTick, ref, watch } from 'vue';

const modifierKeys = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };

/** Manage tree focus, navigation, and branch moves initiated from the keyboard. */
export function useTreeKeyboard({
	props, root, rows, visibleRows, isExpanded, canToggle, toggle, drag, isDraggable, startDrag, commitDrop,
}) {
	const elements = new Map();
	const focusedId = ref(null);
	const keyboardMoveId = ref(null);
	const keyboardModifiers = computed(() => props.keyboardMove === true ? ['Alt'] : props.keyboardMove || []);

	const activeId = computed(() => visibleRows.value.some(row => row.id === focusedId.value) ? focusedId.value : visibleRows.value[0]?.id);

	const keyboardMoveSource = computed(() => {
		if (keyboardMoveId.value === null) return null;
		const row = rows.value.find(row => row.id === keyboardMoveId.value);
		return row && keyboardModifiers.value.length && !drag.value && isDraggable(row) ? row.id : null;
	});

	const getRowElement = id => elements.get(id);
	const setRowElement = (id, element) => element ? elements.set(id, element) : elements.delete(id);
	const onRowFocus = id => { focusedId.value = id; };

	function focusRow(row) {
		if (row) elements.get(row.id)?.focus();
	}

	function focusAtLevel(level) {
		const activeElement = root.value?.ownerDocument.activeElement;
		const focused = visibleRows.value.find(row => elements.get(row.id)?.contains(activeElement));
		if (focused?.depth > level) focusRow(focused.parents[level - 1]);
	}

	function onKeydown(event, row) {
		if (event.target !== event.currentTarget || props.disabled) return;
		if (!props.dragHandle && onMoveKeydown(event, row)) return;
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const index = visibleRows.value.indexOf(row);
		switch (event.key) {
			case 'ArrowDown': focusRow(visibleRows.value[index + 1]); break;
			case 'ArrowUp': focusRow(visibleRows.value[index - 1]); break;
			case 'Home': focusRow(visibleRows.value[0]); break;
			case 'End': focusRow(visibleRows.value.at(-1)); break;
			case 'ArrowRight':
				if (!isExpanded(row)) toggle(row.id);
				else focusRow(row.children[0]);
				break;
			case 'ArrowLeft':
				if (canToggle(row) && isExpanded(row)) toggle(row.id);
				else focusRow(row.parent);
				break;
			default: return;
		}
		event.preventDefault();
	}

	function matchesKeyboardMove(event) {
		const required = keyboardModifiers.value;
		return required.length > 0 && Object.entries(modifierKeys).every(([key, flag]) => event[flag] === required.includes(key));
	}

	// The same move shortcuts work on the active row or its handle.
	function onMoveKeydown(event, row) {
		if (!matchesKeyboardMove(event) || !isDraggable(row)) {
			clearKeyboardMove();
			return false;
		}
		if (keyboardModifiers.value.includes(event.key)) {
			event.preventDefault();
			keyboardMoveId.value = row.id;
			window.addEventListener('blur', clearKeyboardMove);
			return true;
		}
		if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return false;
		event.preventDefault();
		event.stopPropagation();
		const target = event.key === 'ArrowDown' ? row.next : event.key === 'ArrowLeft' ? row.parent : row.prevent;
		const position = event.key === 'ArrowUp' ? 'before' : event.key === 'ArrowRight' ? 'inside' : 'after';
		if (target && startDrag(row.id) && commitDrop(target.id, position)) {
			// Reordering a keyed DOM node can blur it. Respect any focus set by the owner.
			const control = event.currentTarget;
			nextTick(() => {
				const doc = control.ownerDocument;
				if (!root.value || doc.activeElement !== doc.body) return;
				if (control.isConnected && !control.disabled) control.focus();
				else focusRow(visibleRows.value.find(item => item.id === target.id));
			});
		}
		return true;
	}

	function onKeyup(event) {
		if (!matchesKeyboardMove(event)) clearKeyboardMove();
	}

	function clearKeyboardMove() {
		if (keyboardMoveId.value === null) return;
		keyboardMoveId.value = null;
		window.removeEventListener('blur', clearKeyboardMove);
	}

	watch(() => [props.keyboardMove, props.dragHandle, props.busy, props.disabled], clearKeyboardMove, { deep: true });

	return {
		activeId,
		onRowFocus,
		keyboardMoveSource,
		getRowElement,
		setRowElement,
		focusAtLevel,
		onKeydown,
		onMoveKeydown,
		onKeyup,
		clearKeyboardMove,
	};
}
