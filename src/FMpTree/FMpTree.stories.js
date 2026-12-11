import { markRaw, onBeforeUnmount, ref, watch } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FMpTree from './index.vue';
import DiagnosticRow from './DiagnosticRow.vue';

const solarSystemItems = () => [
	{ id: 1, path: '0001', depth: 1, label: 'Солнечная система' },
	{ id: 2, path: '00010001', depth: 2, label: 'Земля' },
	{ id: 3, path: '000100010001', depth: 3, label: 'Луна' },
	{ id: 4, path: '00010002', depth: 2, label: 'Марс' },
	{ id: 5, path: '000100020001', depth: 3, label: 'Фобос' },
	{ id: 6, path: '000100020002', depth: 3, label: 'Деймос' },
	{ id: 7, path: '00010003', depth: 2, label: 'Юпитер' },
	{ id: 8, path: '000100030001', depth: 3, label: 'Ио' },
	{ id: 9, path: '000100030002', depth: 3, label: 'Европа' },
	{ id: 10, path: '00010004', depth: 2, label: 'Сатурн' },
	{ id: 11, path: '000100040001', depth: 3, label: 'Титан' },
	{ id: 12, path: '000100040002', depth: 3, label: 'Энцелад' },
];

export default {
	title: 'Futility UI/FMpTree',
	component: FMpTree,
	tags: ['!autodocs'],
	parameters: { layout: 'centered' },
	decorators: [() => ({
		template: '<div style="width: fit-content; max-width: 100%; margin-inline: auto"><story /></div>',
	})],
	argTypes: {
		items: { control: 'object', table: { category: 'props', subcategory: 'Данные дерева' } },
		idParam: { table: { category: 'props', subcategory: 'Данные дерева' } },
		pathParam: { table: { category: 'props', subcategory: 'Данные дерева' } },
		depthParam: { table: { category: 'props', subcategory: 'Данные дерева' } },
		labelParam: { table: { category: 'props', subcategory: 'Данные дерева' } },
		ariaLabel: { table: { category: 'props', subcategory: 'Доступность' } },
		rowComponent: { control: false, table: { category: 'props', subcategory: 'Содержимое строки' } },
		collapsible: { table: { category: 'props', subcategory: 'Сворачивание' } },
		showToggle: { table: { category: 'props', subcategory: 'Сворачивание' } },
		disabled: { table: { category: 'props', subcategory: 'Взаимодействие' } },
		busy: { table: { category: 'props', subcategory: 'Взаимодействие' } },
		dragHandle: { control: 'select', options: [false, true, 'custom'], table: { category: 'props', subcategory: 'Взаимодействие' } },
		keyboardMove: { control: 'object', table: { category: 'props', subcategory: 'Взаимодействие' } },
		canDrag: { control: false, table: { category: 'props', subcategory: 'Взаимодействие', type: { summary: '(row: MpTreeRow) => boolean' } } },
		canDrop: { control: false, table: { category: 'props', subcategory: 'Взаимодействие', type: { summary: '(context: MpTreeDrop) => boolean' } } },
		style: { description: 'Стили CSS, включая плотность строк, отступ соединения и цвет линий.', control: 'text', table: { category: 'attributes' } },
		row: { name: '#row', description: 'Кастомное содержимое строки.', control: false, table: { category: 'slots', type: { summary: '{ row, item, expanded, canToggle, dragging, dropPosition, toggle, dragBindings }' } } },
		'drag-handle': { name: '#drag-handle', description: 'Разметка отдельной ручки переноса. Привяжите bindings к кнопке.', control: false, table: { category: 'slots' } },
		'tmp-row': { name: '#tmp-row', description: 'Содержимое строки в изображении ветки рядом с курсором.', control: false, table: { category: 'slots' } },
		empty: { name: '#empty', description: 'Содержимое пустого состояния дерева.', control: false, table: { category: 'slots' } },
		invalid: { name: '#invalid', description: 'Содержимое сообщения об ошибке входных данных. Слот получает message с причиной ошибки.', control: false, table: { category: 'slots' } },
		move: { description: 'Запрос на перенос ветки внутри дерева. Приложение управляет items.', control: false, table: { category: 'events', type: { summary: '(request: MpTreeMove)' } } },
		'external-drop': { description: 'Передаёт внешние данные для разрешённой цели. Список узлов остаётся прежним.', control: false, table: { category: 'events', type: { summary: '(request: MpTreeExternalDrop)' } } },
		'drag-change': { description: 'Передаёт текущую сессию перетаскивания или null после завершения или отмены.', control: false, table: { category: 'events', type: { summary: '(session: MpTreeDrag | null)' } } },
	},
	args: { disabled: false, collapsible: false, showToggle: true, ariaLabel: 'Солнечная система' },
};

export const Default = {
	args: { items: solarSystemItems() },
	parameters: { docs: { description: { story: 'Попробуйте перетащить Луну на другой уровень или поменять местами две планеты. Пример сразу применяет предложенный порядок. Чтобы попробовать другую структуру, измените items в Controls.' } } },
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
	parameters: { docs: { description: { story: 'Переведите фокус на строку и используйте Alt + Shift + стрелки, чтобы переместить ветку.' } } },
};

export const Copyable = {
	...Default,
	args: { dragHandle: true, items: solarSystemItems() },
	parameters: { docs: { description: { story: 'Выделите мышью несколько подписей и скопируйте их. В текстовом редакторе будут видны линии дерева.' } } },
};

export const TreeData = {
	...Default,
	args: {
		ariaLabel: 'Паслёновые',
		items: [
			{ id: 1, path: '0001', depth: 1, numchild: 2, label: 'Паслёновые' },
			{ id: 2, path: '00010001', depth: 2, numchild: 2, label: 'Паслён' },
			{ id: 3, path: '000100010001', depth: 3, numchild: 0, label: 'Картофель' },
			{ id: 4, path: '000100010002', depth: 3, numchild: 0, label: 'Томат' },
			{ id: 5, path: '00010002', depth: 2, numchild: 1, label: 'Перец' },
			{ id: 6, path: '000100020001', depth: 3, numchild: 0, label: 'Перец однолетний' },
		],
	},
	parameters: { docs: { description: { story: 'Пример ответа API для дерева с материализованными путями. Семейство, роды и виды занимают три уровня дерева.' } } },
};

const CountedRow = markRaw({
	props: ['item', 'row', 'dragging'],
	template: `<span style="display: flex; align-items: center; justify-content: space-between; gap: 16px">
		<strong>{{ item.label }}</strong><small>{{ row.children.length }} дочерних узлов</small>
	</span>`,
});

export const CustomComponent = {
	...Default,
	args: { rowComponent: CountedRow },
	parameters: { docs: { description: { story: 'Кастомная строка показывает название узла и число её непосредственных детей. Переместите ветку и посмотрите, как меняются счётчики.' } } },
};

export const CustomSlot = {
	parameters: { docs: { description: { story: 'Отредактируйте название прямо в строке. В этом примере меняется локальный объект. В приложении такое действие может открыть форму и сохранить изменение через API.' } } },
	render: args => ({
		components: { FMpTree },
		setup() { return { args, items: ref(solarSystemItems()) }; },
		template: `<FMpTree v-bind="args" :items="items" @move="items = $event.items">
			<template #row="{ item }"><input v-model="item.label" :aria-label="'Переименовать узел ' + item.id" /></template>
		</FMpTree>`,
	}),
};

export const ExternalBooks = {
	parameters: { docs: { description: { story: 'Перетащите книгу на середину строки полки. Название полки появится на карточке книги. Архив заблокирован, а сброс между строками и под деревом отклоняется.' } } },
	render: args => ({
		components: { FMpTree },
		setup() {
			const tree = ref();
			const items = ref([
				{ id: 1, label: 'Библиотека', depth: 1 },
				{ id: 2, label: 'Художественная литература', depth: 2 },
				{ id: 3, label: 'Приключения', depth: 3 },
				{ id: 4, label: 'Сказки', depth: 3 },
				{ id: 5, label: 'Научно-популярная литература', depth: 2 },
				{ id: 6, label: 'Архив', depth: 2 },
			]);
			const assignments = ref({});
			const books = [{ id: 101, label: 'Остров сокровищ' }, { id: 102, label: 'Маленький принц' }];
			const canDrop = context => context.kind === 'internal'
				? context.target?.id !== 6
				: context.payload.type === 'book' && context.position === 'inside' && context.target !== null && context.target.id !== 6;
			const assign = ({ payload, target }) => { assignments.value[payload.book.id] = target.item.label; };
			return { args, tree, items, books, assignments, canDrop, assign };
		},
		template: `<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: start">
			<div style="flex: 2; min-width: min(300px, 100%)"><h3>Полки</h3>
				<FMpTree ref="tree" v-bind="args" aria-label="Полки библиотеки" :items="items" :can-drop="canDrop" :can-drag="row => row.id !== 6"
					@move="items = $event.items" @external-drop="assign" />
			</div>
			<div style="flex: 1; min-width: min(240px, 100%)"><h3>Книги</h3>
				<div v-for="book in books" :key="book.id" draggable="true"
					style="padding: 16px; margin-bottom: 12px; border: 1px solid #9ca3af; border-radius: 8px; cursor: grab"
					@dragstart="tree.beginExternalDrag({ type: 'book', book }, $event)" @dragend="tree.endDrag()">
					<strong>{{ book.label }}</strong><p>{{ assignments[book.id] || 'Перетащите книгу на полку' }}</p>
				</div>
			</div>
		</div>`,
	}),
};

export const Saving = {
	args: { busy: false, collapsible: true },
	parameters: { docs: { description: { story: 'Переместите ветку. Пока пример имитирует ответ сервера, перенос заблокирован, а ветки можно сворачивать.' } } },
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
	args: { items: [{ id: 1, depth: 1, label: 'Земля' }, { id: 1, depth: 2, label: 'Луна' }] },
	parameters: { docs: { description: { story: 'У двух узлов совпали ID. Измените ID второго узла в Controls, чтобы снова отобразить дерево.' } } },
};

export const Empty = {
	args: { items: [] },
	parameters: { docs: { description: { story: 'Пустое дерево отображает сообщение No items.' } } },
};
export const Disabled = {
	...Default,
	args: { disabled: true },
	parameters: { docs: { description: { story: 'Встроенная навигация, сворачивание и перенос выключены. Подписи и линии дерева видны.' } } },
};


export const Compact = {
	...Default,
	args: { style: '--fui-spacing-tree-padding-block: 2px; --fui-leading-tree-label: 20px; --fui-spacing-tree-indent: 1.25rem; font-size: 13px' },
	parameters: { docs: { description: { story: 'Переменные CSS уменьшают минимальную высоту строки и отступ вложенности. Пример также уменьшает размер шрифта. Линии остаются видны на всех уровнях.' } } },
};

const workshopItems = () => [
	{ id: 1, path: '0001', depth: 1, label: 'Мастерская' },
	{ id: 2, path: '00010001', depth: 2, label: 'Чертежи' },
	{ id: 3, path: '000100010001', depth: 3, label: 'Мебель' },
	{ id: 4, path: '0001000100010001', depth: 4, label: 'Стол' },
	{ id: 5, path: '0001000100010002', depth: 4, label: 'Стеллаж' },
	{ id: 6, path: '00010002', depth: 2, label: 'Материалы' },
	{ id: 7, path: '000100020001', depth: 3, label: 'Фанера' },
	{ id: 8, path: '000100020002', depth: 3, label: 'Крепёж' },
	{ id: 9, path: '0002', depth: 1, label: 'Архив' },
	{ id: 10, path: '00020001', depth: 2, label: 'Эскизы' },
];

function renderDiagnostics(args, diagnosticPreview) {
	return {
		components: { FMpTree },
		setup() {
			const items = ref(workshopItems());
			const lastMove = ref(null);
			const move = request => {
				lastMove.value = { source: request.source.id, target: request.target?.id ?? null, position: request.position, parent: request.parent?.id ?? null, toIndex: request.toIndex, depth: request.depth };
				items.value = request.items;
			};
			const reset = () => { items.value = workshopItems(); lastMove.value = null; };
			return { args, items, lastMove, move, reset, diagnosticPreview, diagnosticRow: markRaw(DiagnosticRow) };
		},
		template: `<div style="max-width: 960px">
			<p>Move branches to inspect their derived structure. Source paths stay unchanged until the server refreshes them.</p>
			<button type="button" @click="reset">Reset tree</button>
			<pre aria-live="polite">{{ lastMove ? JSON.stringify(lastMove, null, 2) : 'No move yet' }}</pre>
			<FMpTree v-bind="args" :items="items" aria-label="Структура мастерской" :row-component="diagnosticRow" @move="move">
				<template v-if="diagnosticPreview" #tmp-row="{ row }">row #{{ row.id }}</template>
			</FMpTree>
		</div>`,
	};
}

export const Diagnostics = {
	parameters: { docs: { description: { story: 'Кастомная строка показывает ID, индекс, глубину, связи, число потомков и состояние переноса. Переместите ветку, чтобы увидеть обновлённые метаданные и последний запрос. Исходный path сохраняется. Кнопка Reset tree восстанавливает исходный список.' } } },
	render: args => renderDiagnostics(args, true),
};


export const Collapsible = {
	...Default,
	args: { collapsible: true },
	parameters: { docs: { description: { story: 'Нажмите на стрелку слева от названия ветки, чтобы скрыть её потомков.' } } },
};

export const CollapseLevels = {
	args: { collapsible: true },
	render: args => ({
		components: { FMpTree },
		setup: () => ({ args, tree: ref(), items: solarSystemItems() }),
		template: `<div>
			<div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 0.5rem">
				<button type="button" @click="tree.collapseAll()">Только корни</button>
				<button type="button" @click="tree.collapseAll(2)">До второго уровня</button>
				<button type="button" @click="tree.expandAll()">Раскрыть всё</button>
			</div>
			<FMpTree ref="tree" v-bind="args" :items="items" />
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
	parameters: { docs: { description: { story: 'Кнопки Hide и Show расположены внутри строки. Стандартные стрелки скрыты. Кнопки используют expanded, canToggle и toggle из контекста строки.' } } },
};


export const LineOffset = {
	render: args => renderDiagnostics(args, false),
	args: { style: '--fui-spacing-tree-indent: 2rem; --fui-tree-line-offset: 1.25rem' },
	parameters: { docs: { description: { story: 'У высоких диагностических строк шаг вложенности равен 2rem, а отступ соединения сверху — 1.25rem. Точка соединения остаётся у верха строки.' } } },
};


const appearance = makeAppearanceStories(FMpTree, {
	Scheme: {
		content: args => ({
			components: { FMpTree },
			setup: () => ({ args, items: ref({ light: solarSystemItems(), dark: solarSystemItems() }), disabledItems: solarSystemItems().slice(0, 4) }),
			template: `
				<div style="width: fit-content; max-width: 100%; margin-inline: auto; padding: 24px; box-sizing: border-box">
				<h3 style="margin-bottom: 12px">{{ scheme === 'light' ? 'Light' : 'Dark' }}</h3>
				<FMpTree v-bind="args" :items="items[scheme]" :aria-label="'Солнечная система — ' + scheme"
					@move="items[scheme] = $event.items" />
				<h4 style="margin-top: 24px">Disabled</h4>
				<FMpTree v-bind="args" :items="disabledItems" disabled :aria-label="'Дерево без взаимодействия — ' + scheme" />
				</div>
			`,
		}),
		story: {
			parameters: {
				controls: { exclude: ['items', 'disabled', 'ariaLabel'] },
				docs: { description: { story: 'Сравните линии, подписи, рамки фокуса и индикаторы сброса в светлой и тёмной темах. У каждого дерева свой порядок и состояние веток. Потяните за ручку или переведите фокус на строку клавишей Tab. Ниже показаны отключённые деревья.' } },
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
	parameters: { docs: { description: { story: 'Ручка из шести точек задана через слот drag-handle и использует обработчики дерева.' } } },
	render: args => ({
		components: { FMpTree },
		setup: () => ({ args, items: ref(solarSystemItems()) }),
		template: `<div style="max-width: 640px">
			<FMpTree v-bind="args" :items="items" @move="items = $event.items">
				<template #drag-handle="{ bindings }">
					<button type="button" v-bind="bindings" class="fui-mptree-handle"><span class="fui-mptree-grip" aria-hidden="true"></span></button>
				</template>
			</FMpTree>
		</div>`,
	}),
};


export const Surface = {
	args: { ariaLabel: 'Структура мастерской' },
	parameters: { docs: { description: { story: 'Дерево на цветной подложке. Потяните за строку, чтобы увидеть, как перестраиваются ветки.' } } },
	render: args => ({
		components: { FMpTree },
		setup: () => ({ args, items: ref(workshopItems()) }),
		template: `<div style="max-width: 430px; padding: 8px; border-radius: 12px; background: light-dark(#f6f7f8, #1f2937)">
			<FMpTree v-bind="args" :items="items" @move="items = $event.items" />
		</div>`,
	}),
};
