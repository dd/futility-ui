<template>
	<div
		ref="root"
		class="fui-mptree"
		@keydown.esc="cancelInteraction"
		@keyup="onKeyup"
		@focusout="clearKeyboardMove"
		@dragleave="onDragLeave"
		@copy="copyRows"
	>
		<div v-if="treeError" class="fui-mptree-error" role="alert">
			<slot name="invalid" :message="treeError.message">
				<strong>{{ text('invalidData') }}</strong>
				<div>{{ texts?.invalidDataMessage ?? treeError.message }}</div>
			</slot>
		</div>
		<template v-else-if="!rows.length">
			<div v-if="!busy" class="fui-mptree-empty">
				<slot name="empty">
					<svg
						class="fui-mptree-empty-img"
						width="58"
						height="61"
						viewBox="0 0 58 61"
						fill="currentColor"
						aria-hidden="true"
					>
						<path d="M11 17V54H22M11 30H22" fill="none" stroke="currentColor" stroke-width="2" />
						<rect width="34" height="15" rx="4" />
						<rect x="24" y="23" width="34" height="15" rx="4" />
						<rect x="24" y="46" width="34" height="15" rx="4" />
					</svg>
					<span>{{ text('noItems') }}</span>
				</slot>
			</div>
		</template>
		<div
			v-else
			class="fui-mpt-wrapper"
			:class="{ 'drag-started': drag?.kind === 'internal' || keyboardMoveSource !== null }"
			role="tree"
			:aria-label="ariaLabel"
			:aria-disabled="disabled || undefined"
			:aria-busy="busy || undefined"
		>
			<div
				v-for="row in visibleRows"
				:key="row.id"
				:ref="element => setRowElement(row.id, element)"
				role="treeitem"
				:aria-label="String(row.item[labelParam] ?? row.id)"
				:aria-level="row.depth"
				:aria-posinset="siblingPositions.get(row)"
				:aria-setsize="siblings(row).length"
				:aria-expanded="collapsible && row.children.length ? isExpanded(row) : undefined"
				:tabindex="activeId === row.id ? 0 : -1"
				class="fui-mpt-row-wrapper"
				:class="{
					'is-keyboard-move': isKeyboardMoveRow(row),
					'dragged': isDragPlaceholder(row),
					'is-dragging': isDragging(row),
					'is-drop-inside': isExternalTarget(row, 'inside'),
					'is-drop-before': isExternalTarget(row, 'before'),
					'is-drop-after': isExternalTarget(row, 'after'),
					'is-move-preview': isMovePreview(row),
				}"
				@mousedown.capture="rememberRowDragOrigin($event, row)"
				@focus="onRowFocus(row.id)"
				@keydown="onKeydown($event, row)"
				@dragenter.stop="onDragOver($event, row)"
				@dragover.stop="onDragOver($event, row)"
				@drop.stop="onDrop($event, row)"
			>
				<span
					v-for="column in row.depth - 1"
					:key="column"
					class="fui-mpt-row-line"
					:class="[lineClass(row, column), guideClass(row.index, column)]"
					:data-drop-depth="column"
					aria-hidden="true"
				>
					<span v-if="column === row.depth - 1 || guide?.column === column" class="fui-mpt-row-line_extra" />
					<span v-if="guide?.end === row.index && guide.column === column" class="fui-mpt-row-arrow" />
				</span>

				<div
					class="fui-mptree-row-body"
					:draggable="!dragHandle && isDraggable(row)"
					@dragstart.self="onRowDragStart($event, row)"
					@dragend.self="endDrag"
				>
					<button
						v-if="collapsible && showToggle && row.children.length"
						type="button"
						class="fui-mptree-toggle"
						tabindex="-1"
						:aria-label="text(isExpanded(row) ? 'collapseBranch' : 'expandBranch')"
						:disabled="disabled"
						@click="toggle(row.id)"
					>
						<FIcon name="caret_down_solid" :class="{ 'fui-mptree-caret-collapsed': !isExpanded(row) }" />
					</button>
					<button
						v-if="dragHandle === true && !$slots['drag-handle']"
						type="button"
						class="fui-mptree-handle"
						v-bind="dragHandleBindings(row)"
					>
						<span class="fui-mptree-grip"><FIcon name="grip_vertical" :size="16" /></span>
					</button>
					<div class="fui-mptree-content fui-mpt-row-item">
						<slot name="row" v-bind="rowContext(row)">
							<component :is="rowComponent" v-if="rowComponent" v-bind="rowContext(row)" />
							<span v-else class="fui-mptree-label">{{ row.item[labelParam] ?? row.id }}</span>
						</slot>
					</div>
				</div>
				<slot
					v-if="dragHandle === true && $slots['drag-handle']"
					name="drag-handle"
					:row="row"
					:bindings="dragHandleBindings(row)"
				/>
				<div
					v-if="nativePreview && row.index === dragCurrentPosition"
					class="drag-target_depth-wrapper"
					aria-hidden="true"
				>
					<span v-for="depth in availableDepth" :key="depth" class="drag-target_depth" :data-drop-depth="depth" />
				</div>
			</div>
		</div>
		<div
			v-if="dragList.length"
			ref="draggedTmp"
			class="fui-mpt-wrapper fui-mptree-drag-image"
			aria-hidden="true"
			inert
		>
			<div v-for="row in dragList" :key="row.id" class="fui-mpt-row-wrapper">
				<span
					v-for="column in row.depth - dragList[0].depth"
					:key="column"
					class="fui-mpt-row-line"
					:class="lineClass(row, column + dragList[0].depth - 1)"
				>
					<span v-if="column === row.depth - dragList[0].depth" class="fui-mpt-row-line_extra" />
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
		<div v-if="!treeError && busy" :class="{ 'fui-mptree-footer-overlay': rows.length > 0 }">
			<div class="fui-mptree-footer" aria-hidden="true">
				<span class="fui-mptree-busy">{{ text('saving') }} <FLoader hide-track /></span>
			</div>
		</div>
		<span class="fui-mptree-status" role="status" aria-live="polite">{{ announcement }}</span>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import FIcon from '../FIcon/index.vue';
import FLoader from '../FLoader/index.vue';
import { copyTreeRows } from './copyTreeRows.js';
import { InvalidTreeError, buildRows } from './tree.js';
import { useTreeDrag } from './useTreeDrag.js';
import { useTreeExpansion } from './useTreeExpansion.js';
import { useTreeKeyboard } from './useTreeKeyboard.js';

const DEFAULT_TEXTS = {
	noItems: 'No items',
	saving: 'Saving changes…',
	invalidData: 'Invalid tree data',
	collapseBranch: 'Collapse branch',
	expandBranch: 'Expand branch',
	moveBranch: 'Move {label}',
	branchMoveRequested: 'Branch move requested.',
	externalDropRequested: 'External drop requested.',
};

defineOptions({ name: 'FMpTree' });
const props = defineProps({
	/** All nodes in preorder, with roots at depth 1. Apply the proposed order in your move handler. */
	items: { type: Array, default: () => [] },
	/** Field containing a unique string or finite numeric ID. */
	idParam: { type: String, default: 'id' },
	/** Field containing the original materialized path. The server owns this value. */
	pathParam: { type: String, default: 'path' },
	/** Field containing the integer depth. Roots start at 1. */
	depthParam: { type: String, default: 'depth' },
	/** Field used for the default label and accessible name. Falls back to the node ID. */
	labelParam: { type: String, default: 'label' },
	/** Accessible name of the tree. */
	ariaLabel: { type: String, default: 'Tree editor' },
	/** Override any of the built-in messages and control labels. Omitted keys keep their defaults. */
	texts: { type: Object, default: () => ({}) },
	/** Component for rendering each row. The row slot takes precedence. */
	rowComponent: { type: [Object, Function], default: null },
	/** Disable built-in navigation, expansion, branch moves and external drops. */
	disabled: Boolean,
	/** Show a saving indicator and block transfers. Navigation and expansion remain available. */
	busy: Boolean,
	/** Allow branches to collapse. Turning this off expands all branches and clears their collapsed state. */
	collapsible: Boolean,
	/** Show the built-in carets when collapsible is enabled. Keyboard and custom controls also work without carets. */
	showToggle: { type: Boolean, default: true },
	/** Drag the item directly (false), use a handle before the label (true), or position your own handle ("custom"). */
	dragHandle: { type: [Boolean, String], default: false, validator: value => typeof value === 'boolean' || value === 'custom' },
	/** Use Alt and the arrow keys to move branches. Pass false to disable this or an array of required modifiers. */
	keyboardMove: {
		type: [Boolean, Array],
		default: true,
		validator: value => typeof value === 'boolean' || Array.isArray(value) &&
			value.length > 0 && value.every(key => ['Alt', 'Control', 'Meta', 'Shift'].includes(key)),
	},
	/** Return true to allow moving the entire branch. This check runs synchronously. */
	canDrag: { type: Function, default: () => true },
	/** Return true to allow a destination. Checked synchronously on preview and again on drop for both internal and external transfers. */
	canDrop: { type: Function, default: () => true },
});
const emit = defineEmits(['move', 'external-drop', 'drag-change']);
const root = ref(null);
const text = key => props.texts?.[key] ?? DEFAULT_TEXTS[key];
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

const { isBranchExpanded, canToggle, toggle, expandBranch, collapseAll, expandAll } = useTreeExpansion({
	props, rows, beforeBulkChange,
});
const {
	drag, statusKey, draggedTmp, dragList, destination, movePreview, previewAncestors, displayRows,
	nativePreview, dragCurrentPosition, availableDepth, guide, guideClass, isDraggable, rememberRowDragOrigin,
	onRowDragStart, onDragOver, onDrop, onDragLeave, startDrag, beginExternalDrag, previewDrop, commitDrop, endDrag,
} = useTreeDrag({ props, emit, rows, treeError, isExpanded });
const announcement = computed(() => {
	if (props.busy) return props.texts?.saving ?? 'Saving changes.';
	return statusKey.value ? text(statusKey.value) : '';
});

function isExpanded(row) {
	// A drop preview opens its destination without changing saved expansion.
	return !props.collapsible || previewAncestors.value.has(row.id) || isBranchExpanded(row);
}

const visibleRows = computed(() => props.collapsible
	? displayRows.value.filter(row => row.parents.every(isExpanded))
	: displayRows.value);
const {
	activeId, onRowFocus, keyboardMoveSource, getRowElement, setRowElement, focusAtLevel,
	onKeydown, onMoveKeydown, onKeyup, clearKeyboardMove,
} = useTreeKeyboard({
	props, root, rows, visibleRows, isExpanded, canToggle, toggle, drag, isDraggable, startDrag, commitDrop,
});

function beforeBulkChange(level) {
	if (drag.value) endDrag();
	if (level !== undefined) focusAtLevel(level);
}

const roots = computed(() => displayRows.value.filter(row => !row.parent));
// Previous siblings precede the row in preorder, including in a live preview.
const siblingPositions = computed(() => {
	const positions = new Map();
	for (const row of visibleRows.value) positions.set(row, (positions.get(row.prevent) ?? 0) + 1);
	return positions;
});
const siblings = row => row.parent?.children ?? roots.value;
const inBranch = (row, id) => row.id === id || row.parents.some(parent => parent.id === id);
const isKeyboardMoveRow = row => keyboardMoveSource.value !== null && inBranch(row, keyboardMoveSource.value);
const isDragging = row => drag.value?.kind === 'internal' && inBranch(row, drag.value.sourceId);
const isDragPlaceholder = row => isDragging(row) || isKeyboardMoveRow(row);
const isMovePreview = row => movePreview.value !== null && isDragging(row);
const isExternalTarget = (row, position) => destination.value?.kind === 'external' && destination.value.target?.id === row.id && destination.value.position === position;
const rowContext = row => ({
	row,
	item: row.item,
	dragBindings: dragHandleBindings(row),
	expanded: isExpanded(row),
	canToggle: canToggle(row),
	dragging: isDragging(row),
	dropPosition: destination.value?.target?.id === row.id ? destination.value.position : null,
	toggle: () => toggle(row.id),
});

function lineClass(row, column) {
	if (column === row.depth - 1) return row.next ? 'line-pass_and_here' : 'line-end';
	return row.parents[column].next ? 'line-pass' : null;
}

function copyRows(event) {
	copyTreeRows(event, visibleRows.value, getRowElement);
}

function dragHandleBindings(row) {
	const enabled = isDraggable(row);
	const label = String(row.item[props.labelParam] ?? row.id);
	return {
		draggable: enabled,
		disabled: !enabled,
		'aria-label': text('moveBranch').replaceAll('{label}', () => label),
		onDragstart(event) {
			event.stopPropagation();
			startDrag(row.id, event);
		},
		onDragend: endDrag,
		onKeydown: event => onMoveKeydown(event, row),
	};
}

function cancelInteraction() {
	clearKeyboardMove();
	endDrag();
}

onBeforeUnmount(cancelInteraction);
defineExpose({ startDrag, beginExternalDrag, previewDrop, commitDrop, endDrag, toggle, expandBranch, collapseAll, expandAll, drag: computed(() => drag.value) });
</script>
