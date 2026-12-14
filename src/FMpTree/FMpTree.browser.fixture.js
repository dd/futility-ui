import { createApp, h, nextTick, ref } from 'vue';
import FMpTree from './index.vue';
import DiagnosticRow from './DiagnosticRow.vue';
import '../styles/components.tailwind.css';

window.mountTree = async (options = {}) => {
	const items = ref(options.items ?? [
		{ id: 'a', label: 'Catalog', depth: 1 },
		{ id: 'b', label: 'Shoes', depth: 2 },
		{ id: 'c', label: 'Boots', depth: 3 },
		{ id: 'd', label: 'Clothing', depth: 1 },
	]);
	const tree = ref();
	const disabled = ref(false);
	const config = ref({
		collapsible: options.useComponentDefaults ? undefined : options.collapsible ?? true,
		showToggle: options.showToggle ?? true,
		texts: options.texts,
	});
	window.setTreeProps = async patch => { Object.assign(config.value, patch); await nextTick(); };
	let allowed = true;
	window.moves = [];
	window.drops = [];
	window.setAllowed = value => { allowed = value; };
	window.setDisabled = async value => { disabled.value = value; await nextTick(); };
	window.setItems = async value => { items.value = value; await nextTick(); };
	window.getItems = () => items.value;
	window.tree = () => tree.value;
	const Row = { props: ['item'], render() { return h('strong', { class: 'custom-row' }, this.item.label); } };
	const renderToggle = ({ row, item, expanded, canToggle, toggle }) => h('div', [
		h('span', item.label),
		row.children.length ? h('button', { type: 'button', class: 'custom-toggle', disabled: !canToggle, 'aria-expanded': expanded, onClick: toggle }, `${expanded ? 'Hide' : 'Show'} ${item.label}`) : null,
	]);
	const ToggleRow = { props: ['row', 'item', 'expanded', 'canToggle', 'toggle'], render() { return renderToggle(this); } };
	const slots = options.customToggle === 'slot' ? { row: renderToggle } : options.slot ? { row: ({ item }) => h('em', { class: 'slot-row' }, item.label) } : {};
	if (options.customHandle) slots['drag-handle'] = ({ bindings }) => h('button', { type: 'button', class: 'custom-grip', ...bindings }, '↕');
	if (options.customPreview) slots['tmp-row'] = ({ row }) => `row #${row.id}`;
	if (options.dragHandle === 'custom') slots.row = ({ item, dragBindings }) => h('div', [
		h('span', { class: 'fui-mptree-label' }, item.label),
		h('button', { type: 'button', ...dragBindings }, '↕'),
	]);
	const app = createApp({ render: () => h('div', [
		h('div', { id: 'product', draggable: true, onDragstart: event => tree.value.beginExternalDrag({ type: 'product', id: 42 }, event) }, 'Product'),
		h(FMpTree, {
			ref: tree, items: items.value, disabled: disabled.value, ...config.value,
			rowComponent: options.customToggle === 'component' ? ToggleRow : options.diagnostics ? DiagnosticRow : options.component ? Row : undefined,
			style: options.style,
			dragHandle: options.dragHandle ?? true,
			canDrag: row => row.id !== options.lockedId,
			canDrop: context => allowed && (!options.productsOnlyInside || context.kind === 'internal' || context.position === 'inside' && context.target !== null),
			onMove: move => { window.moves.push({ source: move.source.id, target: move.target?.id, position: move.position }); if (options.apply) items.value = move.items; },
			onExternalDrop: drop => window.drops.push({ payload: drop.payload, target: drop.target?.id, position: drop.position }),
		}, slots),
		h('div', { id: 'outside' }, 'Outside'),
	]) });
	window.unmountTree = () => app.unmount();
	app.mount('#app');
	await nextTick();
};
