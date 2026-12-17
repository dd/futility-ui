import { markRaw, onBeforeUnmount, ref, watch } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewData from '@storybook-internals/PreviewData.vue';
import FButtonText from '../FButtonText';
import FIcon from '../FIcon';
import FMpTree from './index.vue';
import DiagnosticRow from './DiagnosticRow.vue';

const solarSystemItems = () => [
	{ id: 1, path: '0001', depth: 1, label: 'Solar System' },
	{ id: 2, path: '00010001', depth: 2, label: 'Earth' },
	{ id: 3, path: '000100010001', depth: 3, label: 'Moon' },
	{ id: 4, path: '00010002', depth: 2, label: 'Mars' },
	{ id: 5, path: '000100020001', depth: 3, label: 'Phobos' },
	{ id: 6, path: '000100020002', depth: 3, label: 'Deimos' },
	{ id: 7, path: '00010003', depth: 2, label: 'Jupiter' },
	{ id: 8, path: '000100030001', depth: 3, label: 'Io' },
	{ id: 9, path: '000100030002', depth: 3, label: 'Europa' },
	{ id: 10, path: '00010004', depth: 2, label: 'Saturn' },
	{ id: 11, path: '000100040001', depth: 3, label: 'Titan' },
	{ id: 12, path: '000100040002', depth: 3, label: 'Enceladus' },
];

export default {
	title: 'Data/FMpTree',
	id: 'fmptree',
	component: FMpTree,
	tags: ['!autodocs'],
	parameters: { layout: 'centered' },
	decorators: [(_story, { parameters }) => ({
		template: parameters.layout === 'fullscreen'
			? '<story />'
			: '<div style="width: fit-content; max-width: 100%; margin-inline: auto"><story /></div>',
	})],
	argTypes: {
		items: { control: 'object', table: { category: 'props', subcategory: 'Tree data' } },
		idParam: { table: { category: 'props', subcategory: 'Tree data' } },
		pathParam: { table: { category: 'props', subcategory: 'Tree data' } },
		depthParam: { table: { category: 'props', subcategory: 'Tree data' } },
		labelParam: { table: { category: 'props', subcategory: 'Tree data' } },
		ariaLabel: { table: { category: 'props', subcategory: 'Accessibility' } },
		texts: { control: 'object', table: { category: 'props', subcategory: 'Localization' } },
		rowComponent: { control: false, table: { category: 'props', subcategory: 'Row content' } },
		collapsible: { table: { category: 'props', subcategory: 'Collapsing' } },
		showToggle: { table: { category: 'props', subcategory: 'Collapsing' } },
		disabled: { table: { category: 'props', subcategory: 'Interaction' } },
		busy: { table: { category: 'props', subcategory: 'Interaction' } },
		dragHandle: { control: 'select', options: [false, true, 'custom'], table: { category: 'props', subcategory: 'Interaction' } },
		keyboardMove: { control: 'object', table: { category: 'props', subcategory: 'Interaction' } },
		canDrag: { control: false, table: { category: 'props', subcategory: 'Interaction', type: { summary: '(row: MpTreeRow) => boolean' } } },
		canDrop: { control: false, table: { category: 'props', subcategory: 'Interaction', type: { summary: '(context: MpTreeDrop) => boolean' } } },
		style: { description: 'CSS overrides for spacing, connector position and colors.', control: 'text', table: { category: 'attributes' } },
		row: { name: '#row', description: 'Custom row content.', control: false, table: { category: 'slots', type: { summary: '{ row, item, expanded, canToggle, dragging, dropPosition, toggle, dragBindings }' } } },
		'drag-handle': { name: '#drag-handle', description: 'Separate drag handle. Apply v-bind="bindings" to the button.', control: false, table: { category: 'slots', type: { summary: '{ row, bindings }' } } },
		'tmp-row': { name: '#tmp-row', description: 'Row content for the drag image next to the pointer.', control: false, table: { category: 'slots', type: { summary: '{ row, item }' } } },
		empty: { name: '#empty', description: 'Content to display when the tree is empty.', control: false, table: { category: 'slots' } },
		invalid: { name: '#invalid', description: 'Custom error content. The message property describes the invalid input.', control: false, table: { category: 'slots' } },
		move: { description: 'Requests a branch move. The application decides how to update items.', control: false, table: { category: 'events', type: { summary: '(request: MpTreeMove)' } } },
		'external-drop': { description: 'Delivers the original payload for an allowed destination. The node list stays unchanged.', control: false, table: { category: 'events', type: { summary: '(request: MpTreeExternalDrop)' } } },
		'drag-change': { description: 'Emits the current drag session, then null when it ends or is canceled.', control: false, table: { category: 'events', type: { summary: '(session: MpTreeDrag | null)' } } },
	},
	args: { disabled: false, collapsible: false, showToggle: true, ariaLabel: 'Solar System' },
};

export const Default = {
	args: { items: solarSystemItems() },
	parameters: { docs: { description: { story: 'Drag the Moon to a different level or swap two planets. This example applies each move immediately. Edit items in Controls to try another hierarchy.' } } },
	render: args => ({
		components: { FMpTree },
		setup() {
			const items = ref(args.items ?? solarSystemItems());
			watch(() => args.items, value => { if (value !== undefined) items.value = value; });
			return { args, items };
		},
		template: `<div style="max-width: 680px"><FMpTree v-bind="args" :items="items" @move="items = $event.items" /></div>`,
	}),
};

export const KeyboardMove = {
	...Default,
	args: { keyboardMove: ['Alt', 'Shift'] },
	parameters: { docs: { description: { story: 'Focus a row and press Alt + Shift with an arrow key to move its branch.' } } },
};

export const Copyable = {
	...Default,
	args: { dragHandle: true, items: solarSystemItems() },
	parameters: { docs: { description: { story: 'Drag from the visible grip to the left of a label, or select several labels and copy them into a text editor to see the branch connectors.' } } },
};

export const TreeData = {
	...Default,
	args: {
		ariaLabel: 'Nightshade family',
		items: [
			{ id: 1, path: '0001', depth: 1, numchild: 2, label: 'Nightshade family' },
			{ id: 2, path: '00010001', depth: 2, numchild: 2, label: 'Solanum' },
			{ id: 3, path: '000100010001', depth: 3, numchild: 0, label: 'Potato' },
			{ id: 4, path: '000100010002', depth: 3, numchild: 0, label: 'Tomato' },
			{ id: 5, path: '00010002', depth: 2, numchild: 1, label: 'Capsicum' },
			{ id: 6, path: '000100020001', depth: 3, numchild: 0, label: 'Bell pepper' },
		],
	},
	parameters: { docs: { description: { story: 'This sample API response uses materialized paths for three levels of the nightshade family, from family to genus to species.' } } },
};

const CountedRow = markRaw({
	props: ['item', 'row', 'dragging'],
	template: `<span style="display: flex; align-items: center; justify-content: space-between; gap: 16px">
		<strong>{{ item.label }}</strong><small>{{ row.children.length }} {{ row.children.length === 1 ? 'child' : 'children' }}</small>
	</span>`,
});

export const CustomComponent = {
	...Default,
	args: { rowComponent: CountedRow },
	parameters: { docs: { description: { story: 'Move a branch and watch the number of direct children change in each custom row.' } } },
};

export const CustomSlot = {
	args: { dragHandle: true },
	parameters: { docs: { description: { story: 'Edit a label in place and drag the handle to move a branch. The tmp-row slot renders the edited labels as plain text in the drag image.' } } },
	render: args => ({
		components: { FMpTree },
		setup() { return { args, items: ref(solarSystemItems()) }; },
		template: `<FMpTree v-bind="args" :items="items" @move="items = $event.items">
			<template #row="{ item }"><input v-model="item.label" :aria-label="'Rename node ' + item.id" /></template>
			<template #tmp-row="{ item }">{{ item.label }}</template>
		</FMpTree>`,
	}),
};

export const ExternalBooks = {
	parameters: { docs: { description: { story: 'Drag a book to the middle of a shelf row. The book card shows the assigned shelf. Archive is locked. Dropping between shelves has no effect.' } } },
	render: args => ({
		components: { FMpTree },
		setup() {
			const tree = ref();
			const items = ref([
				{ id: 1, label: 'Library', depth: 1 },
				{ id: 2, label: 'Fiction', depth: 2 },
				{ id: 3, label: 'Adventure', depth: 3 },
				{ id: 4, label: 'Fairy tales', depth: 3 },
				{ id: 5, label: 'Nonfiction', depth: 2 },
				{ id: 6, label: 'Archive', depth: 2 },
			]);
			const assignments = ref({});
			const books = [{ id: 101, label: 'Treasure Island' }, { id: 102, label: 'The Little Prince' }];
			const canDrop = context => context.kind === 'internal'
				? context.target?.id !== 6 && context.parent?.id !== 6
				: context.payload.type === 'book' && context.position === 'inside' && context.target !== null && context.target.id !== 6;
			const assign = ({ payload, target }) => { assignments.value[payload.book.id] = target.item.label; };
			return { args, tree, items, books, assignments, canDrop, assign };
		},
		template: `<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: start">
			<div style="flex: 2; min-width: min(300px, 100%)"><h3>Shelves</h3>
				<FMpTree ref="tree" v-bind="args" aria-label="Library shelves" :items="items" :can-drop="canDrop" :can-drag="row => row.id !== 6"
					@move="items = $event.items" @external-drop="assign" />
			</div>
			<div style="flex: 1; min-width: min(240px, 100%)"><h3>Books</h3>
				<div v-for="book in books" :key="book.id" draggable="true"
					style="padding: 16px; margin-bottom: 12px; border: 1px solid #9ca3af; border-radius: 8px; cursor: grab"
					@dragstart="tree.beginExternalDrag({ type: 'book', book }, $event)" @dragend="tree.endDrag()">
					<strong>{{ book.label }}</strong><p>{{ assignments[book.id] || 'Drag this book to a shelf' }}</p>
				</div>
			</div>
		</div>`,
	}),
};

export const Busy = {
	...Default,
	args: { ...Default.args, busy: true, collapsible: true },
	parameters: { docs: { description: { story: 'The saving indicator overlays the bottom of the tree. Collapse a branch while saving, or turn off busy in Controls to hide the indicator.' } } },
};

export const Saving = {
	args: { busy: false, collapsible: true },
	parameters: { docs: { description: { story: 'Move a branch to simulate saving. You can still expand and collapse branches while the request is pending.' } } },
	render: args => ({
		components: { FMpTree },
		setup() {
			const items = ref(solarSystemItems());
			const saving = ref(false);
			let timer;
			function saveMove(move) {
				saving.value = true;
				timer = setTimeout(() => {
					items.value = move.items;
					saving.value = false;
				}, 1500);
			}
			onBeforeUnmount(() => clearTimeout(timer));
			return { args, items, saving, saveMove };
		},
		template: `<FMpTree v-bind="args" :items="items" :busy="args.busy || saving" @move="saveMove" />`,
	}),
};

export const InvalidData = {
	...Default,
	args: { items: [{ id: 1, depth: 1, label: 'Earth' }, { id: 1, depth: 2, label: 'Moon' }] },
	parameters: { docs: { description: { story: 'Two nodes share an ID. Change the second ID in Controls to restore the tree.' } } },
};

export const Empty = {
	args: { items: [] },
	parameters: { docs: { description: { story: 'An empty list shows a small tree diagram above the No items label.' } } },
};

export const LocalizedTexts = {
	...Default,
	args: { items: [], texts: { noItems: 'No categories yet', saving: 'Saving categories…' } },
	parameters: { docs: { description: { story: 'Edit noItems in the texts control, or turn on busy to see the custom saving message.' } } },
};

export const Disabled = {
	...Default,
	args: { disabled: true, collapsible: true },
	parameters: { docs: { description: { story: 'Labels and connectors remain visible when navigation, collapsing and transfers are disabled.' } } },
};


export const Compact = {
	...Default,
	args: { style: '--fui-spacing-tree-padding-block: 2px; --fui-leading-tree-label: 20px; --fui-spacing-tree-indent: 1.25rem; font-size: 13px' },
	parameters: { docs: { description: { story: 'Reduce line height, padding and indentation with CSS variables. This example also uses a smaller font.' } } },
};

const workshopItems = () => [
	{ id: 1, path: '0001', depth: 1, label: 'Workshop' },
	{ id: 2, path: '00010001', depth: 2, label: 'Plans' },
	{ id: 3, path: '000100010001', depth: 3, label: 'Furniture' },
	{ id: 4, path: '0001000100010001', depth: 4, label: 'Table' },
	{ id: 5, path: '0001000100010002', depth: 4, label: 'Bookcase' },
	{ id: 6, path: '00010002', depth: 2, label: 'Materials' },
	{ id: 7, path: '000100020001', depth: 3, label: 'Plywood' },
	{ id: 8, path: '000100020002', depth: 3, label: 'Fasteners' },
	{ id: 9, path: '0002', depth: 1, label: 'Archive' },
	{ id: 10, path: '00020001', depth: 2, label: 'Sketches' },
];

const diagnosticItems = () => [
	...workshopItems(),
	{ id: 11, path: '000200010001', depth: 3, label: 'Chair' },
	{ id: 12, path: '000200010002', depth: 3, label: 'Bench' },
	{ id: 13, path: '000200010003', depth: 3, label: 'Desk' },
	{ id: 14, path: '0003', depth: 1, label: 'Tools' },
	{ id: 15, path: '00030001', depth: 2, label: 'Measuring' },
	{ id: 16, path: '000300010001', depth: 3, label: 'Ruler' },
	{ id: 17, path: '00030002', depth: 2, label: 'Hand tools' },
	{ id: 18, path: '000300020001', depth: 3, label: 'Hammer' },
	{ id: 19, path: '000300020002', depth: 3, label: 'Chisel' },
	{ id: 20, path: '000300020003', depth: 3, label: 'Saw' },
	{ id: 21, path: '000300020004', depth: 3, label: 'Plane' },
	{ id: 22, path: '00030003', depth: 2, label: 'Power tools' },
	{ id: 23, path: '000300030001', depth: 3, label: 'Sander' },
	{ id: 24, path: '000300030002', depth: 3, label: 'Drills' },
	{ id: 25, path: '0003000300020001', depth: 4, label: 'Cordless' },
	{ id: 26, path: '00030003000200010001', depth: 5, label: 'Compact drill' },
	{ id: 27, path: '0003000300020002', depth: 4, label: 'Corded' },
	{ id: 28, path: '0004', depth: 1, label: 'Unsorted' },
];

function renderDiagnostics(args) {
	return {
		components: { FMpTree, FButtonText, PreviewData },
		setup() {
			const items = ref(diagnosticItems());
			const lastMove = ref();
			const move = request => {
				lastMove.value = {
					source: request.source.id,
					target: request.target?.id ?? null,
					position: request.position,
					parent: request.parent?.id ?? null,
					toIndex: request.toIndex,
					depth: request.depth,
				};
				items.value = request.items;
			};
			const reset = () => {
				items.value = diagnosticItems();
				lastMove.value = undefined;
			};
			return { args, items, lastMove, move, reset, diagnosticRow: markRaw(DiagnosticRow) };
		},
		template: `<div class="sbfui-preview-columns sbfui-mptree-diagnostics">
			<div class="sbfui-mptree-structure">
				<p class="sbfui-label">Tree structure</p>
				<FMpTree v-bind="args" :items="items" aria-label="Workshop structure" :row-component="diagnosticRow" @move="move">
					<template #tmp-row="{ row }">row #{{ row.id }}</template>
				</FMpTree>
			</div>
			<div class="sbfui-mptree-result">
				<p class="sbfui-label">Last move</p>
				<p class="sbfui-preview-caption">Move request (node IDs)</p>
				<PreviewData :value="lastMove" empty-text="No move yet" aria-live="polite" />
				<FButtonText @click="reset">Reset tree</FButtonText>
			</div>
		</div>`,
	};
}

export const Diagnostics = {
	parameters: { docs: { description: { story: 'Move a branch across five levels and compare its index, depth and relatives with the last move request. Node references start with #. Source paths stay unchanged. Reset tree restores the original order and clears the request.' } } },
	render: renderDiagnostics,
};


export const Collapsible = {
	...Default,
	args: { collapsible: true },
	parameters: { docs: { description: { story: 'Click the caret beside a branch to hide or show its descendants.' } } },
};

export const CollapseLevels = {
	args: { collapsible: true },
	parameters: { docs: { description: { story: 'Show only roots, then click Open Mars to expand Mars and its ancestor. Expand all restores the full tree.' } } },
	render: args => ({
		components: { FMpTree },
		setup: () => ({ args, tree: ref(), items: ref(solarSystemItems()) }),
		template: `<div>
			<div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.5rem">
				<button type="button" @click="tree.collapseAll()">Roots only</button>
				<button type="button" @click="tree.collapseAll(2)">Show two levels</button>
				<button type="button" @click="tree.expandBranch(4)">Open Mars</button>
				<button type="button" @click="tree.expandAll()">Expand all</button>
			</div>
			<FMpTree ref="tree" v-bind="args" :items="items" @move="items = $event.items" />
		</div>`,
	}),
};

const ToggleRow = markRaw({
	props: ['item', 'row', 'expanded', 'canToggle', 'toggle'],
	template: `<span style="display: flex; align-items: center; gap: 12px">
		<span>{{ item.label }}</span>
		<button v-if="row.children.length" type="button" :disabled="!canToggle" :aria-expanded="expanded" @click="toggle"
			style="font-size: 12px; text-decoration: underline">
			{{ expanded ? 'Hide' : 'Show' }}
		</button>
	</span>`,
});

export const CustomToggle = {
	...Default,
	args: { collapsible: true, showToggle: false, rowComponent: ToggleRow },
	parameters: { docs: { description: { story: 'Use the Hide and Show buttons inside each row. They use expanded, canToggle and toggle from the row context.' } } },
};


export const LineOffset = {
	args: { collapsible: true, style: '--fui-tree-line-offset: 26px' },
	parameters: {
		docs: { description: { story: 'Compare the same two-line rows at a 2rem indent. The left junction is halfway across the indent (1rem from the top). On the right, it sits 26px from the top. The branch caret follows the junction in both trees.' } },
	},
	render: args => ({
		components: { FMpTree },
		setup: () => ({ args, items: solarSystemItems().slice(0, 5) }),
		template: `
			<div class="sbfui-preview-columns" style="--fui-spacing-tree-indent: 2rem">
				<div v-for="variant in ['Default offset', 'Custom offset']" :key="variant">
					<p class="sbfui-label">{{ variant }}</p>
					<FMpTree v-bind="{ ...args, style: variant === 'Custom offset' ? args.style : undefined }"
						:items="items" :aria-label="variant" :can-drag="() => false">
						<template #row="{ item, row }">
							<div style="line-height: 22px">
								<div>{{ item.label }}</div>
								<small style="display: block; line-height: 16px">
									{{ ['Star system', 'Planet', 'Moon'][row.depth - 1] }}
								</small>
							</div>
						</template>
					</FMpTree>
				</div>
			</div>`,
	}),
};


const appearance = makeAppearanceStories(FMpTree, {
	Scheme: {
		content: args => ({
			components: { FMpTree },
			setup: () => ({ args, items: ref({ light: solarSystemItems(), dark: solarSystemItems() }), disabledItems: solarSystemItems().slice(0, 4) }),
			template: `
				<div style="max-width: 100%; min-width: 0">
					<h3 style="margin-bottom: 12px">{{ scheme === 'light' ? 'Light' : 'Dark' }}</h3>
					<FMpTree
						v-bind="args"
						:items="items[scheme]"
						:aria-label="'Solar System - ' + scheme"
						@move="items[scheme] = $event.items"
					/>
					<h4 style="margin-top: 24px">Disabled</h4>
					<FMpTree
						v-bind="args"
						:items="disabledItems"
						disabled
						:aria-label="'Disabled tree - ' + scheme"
					/>
				</div>
			`,
		}),
		story: {
			parameters: {
				controls: { exclude: ['items', 'disabled', 'ariaLabel'] },
				docs: { description: { story: 'Compare connectors, focus outlines and drop indicators in both themes. Drag a handle or press Tab to focus the tree. Each tree updates independently. The second row shows disabled trees.' } },
			},
		},
	},
});

export const Scheme = {
	...appearance.Scheme,
	args: { ...appearance.Scheme.args, collapsible: true, dragHandle: true },
	name: 'Scheme (Light/Dark)',
};

export const CustomDragHandle = {
	args: { dragHandle: true },
	parameters: { docs: { description: { story: 'This six-dot button uses the drag-handle slot and the built-in event handlers.' } } },
	render: args => ({
		components: { FMpTree, FIcon },
		setup: () => ({ args, items: ref(solarSystemItems()) }),
		template: `<div style="max-width: 640px">
			<FMpTree v-bind="args" :items="items" @move="items = $event.items">
				<template #drag-handle="{ bindings }">
					<button type="button" v-bind="bindings" class="fui-mptree-handle">
						<span class="fui-mptree-grip"><FIcon name="grip_vertical" :size="16" /></span>
					</button>
				</template>
			</FMpTree>
		</div>`,
	}),
};


export const Surface = {
	args: { ariaLabel: 'Workshop structure' },
	parameters: { docs: { description: { story: 'Drag a row on a tinted surface to see the live preview and branch connectors.' } } },
	render: args => ({
		components: { FMpTree },
		setup: () => ({ args, items: ref(workshopItems()) }),
		template: `<div style="max-width: 430px; padding: 8px; border-radius: 12px; background: light-dark(#f6f7f8, #1f2937)">
			<FMpTree v-bind="args" :items="items" @move="items = $event.items" />
		</div>`,
	}),
};
