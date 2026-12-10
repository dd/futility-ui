import { h, ref, watch } from 'vue';
import { useArgs } from 'storybook/preview-api';
import { makeUpdateArg } from '../../src/sb.stuff.js';
import PreviewTable from './PreviewTable.vue';
import SchemePreview from './SchemePreview.vue';
import SchemeOverlayPreview from './SchemeOverlayPreview.vue';

function modelBindings(args, { model, omit, inheritArgs }, update) {
	const values = new Map();
	const excluded = new Set(omit);
	const linkedValue = update ? ref(args[model]) : null;
	if (linkedValue) watch(() => args[model], value => { linkedValue.value = value; });
	if (model) {
		excluded.add(model);
		excluded.add(`onUpdate:${model}`);
		excluded.add(`update:${model}`);
	}

	return ({ key, initial, props }, context) => {
		const bindings = inheritArgs === false ? {} : Object.fromEntries(Object.entries(args).filter(([name]) => !excluded.has(name)));
		Object.assign(bindings, typeof props === 'function' ? props(context) : props);
		if (!model) return bindings;

		if (!linkedValue && !values.has(key)) {
			const value = initial ? initial(context) : args[model];
			values.set(key, ref(Array.isArray(value) ? [...value] : value));
		}
		const value = linkedValue ?? values.get(key);
		return {
			...bindings,
			[model]: value.value,
			[`onUpdate:${model}`]: next => { value.value = next; update?.(next); },
		};
	};
}

function tablePreview({ rows, columns, table, widths }, renderExample, args) {
	return () => h(PreviewTable, { ...table, rows, columns, widths }, {
		default: ({ row, column, index }) => {
			return renderExample({
				key: row.modelKey ?? `${row.key ?? row.label}:${index}`,
				initial: row.initial,
				props: { ...row.props, ...column?.props },
			}, { args, row, column, index }, column?.content);
		},
	});
}

function sizePreview({ sizes, examples, ...config }, renderExample, args) {
	const rows = sizes.map(({ size, height, props, initial }) => ({
		label: size,
		detail: height,
		props: { ...props, size },
		initial,
	}));
	return tablePreview({ ...config, rows, columns: examples }, renderExample, args);
}

function schemePreview(config, renderExample, args) {
	const Preview = config.teleport ? SchemeOverlayPreview : SchemePreview;
	const { rows } = config;

	return () => h(Preview, { columnClass: config.columnClass }, {
		default: context => {
			const scope = { args, ...context };
			const render = example => renderExample(example, scope);
			if (!rows) return render({ key: context.scheme });
			return h(PreviewTable, config.table, {
				default: () => h('tbody', rows.map((row, rowIndex) => h('tr', row.map((example, index) =>
					h('td', [render({ ...example, key: `${context.scheme}:${rowIndex}:${index}` })]),
				)))),
			});
		},
	});
}

function renderStory(Component, name, config) {
	return (args, context) => {
		if (config.content) {
			const { template, components, ...preview } = config.content(args, context);
			if (name !== 'Scheme') return { ...preview, components: { PreviewTable, ...components }, template };
			const StoryScheme = config.teleport ? SchemeOverlayPreview : SchemePreview;
			return {
				...preview,
				components: { PreviewTable, ...components, StoryScheme },
				data() {
					return { ...preview.data?.call(this), appearanceColumnClass: config.columnClass };
				},
				template: `<StoryScheme v-slot="{ scheme, teleportTo }" :column-class="appearanceColumnClass">${template}</StoryScheme>`,
			};
		}

		const update = config.linkModel ? makeUpdateArg(config.model, useArgs()[1])[2] : undefined;
		return {
			setup() {
				const bind = modelBindings(args, config, update);
				const renderExample = (example, scope, content) => {
					const props = bind(example, scope);
					if (config.renderCell) return config.renderCell({ Component, props, ...scope });
					return h(Component, props, content ? { default: () => content(scope) } : undefined);
				};
				if (name === 'Scheme') return schemePreview(config, renderExample, args);
				if (name === 'Sizes') return sizePreview(config, renderExample, args);
				return tablePreview(config, renderExample, args);
			},
		};
	};
}

/**
 * Builds the configured Sizes, States and Scheme stories. With no config, builds Scheme
 * using the default layout and the component's story args. Pass CSF metadata in `story`.
 * Set the display name as a literal on the exported story so Storybook can index it.
 * Sizes takes `sizes` with `size` and optional `height` and `props`. It displays the height
 * and size, then a component preview for each entry in `examples`. Without `examples`,
 * it renders one preview. Each example can supply props and default slot `content`.
 * States takes `rows` with `label` and optional `props`. `columns` add labelled variants.
 * Set `model` to a prop name to give each cell its own model. `initial` supplies a starting
 * value, `modelKey` shares it between table cells, and `linkModel` connects it to Storybook Controls.
 * Scheme renders the component or a matrix of examples in each theme. `renderCell` receives
 * the merged props and the current row and column or theme. Enable `teleport` to get a target
 * in the current theme. `content(args, context)` can return Vue options for custom markup.
 */
export function makeAppearanceStories(Component, config = { Scheme: {} }) {
	return Object.fromEntries(Object.entries(config).map(([name, options]) => {
		const story = options.story ?? {};
		return [
			name,
			{
				...story,
				parameters: { layout: name === 'Scheme' ? 'fullscreen' : 'centered', ...story.parameters },
				render: renderStory(Component, name, options),
			},
		];
	}));
}

/** Standard field rows. Enable readonly for fields that support it and append component-specific rows. */
export function fieldStates({ empty, filled, readonly = false, extraRows = [], props = {}, shareValues = false, wrapLastLabel = false }) {
	const emptyValue = { initial: empty, modelKey: shareValues ? 'empty' : undefined };
	const filledValue = { initial: filled, modelKey: shareValues ? 'filled' : undefined };
	return {
		columns: [{ label: 'Default', props: { error: false } }, { label: 'Error', props: { error: true } }],
		rows: [
			{ label: 'Default', ...emptyValue, props: { ...props, disabled: false } },
			{ label: 'With value', ...filledValue, props: { ...props, disabled: false } },
			...(readonly ? [{ label: 'Read only', ...filledValue, props: { ...props, readonly: true, disabled: false } }] : []),
			{ label: 'Disabled', ...emptyValue, props: { ...props, disabled: true } },
			{
				label: wrapLastLabel ? 'Disabled' : 'Disabled + value',
				labelSuffix: wrapLastLabel ? '+ value' : undefined,
				key: 'disabled-with-value',
				...filledValue,
				props: { ...props, disabled: true },
			},
			...extraRows,
		],
	};
}
