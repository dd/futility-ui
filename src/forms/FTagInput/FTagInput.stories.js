import { fieldStates, makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewData from '@storybook-internals/PreviewData.vue';
import PreviewTable from '@storybook-internals/PreviewTable.vue';
import { action } from 'storybook/actions';
import { computed, h, onScopeDispose, ref, useId } from 'vue';
import FButton from '@/FButton/index.vue';
import FModal from '@/FModal/index.vue';
import FMLayoutForm from '@/FModal/layouts/FMLayoutForm.vue';
import FFormRow from '@/forms/FFormRow/index.vue';
import FInput from '@/forms/FInput/index.vue';
import FTagInput from './index.vue';
import ComponentSource from './index.vue?raw';
import { readPropDescriptions } from '../select/storyPropDescriptions.js';
import { makeRenderer } from '@/sb.stuff.js';
import { CHIP_COLORS, CHIP_SHAPES, SIZE_CHOICES } from './constants.js';
import { createLocalHandlers } from '@/forms/select/requestHandlers/index.js';

const TAGS = [
	{ value: 'cicada', label: 'Cicada' },
	{ value: 'firefly', label: 'Firefly' },
	{ value: 'jewel-beetle', label: 'Jewel Beetle' },
	{ value: 'ladybug', label: 'Ladybug' },
	{ value: 'stag-beetle', label: 'Stag Beetle', disabled: true },
];
const tagHandlers = createLocalHandlers({ options: TAGS, multiple: true });

const propDescriptions = readPropDescriptions(ComponentSource);
const propGroups = {
	'Value': ['modelValue', 'isValueEqual'],
	'Data sources': ['requestHandler', 'requestCurrentHandler'],
	'Text input and matching': ['delimiters', 'normalizeText', 'caseSensitive'],
	'Tag creation': ['allowCreate', 'createTagHandler', 'createValue', 'createOption'],
	'Validation': ['validateText', 'max', 'required'],
	'Form integration': ['id', 'name', 'form', 'serializeValue'],
	'Field interaction': ['readonly', 'disabled', 'clearable'],
	'Appearance': ['size', 'chipColor', 'chipShape', 'success', 'error'],
	'Labels and messages': ['placeholder', 'clearLabel', 'texts'],
	'Dropdown': ['dropdownClass', 'teleportTo'],
};
const groupedProps = Object.fromEntries(Object.entries(propGroups).flatMap(([subcategory, names]) =>
	names.map(name => [name, { table: { category: 'props', subcategory } }]),
));

export default {
	title: 'Forms/Tag Widgets/FTagInput',
	component: FTagInput,
	parameters: { layout: 'centered' },
	argTypes: {
		...groupedProps,
		modelValue: {
			...propDescriptions.modelValue,
			control: 'object',
			table: { ...groupedProps.modelValue.table, type: { summary: 'array' } },
		},
		size: { ...groupedProps.size, options: SIZE_CHOICES, control: 'select' },
		chipColor: { ...groupedProps.chipColor, options: CHIP_COLORS, control: 'select' },
		chipShape: { ...groupedProps.chipShape, options: CHIP_SHAPES, control: 'select' },
		class: { description: 'CSS classes for the outer container.', table: { category: 'attributes' } },
		style: { description: 'Styles for the outer container.', table: { category: 'attributes' } },
		'aria-label': { description: 'Accessible name for the input and option list.', table: { category: 'attributes' } },
		'chip-icon': {
			name: '#chip-icon',
			description: 'Replaces the chip avatar or icon.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, index }' } },
		},
		'option-label': {
			name: '#option-label',
			description: 'Replaces the contents of an option in the list.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		create: {
			name: '#create',
			description: 'Replaces the contents of the create row.',
			control: false,
			table: { category: 'slots', type: { summary: '{ text }' } },
		},
		onInvalid: { control: false, table: { category: 'Story settings', subcategory: 'Events' } },
		invalid: {
			control: false,
			description: 'Reports the input text and the reason a tag was rejected.',
			table: { category: 'events', type: { summary: '({ text, reason })' } },
		},
		'update:modelValue': {
			action: 'update:modelValue',
			control: false,
			description: 'Emits the updated array after adding, removing, clearing, or resetting tags.',
			table: { category: 'events', type: { summary: '(values: unknown[])' } },
		},
		focus: {
			name: 'focus()',
			control: false,
			description: 'Moves focus to the input.',
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		close: {
			name: 'close()',
			control: false,
			description: 'Closes the list and clears the chip selected for removal.',
			table: { category: 'expose', type: { summary: '() => void' } },
		},
	},
	render: makeRenderer(['modelValue']),
	args: { modelValue: ['cicada', 'firefly'], style: 'width: min(420px, 88vw)', 'aria-label': 'Tags', dropdownClass: 'sbfui-select-panel' },
};

export const FreeText = {
	args: tagHandlers,
	parameters: {
		docs: { description: { story: 'Type `Jewel`, choose `Jewel Beetle` with <kbd>↑</kbd> or <kbd>↓</kbd>, and press <kbd>Enter</kbd>. Then type `Blue Morpho` and press <kbd>Enter</kbd> to create a new tag.' } },
	},
};

export const Placeholder = {
	args: { modelValue: [], placeholder: 'Add insects' },
	parameters: { docs: { description: { story: 'Press <kbd>Tab</kbd> to see the focus outline, then add a tag. The placeholder returns when you clear the field.' } } },
};

export const WithSuggestions = {
	name: 'Options and creation',
	args: { modelValue: ['cicada'], ...tagHandlers },
	parameters: { docs: { description: { story: 'Type `ladybug` and press <kbd>Enter</kbd> to select `Ladybug`.' } } },
};

export const LocalizedTexts = {
	args: {
		...tagHandlers,
		modelValue: [],
		texts: { noOptions: 'Aucun résultat', createHint: 'Entrée' },
	},
	parameters: { docs: { description: { story: 'Type Blue Morpho to see the custom keyboard hint. Turn off allowCreate to see the French empty-results message.' } } },
};

export const SelectionOnly = {
	args: { modelValue: ['cicada'], ...tagHandlers, allowCreate: false },
};

export const CreateWithForm = {
	args: { modelValue: [], placeholder: 'Add insects', ...tagHandlers },
	parameters: { docs: { description: { story: 'Type `Blue Morpho` and choose **Create**. Edit the name in the dialog and save. The field displays the returned label, and the model below shows the generated ID. Cancel to return without adding a tag.' } } },
	render: args => ({
		components: { FTagInput, FModal, FMLayoutForm, FFormRow, FInput, FButton, PreviewData },
		setup() {
			const values = ref([...args.modelValue]);
			const isOpen = ref(false);
			const label = ref('');
			const labelId = useId();
			const title = 'Create tag';
			let nextId = 1;
			let result = null;
			let finish;
			const close = () => { isOpen.value = false; };
			const createTagHandler = (text, { signal }) => new Promise(resolve => {
				label.value = text;
				result = null;
				signal.addEventListener('abort', close, { once: true });
				finish = option => {
					signal.removeEventListener('abort', close);
					finish = undefined;
					resolve(option);
				};
				isOpen.value = true;
			});
			const save = () => {
				const name = label.value.trim();
				if (!name) return;
				result = { value: nextId++, label: name };
				close();
			};
			const onClosed = () => finish?.(result);
			onScopeDispose(() => finish?.(null));
			return { args, values, isOpen, label, labelId, title, createTagHandler, save, onClosed };
		},
		template: `
			<div class="sbfui-tag-input-form">
				<FTagInput v-bind="args" v-model="values" :create-tag-handler="createTagHandler" />
				<div>
					<p class="sbfui-tag-input-form-label">Model value</p>
					<PreviewData :value="values" />
				</div>
				<FModal v-model="isOpen" :aria-label="title" @closed="onClosed" v-slot="{ close }">
					<FMLayoutForm :title="title" @close="close" @submit="save">
						<FFormRow :id="labelId" layout="one_column" required>
							<template #label>Tag name</template>
							<FInput :id="labelId" v-model="label" required />
						</FFormRow>
						<template #footer>
							<FButton design="outline" @click="close">Cancel</FButton>
							<FButton type="submit">Save</FButton>
						</template>
					</FMLayoutForm>
				</FModal>
			</div>
		`,
	}),
};

const normalizeTagText = text => text.trim().replace(/\s+/g, ' ');

export const Customization = {
	args: {
		modelValue: [],
		placeholder: 'Add insects',
		...tagHandlers,
		requestHandler: query => tagHandlers.requestHandler(normalizeTagText(query)),
	},
	parameters: { docs: { description: { story: 'Type `Blue Morpho` with two spaces between the words and choose **Add to collection**. Every tag you create in this story appears as a blue chip.' } } },
	render: args => ({
		components: { FTagInput, PreviewData, PreviewTable },
		setup() {
			const values = ref([...args.modelValue]);
			const typedText = ref();
			const createdOption = ref();
			const steps = computed(() => {
				const option = createdOption.value;
				const normalizedText = typedText.value === undefined ? option?.label : normalizeTagText(typedText.value);
				return [
					{ label: 'normalizeText', input: typedText.value, output: normalizedText },
					{ label: 'createValue', input: option?.label, output: option?.value },
					{ label: 'createOption', input: option ? [option.value, option.label] : undefined, output: option },
				];
			});
			const rememberInput = event => {
				typedText.value = event.target.value;
				createdOption.value = undefined;
			};
			const createValue = text => text.toLowerCase().replaceAll(' ', '-');
			const createOption = (value, label) => {
				const option = { value, label, color: 'blue' };
				if (typedText.value !== undefined && normalizeTagText(typedText.value) !== label) typedText.value = undefined;
				createdOption.value = option;
				return option;
			};
			return { args, values, steps, rememberInput, normalizeText: normalizeTagText, createValue, createOption };
		},
		template: `
			<div :style="args.style">
				<FTagInput v-bind="args" v-model="values" :normalize-text="normalizeText"
					:create-value="createValue" :create-option="createOption" @input="rememberInput">
					<template #option-label="{ option }">
						{{ option.label }} <code>({{ option.value }})</code>
					</template>
					<template #create="{ text }">Add to collection: {{ text }}</template>
				</FTagInput>
				<PreviewTable class="sbfui-tag-creation-table" :rows="steps" :columns="[
					{ label: 'Input', key: 'input' }, { label: 'Output', key: 'output' },
					]" aria-label="Tag creation">
					<template #default="{ row, column }">
						<PreviewData :value="row[column.key]" empty-text="-" />
					</template>
				</PreviewTable>
			</div>
		`,
	}),
};

export const TagLimit = {
	args: {
		modelValue: ['Cicada', 'Firefly'],
		max: 2,
		onInvalid: action('invalid'),
	},
	parameters: { docs: { description: { story: 'Try adding `Ladybug` when the field already contains two tags. Remove one tag and try again. When you exceed the limit, **Actions** shows an `invalid` event with reason `max`.' } } },
};

export const Validation = {
	name: 'Text validation',
	args: {
		modelValue: [],
		placeholder: 'Add insects',
		validateText: text => text.length < 12 || 'A tag must contain at most 11 characters.',
		onInvalid: action('invalid'),
	},
	parameters: { docs: { description: { story: 'Try adding `Madagascar Moth`, then `Moth`. In the [Text validation story](?path=/story/forms-tag-widgets-ftaginput--validation), open **Actions** to see which text was rejected and why.' } } },
};

const SAMPLE_TAGS = ['Cicada', 'Firefly', 'Ladybug'];
const SIZE_HEIGHTS = { s: '36px', m: '42px', l: '48px', xl: '52px', '2xl': '56px' };

const appearance = makeAppearanceStories(FTagInput, {
	States: {
		...fieldStates({ empty: () => [], readonly: true }),
		columns: [
			{ label: 'Default', props: { success: false, error: false } },
			{ label: 'Success', props: { success: true, error: false } },
			{ label: 'Error', props: { success: false, error: true } },
		],
		model: 'modelValue',
		omit: ['style', 'readonly', 'disabled'],
		table: { class: 'sbfui-tag-input-states' },
		widths: ['7rem', undefined, undefined, undefined],
		renderCell: ({ props, row, column }) => h(FTagInput, { ...props, 'aria-label': row.label + ', ' + column.label }),
		story: {
			args: { modelValue: SAMPLE_TAGS, placeholder: 'Add insects' },
			parameters: {
				layout: 'padded',
				controls: { exclude: ['modelValue', 'style', 'disabled', 'readonly', 'success', 'error'] },
				docs: { description: { story: 'Compare the default, success, and error styles. The read-only field can receive focus and keeps its tags. Pressing <kbd>Tab</kbd> skips a disabled field.' } },
			},
		},
	},
	Sizes: {
		sizes: SIZE_CHOICES.map(size => ({ size, height: SIZE_HEIGHTS[size], props: { 'aria-label': 'Size ' + size } })),
		model: 'modelValue',
		omit: ['style'],
		table: { class: 'sbfui-tag-input-sizes' },
		widths: ['3rem', '2rem', undefined],
		story: {
			args: { modelValue: SAMPLE_TAGS },
			parameters: {
				layout: 'padded',
				controls: { exclude: ['modelValue', 'style', 'size'] },
				docs: { description: { story: 'The height on the left is for a single row. The field grows when chips wrap onto another row.' } },
			},
		},
	},
	Scheme: {
		teleport: true,
		rows: [false, true].map(disabled => [{ props: ({ scheme, teleportTo }) => ({
			disabled,
			'aria-label': scheme + (disabled ? ' scheme, disabled' : ' scheme'),
			teleportTo,
		}) }]),
		model: 'modelValue',
		omit: ['style'],
		table: { class: 'sbfui-tag-input-scheme' },
		story: {
			args: { modelValue: ['cicada'], ...tagHandlers },
			parameters: {
				controls: { exclude: ['modelValue', 'style', 'disabled'] },
				docs: { description: { story: 'Open the list in the top field of each column to compare the dropdowns.' } },
			},
		},
	},
});

export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = {
	...appearance.Scheme,
	name: 'Scheme (Light/Dark)',
};

export const Form = {
	parameters: { docs: { description: { story: 'Click **Submit** with an empty field. Then add a tag and submit again to see the submitted value. **Reset** restores the initial value.' } } },
	args: { modelValue: [], name: 'tags', required: true, placeholder: 'Add insects' },
	render: args => ({
		components: { FTagInput, PreviewData },
		setup: () => ({ args, values: ref([...args.modelValue]), submitted: ref(null), getValues: form => new FormData(form).getAll(args.name) }),
		template: `
			<div class="sbfui-tag-input-form">
				<form @submit.prevent="submitted = getValues($event.currentTarget)">
					<FTagInput v-bind="args" v-model="values" />
					<div class="sbfui-tag-input-form-actions">
						<button type="submit">Submit</button>
						<button type="reset">Reset</button>
					</div>
				</form>
				<div role="status">
					<p class="sbfui-tag-input-form-label">Submitted values</p>
					<PreviewData :value="submitted ?? undefined" empty-text="No submission yet" />
				</div>
			</div>
		`,
	}),
};
