<template>
	<div ref="root" class="fui-mptree" :style="{ '--tree-drag-width': dragWidth }"
		@keydown.esc="cancelInteraction" @keyup="onKeyup" @focusout="clearKeyboardMove" @dragleave="onDragLeave" @copy="copyRows"
	>
		<div v-if="treeError" class="fui-mptree-error" role="alert">
			<slot name="invalid" :message="treeError.message">
				<strong>Invalid tree data</strong>
				<div>{{ treeError.message }}</div>
			</slot>
		</div>
		<div v-else class="fui-mpt-wrapper" :class="{ 'drag-started': drag?.kind === 'internal' || keyboardMoveSource !== null }" role="tree" :aria-label="ariaLabel" :aria-disabled="disabled || undefined" :aria-busy="busy || undefined">
			<div
				v-for="row in visibleRows"
				:key="row.id"
				:ref="element => setRowElement(row.id, element)"
				role="treeitem"
				:aria-label="String(row.item[labelParam] ?? row.id)"
				:aria-level="row.depth"
				:aria-posinset="siblings(row).indexOf(row) + 1"
				:aria-setsize="siblings(row).length"
				:aria-expanded="collapsible && row.children.length ? isExpanded(row) : undefined"
				:tabindex="activeId === row.id ? 0 : -1"
				class="fui-mpt-row-wrapper"
				:class="{ 'is-keyboard-move': isKeyboardMoveRow(row), 'dragged': isDragPlaceholder(row), 'dragged-top': isDragging(row) && row.id === drag.sourceId, 'is-dragging': isDragging(row), 'is-drop-inside': isExternalTarget(row, 'inside'), 'is-drop-before': isExternalTarget(row, 'before'), 'is-drop-after': isExternalTarget(row, 'after'), 'is-move-preview': isMovePreview(row) }"
				@mousedown.capture="rememberRowDragOrigin($event, row)" @mouseup="preparedId = null"
				@focus="focusedId = row.id"
				@keydown="onKeydown($event, row)"
				@dragenter.stop="onDragOver($event, row)"
				@dragover.stop="onDragOver($event, row)"
				@drop.stop="onDrop($event, row)"
			>
				<span
					v-for="parentRow in row.parents.slice(1)"
					:key="`${row.id}-p${parentRow.id}`"

					:class="[
						'fui-mpt-row-line',
						{
							'line-pass': parentRow.next,
							'line-pass-present': getIsLinePassPresentParent(row.index, parentRow.depth),
							'line-to-here-present': getIsLineToPresentHereParent(row.index, parentRow.depth),
							'line-to-present': getIsLineToPresentParent(row.index, parentRow.depth),
						},
					]"
					:data-drop-depth="parentRow.depth" aria-hidden="true"
				>
					<span class="fui-mpt-row-line_extra" />
					<span class="fui-mpt-row-arrow" />
				</span>

				<span
					v-if="row.depth !== 1"

					:class="[
						'fui-mpt-row-line',
						{
							'line-pass_and_here': row.next,
							'line-end': !row.next,
							'line-from-present': getIsLinefromPresentPrev(row.index),
							'line-pass-present': getIsLinePassPresentPrev(row.index, row.depth),
							'line-to-here-present': getIsLineToPresentHerePrev(row.index, row.depth),
							'line-to-present': getIsLineToPresentPrev(row.index, row.depth),
						},
					]"
					:data-drop-depth="row.depth - 1" aria-hidden="true"
				>
					<span class="fui-mpt-row-line_extra" />
					<span class="fui-mpt-row-arrow" />
				</span>

				<div
					class="fui-mptree-row-body"
					:draggable="!dragHandle && isDraggable(row)"
					@dragstart.self="onRowDragStart($event, row)"
					@dragend.self="endDrag"
				>
					<button
						v-if="collapsible && showToggle && row.children.length" type="button" class="fui-mptree-toggle" tabindex="-1"
						:aria-label="isExpanded(row) ? 'Collapse branch' : 'Expand branch'"
						:disabled="disabled" @click="toggle(row.id)"
					>
						<FIcon name="caret_down_solid" :class="{ 'fui-mptree-caret-collapsed': !isExpanded(row) }" />
					</button>
					<div class="fui-mptree-content fui-mpt-row-item">
						<slot name="row" v-bind="rowContext(row)">
							<component :is="rowComponent" v-if="rowComponent" v-bind="rowContext(row)" />
							<span v-else class="fui-mptree-label">{{ row.item[labelParam] ?? row.id }}</span>
						</slot>
					</div>
				</div>
				<slot v-if="dragHandle === true" name="drag-handle" :row="row" :bindings="dragHandleBindings(row)">
					<button type="button" class="fui-mptree-handle" v-bind="dragHandleBindings(row)"><span class="fui-mptree-grip" aria-hidden="true" /></button>
				</slot>
				<div
					v-if="nativePreview && row.index === dragCurrentPosition"

					class="drag-target_depth-wrapper"
				>
					<span
						v-for="depth of getAvailableDepth(row.index)"
						:key="`depth-${depth}`"

						class="drag-target_depth"
						:data-drop-depth="depth"
					>
					</span>
				</div>
			</div>
		</div>
		<div v-if="dragList.length" aria-hidden="true" inert ref="draggedTmp" class="fui-mpt-wrapper draggedTmp fui-mptree-drag-image" >
			<div
				v-for="row in dragList"
				:key="`tmp-${row.id}`"

				class="fui-mpt-row-wrapper"
			>
				<span
					v-for="parentRow in row.parents.slice(dragList[0].depth)"
					:key="`tmp-${row.id}-${parentRow.id}`"

					class="fui-mpt-row-line"
					:class="{
						'line-pass': parentRow.next,
					}"
				/>
				<span
					v-if="row.depth !== dragList[0].depth"

					class="fui-mpt-row-line"
					:class="{
						'line-pass_and_here': row.next,
						'line-end': !row.next,
					}"
				>
					<span class="fui-mpt-row-line_extra" />
				</span>

				<div class="fui-mptree-content fui-mpt-row-item">
					<slot name="tmp-row" :row="row" :item="row.item">
						<slot name="row" v-bind="rowContext(row)">
							<component :is="rowComponent" v-if="rowComponent" v-bind="rowContext(row)" />
							<span v-else class="fui-mptree-label">{{ row.item[labelParam] ?? row.id }}</span>
						</slot>
					</slot>
				</div>
			</div>
		</div>
		<div v-if="!treeError && (busy || !rows.length)" class="fui-mptree-footer">
			<span v-if="busy" class="fui-mptree-busy" aria-hidden="true">Saving changes… <FLoader hide-track /></span>
			<slot v-else name="empty">
				<span class="fui-mptree-empty">
					<span class="fui-mptree-empty-mark" aria-hidden="true" />
					<span>No items</span>
				</span>
			</slot>
		</div>
		<span class="fui-mptree-status" role="status" aria-live="polite">{{ busy ? 'Saving changes.' : status }}</span>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import FIcon from '../FIcon/index.vue';
import FLoader from '../FLoader/index.vue';
import { InvalidTreeError, Tree, buildRows, planMove, resolveDrop } from './tree.js';

const modifierKeys = { Alt: 'altKey', Control: 'ctrlKey', Meta: 'metaKey', Shift: 'shiftKey' };

defineOptions({ name: 'FMpTree' });
const props = defineProps({
	/** Полный плоский список в порядке обхода дерева. Глубина корней равна 1. Приложение применяет запросы на перенос. */
	items: { type: Array, default: () => [] },
	/** Поле с уникальным строковым или конечным числовым ID. */
	idParam: { type: String, default: 'id' },
	/** Поле с исходным путём узла, доступным в метаданных строки. Путь вычисляется на сервере. */
	pathParam: { type: String, default: 'path' },
	/** Поле с целочисленной глубиной узла. У корней глубина равна 1. */
	depthParam: { type: String, default: 'depth' },
	/** Поле для подписи по умолчанию и доступного имени строки. Если поле отсутствует, используется ID. */
	labelParam: { type: String, default: 'label' },
	/** Доступное имя дерева. */
	ariaLabel: { type: String, default: 'Tree editor' },
	/** Компонент для содержимого строки. Слот row имеет приоритет. */
	rowComponent: { type: [Object, Function], default: null },
	/** Блокирует встроенную навигацию, сворачивание и перенос. */
	disabled: Boolean,
	/** Показывает индикатор сохранения и блокирует перенос веток и внешний сброс. Навигация и сворачивание остаются доступны. */
	busy: Boolean,
	/** Включает сворачивание веток. При отключении все ветки раскрываются, а состояние сворачивания сбрасывается. */
	collapsible: Boolean,
	/** Показывает встроенные кнопки при включённом collapsible. Кастомные кнопки и клавиатура работают и при скрытых кнопках. */
	showToggle: { type: Boolean, default: true },
	/** При false перенос начинается с содержимого строки, при true используется отдельная ручка. В режиме custom привяжите dragBindings к элементу внутри строки. */
	dragHandle: { type: [Boolean, String], default: false, validator: value => typeof value === 'boolean' || value === 'custom' },
	/** Включает перенос через Alt и стрелки. Передайте false для отключения или массив модификаторов для своего сочетания. */
	keyboardMove: {
		type: [Boolean, Array],
		default: true,
		validator: value => typeof value === 'boolean' || Array.isArray(value) &&
			value.length > 0 && value.every(key => ['Alt', 'Control', 'Meta', 'Shift'].includes(key)),
	},
	/** Синхронная проверка источника. Верните true, чтобы разрешить перенос всей ветки. */
	canDrag: { type: Function, default: () => true },
	/** Синхронная проверка цели при предпросмотре и сбросе ветки или внешних данных. */
	canDrop: { type: Function, default: () => true },
});
const emit = defineEmits(['move', 'external-drop', 'drag-change']);
const root = ref(null);
const dragWidth = ref(null);
const treeState = computed(() => {
	try {
		return { rows: buildRows(props.items, props), error: null };
	} catch (error) {
		if (!(error instanceof InvalidTreeError)) throw error;
		return { rows: [], error };
	}
});
const rows = computed(() => treeState.value.rows);
const treeError = computed(() => treeState.value.error);
const collapsed = ref(new Set());
const focusedId = ref(null);
const keyboardMoveId = ref(null);
const keyboardModifiers = computed(() => props.keyboardMove === true ? ['Alt'] : props.keyboardMove || []);
const drag = shallowRef(null);
const status = ref('');
const elements = new Map();
let blockedDragBody;
const draggedTmp = ref(null);
const preparedId = ref(null);
const dragList = computed(() => {
	const source = rows.value.find(row => row.id === (drag.value?.sourceId ?? preparedId.value));
	return source ? rows.value.slice(source.index, source.end).filter(row => row.parents.every(isExpanded)) : [];
});
let lastDragPoint;
const destination = computed(() => drag.value?.destination);
const movePreview = computed(() => destination.value?.kind === 'internal' ? destination.value : null);
const previewParentId = computed(() => movePreview.value?.position === 'inside' ? movePreview.value.target?.id : undefined);
const actualTree = ref(null);
const nativePreview = ref(false);
const dragCurrentPosition = ref(null);
const dragNewPosition = ref(null);
const dragNewDepth = ref(null);
const dragCount = ref(0);
const displayRows = computed(() => actualTree.value?.items ?? rows.value);
/** A sign that the new position is larger than the current one. */
const isNewPositionGTCurrent = computed(() => dragCurrentPosition.value < dragNewPosition.value);

/** The position to which you want to show the movement. */
const presentNewPosition = computed(() => dragNewPosition.value + dragCount.value - 1);

/** Returns flag - new position is root or not. */
const isDragNewPositionRoot = computed(() => dragNewDepth.value === 1);

const getIsLinePassPresentParent = (index, parentDepth) => {
	return isNewPositionGTCurrent.value
		&& index > dragCurrentPosition.value
		&& index < presentNewPosition.value
		&& (
			parentDepth === dragNewDepth.value
			|| (
				parentDepth === dragNewDepth.value + 1
				&& isDragNewPositionRoot.value
			)
		)
	;
};

/**
 * Returns a flag whether to display the highlighted path to present here as root (for parent block)
 */
const getIsLineToPresentHereParent = (index, parentDepth) => {
	return isNewPositionGTCurrent.value
		&& index === presentNewPosition.value
		&& parentDepth === dragNewDepth.value + 1
		&& isDragNewPositionRoot.value
	;
};

/**
 * Returns a flag whether to display the highlighted path to present here (for parent block)
 */
const getIsLineToPresentParent = (index, parentDepth) => {
	return isNewPositionGTCurrent.value
		&& index === presentNewPosition.value
		&& parentDepth === dragNewDepth.value
		&& !isDragNewPositionRoot.value
	;
};

const getIsLinefromPresentPrev = (index) => {
	return isNewPositionGTCurrent.value && index === dragCurrentPosition.value;
};

/**
 * Returns a flag whether to display the highlighted path passing by (for prev block)
 */
const getIsLinePassPresentPrev = (index, rowDepth) => {
	return isNewPositionGTCurrent.value
		&& index > dragCurrentPosition.value
		&& index <= presentNewPosition.value
		&& rowDepth === dragNewDepth.value + 1
		&& isDragNewPositionRoot.value
	;
};

/**
 * Returns a flag whether to display the highlighted path to present here as root (for prev block)
 */
const getIsLineToPresentHerePrev = (index, rowDepth) => {
	return isNewPositionGTCurrent.value
		&& index === presentNewPosition.value
		&& rowDepth === 2
		&& isDragNewPositionRoot.value
	;
};

/**
 * Returns a flag whether to display the highlighted path to present (for prev block)
 */
const getIsLineToPresentPrev = (index, rowDepth) => {
	return isNewPositionGTCurrent.value
		&& index === presentNewPosition.value
		&& rowDepth === dragNewDepth.value
		&& !isDragNewPositionRoot.value
	;
};

/** Return available depth placement count */
const getAvailableDepth = (index) => {
	if (index === 0) {
		return 1;
	}

	return displayRows.value[index - 1].depth + 1;
};

const visibleRows = computed(() => displayRows.value.filter(row => row.parents.every(isExpanded)));
const activeId = computed(() => visibleRows.value.some(row => row.id === focusedId.value) ? focusedId.value : visibleRows.value[0]?.id);
const roots = computed(() => displayRows.value.filter(row => !row.parent));
const siblings = row => row.parent?.children ?? roots.value;
const transferBlocked = computed(() => props.disabled || props.busy || treeError.value !== null);
const isDraggable = row => !transferBlocked.value && props.canDrag(row) === true;
const keyboardMoveSource = computed(() => {
	const row = rows.value.find(row => row.id === keyboardMoveId.value);
	return row && keyboardModifiers.value.length && !drag.value && isDraggable(row) ? row.id : null;
});
const isKeyboardMoveRow = row => row.id === keyboardMoveSource.value || row.parents.some(parent => parent.id === keyboardMoveSource.value);
const isDragging = row => drag.value?.kind === 'internal' && (row.id === drag.value.sourceId || row.parents.some(parent => parent.id === drag.value.sourceId));
const isDragPlaceholder = row => isDragging(row) || isKeyboardMoveRow(row);
const isMovePreview = row => movePreview.value !== null && isDragging(row);
const isExternalTarget = (row, position) => destination.value?.kind === 'external' && destination.value.target?.id === row.id && destination.value.position === position;
function isExpanded(row) {
	return !props.collapsible || row.id === previewParentId.value || !collapsed.value.has(row.id);
}
const canToggle = row => props.collapsible && !props.disabled && row.children.length > 0;
const rowContext = row => ({ row, item: row.item, dragBindings: dragHandleBindings(row), expanded: isExpanded(row), canToggle: canToggle(row), dragging: isDragging(row), dropPosition: drag.value?.destination?.target?.id === row.id ? drag.value.destination.position : null, toggle: () => toggle(row.id) });
const setRowElement = (id, element) => element ? elements.set(id, element) : elements.delete(id);

function copyRows(event) {
	if (!event.clipboardData || event.defaultPrevented ||
		event.target.closest?.('input, textarea, [contenteditable]:not([contenteditable="false"])')) return;
	const selection = event.currentTarget.ownerDocument.getSelection();
	if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return;
	const range = selection.getRangeAt(0);
	if (!event.currentTarget.contains(range.commonAncestorContainer)) return;

	const lines = [];
	for (const row of visibleRows.value) {
		const content = elements.get(row.id)?.querySelector('.fui-mptree-content');
		if (!content || !range.intersectsNode(content)) continue;

		// Clip the selection to this row so partial selections copy exactly the selected label text.
		const selected = event.currentTarget.ownerDocument.createRange();
		selected.selectNodeContents(content);
		if (range.compareBoundaryPoints(Range.START_TO_START, selected) > 0) {
			selected.setStart(range.startContainer, range.startOffset);
		}
		if (range.compareBoundaryPoints(Range.END_TO_END, selected) < 0) {
			selected.setEnd(range.endContainer, range.endOffset);
		}
		const label = selected.toString().trim().replace(/\s+/g, ' ');
		if (!label) continue;

		const indent = row.parents.slice(1).map(parent => parent.next ? '│' : ' ').join('');
		const connector = row.parent ? row.next ? '├' : '└' : '';
		lines.push(indent + connector + label);
	}
	if (lines.length < 2) return;
	event.clipboardData.setData('text/plain', lines.join('\n'));
	event.preventDefault();
}

function toggle(id) {
	const row = rows.value.find(row => row.id === id);
	if (!row || !canToggle(row)) return;
	const next = new Set(collapsed.value);
	if (next.has(id)) next.delete(id);
	else next.add(id);
	collapsed.value = next;
}

/** Keep nodes through the specified level visible and collapse branches from that level down. */
function collapseAll(level = 1) {
	if (!props.collapsible || props.disabled || !Number.isInteger(level) || level < 1) return;
	if (drag.value) endDrag();
	const activeElement = root.value?.ownerDocument.activeElement;
	const focused = visibleRows.value.find(row => elements.get(row.id)?.contains(activeElement));
	if (focused?.depth > level) focusRow(focused.parents[level - 1]);
	collapsed.value = new Set(rows.value.filter(row => row.depth >= level && row.children.length).map(row => row.id));
}

function expandAll() {
	if (!props.collapsible || props.disabled) return;
	if (drag.value) endDrag();
	collapsed.value = new Set();
}

function focusRow(row) {
	if (row) elements.get(row.id)?.focus();
}

function onKeydown(event, row) {
	if (event.target !== event.currentTarget || props.disabled) return;
	if (!props.dragHandle && onMoveKeydown(event, row)) return;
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
	const group = siblings(row);
	const index = group.indexOf(row);
	const target = event.key === 'ArrowDown' ? group[index + 1] : event.key === 'ArrowLeft' ? row.parent : group[index - 1];
	const position = event.key === 'ArrowUp' ? 'before' : event.key === 'ArrowRight' ? 'inside' : 'after';
	if (target && startDrag(row.id)) commitDrop(target.id, position);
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

function cancelInteraction() {
	clearKeyboardMove();
	endDrag();
}

function dragHandleBindings(row) {
	const enabled = isDraggable(row);
	return {
		draggable: enabled,
		disabled: !enabled,
		'aria-label': `Move ${row.item[props.labelParam] ?? row.id}`,
		onDragstart(event) {
			event.stopPropagation();
			startDrag(row.id, event);
		},
		onDragend: endDrag,
		onKeydown: event => onMoveKeydown(event, row),
	};
}

function rememberRowDragOrigin(event, row) {
	const body = event.target.closest?.('.fui-mptree-row-body');
	const fromBody = body?.parentElement === event.currentTarget;
	preparedId.value = (props.dragHandle || fromBody) && isDraggable(row) ? row.id : null;
	blockedDragBody = null;
	if (props.dragHandle || !fromBody) return;
	const interactive = event.target.closest?.('button, a[href], input, select, textarea, label, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [draggable="true"]');
	if (interactive && interactive !== body && body.contains(interactive)) blockedDragBody = body;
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
	dragWidth.value = null;
	actualTree.value = null;
	nativePreview.value = false;
	preparedId.value = null;
	dragCurrentPosition.value = null;
	dragNewPosition.value = null;
	dragNewDepth.value = null;
	dragCount.value = 0;
	if (typeof document !== 'undefined') {
		document.removeEventListener('dragend', endDrag);
		document.removeEventListener('drop', onDocumentDrop);
		document.removeEventListener('keydown', onDocumentKeydown);
	}
	if (drag.value) updateDrag(null);
}
function onDocumentDrop() { endDrag(); }
function onDocumentKeydown(event) { if (event.key === 'Escape') endDrag(); }
function beginDrag(value, event) {
	endDrag();
	// Keep depth columns under the pointer while the phantom changes the tree's intrinsic width.
	if (value.kind === 'internal' && event?.dataTransfer && root.value) {
		dragWidth.value = `${root.value.offsetWidth}px`;
	}
	updateDrag(value);
	if (event?.dataTransfer) {
		event.dataTransfer.effectAllowed = value.kind === 'internal' ? 'move' : 'copy';
		event.dataTransfer.setData('application/x-futility-tree', value.kind);
	}
	if (typeof document !== 'undefined') {
		document.addEventListener('dragend', endDrag);
		document.addEventListener('drop', onDocumentDrop);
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
		dragNewPosition.value = null;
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
	status.value = context.kind === 'internal' ? 'Branch move requested.' : 'External drop requested.';
	emit(context.kind === 'internal' ? 'move' : 'external-drop', context);
	return true;
}

function pointerPosition(event) {
	const box = event.currentTarget.getBoundingClientRect();
	const ratio = (event.clientY - box.top) / box.height;
	return ratio < 0.25 ? 'before' : ratio > 0.75 ? 'after' : 'inside';
}
// The original dragEnter moves the phantom to the pointer's flat index. Its
// legal preorder position can lie beyond an entire sibling subtree.
function dragEnter(index, requestedDepth, event) {
	const tree = actualTree.value;
	const position = Math.min(tree.items.length - dragCount.value, index);
	const from = dragCurrentPosition.value;
	const previousIndex = position > from ? position - 1 + dragCount.value : position - 1;
	const depth = Math.max(1, Math.min(requestedDepth, (tree.items[previousIndex]?.depth ?? 0) + 1));
	if (nativePreview.value && position === from && depth === tree.items[from].depth) return;
	tree.move(from, position, depth, dragCount.value);
	dragCurrentPosition.value = position;
	dragNewPosition.value = tree.getRealPosition(position);
	dragNewDepth.value = depth;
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

watch(() => props.collapsible, value => {
	if (!value) collapsed.value = new Set();
}, { flush: 'sync' });
watch(() => props.keyboardMove, clearKeyboardMove, { deep: true });

// A server refresh invalidates a drag based on the previous tree snapshot.
watch(() => [props.items, props.idParam, props.pathParam, props.depthParam, props.disabled, props.busy], endDrag, { deep: true, flush: 'sync' });
onBeforeUnmount(cancelInteraction);
defineExpose({ startDrag, beginExternalDrag, previewDrop, commitDrop, endDrag, toggle, collapseAll, expandAll, drag: computed(() => drag.value) });
</script>
