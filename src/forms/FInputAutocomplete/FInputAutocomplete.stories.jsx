import { computed, ref } from 'vue';

import { makeRenderer, storyDescription } from '@/sb.stuff.js';
import { makeComboAppearanceStories } from '../comboAppearanceStories.js';
import { createLocalHandlers } from '../select/requestHandlers/index.js';
import FInputAutocomplete from './index.vue';
import Readme from './README.md?raw';
import { SIZE_CHOICES } from './constants.js';


const cities = ['Amsterdam', 'Belgrade', 'Berlin', 'Copenhagen', 'Dublin', 'Lisbon', 'Paris', 'Rome', 'Vienna', 'Warsaw']
	.map((label, value) => ({ label, value }));
const local = createLocalHandlers({ options: cities }).requestHandler;

export default {
	title: 'Forms/FInputAutocomplete',
	component: FInputAutocomplete,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		docs: { description: { component: Readme.replace(/^# .+\n/, '') } },
	},
	render: makeRenderer(['modelValue']),
	args: {
		modelValue: '',
		requestHandler: local,
		placeholder: 'Enter a city',
		style: 'width: 300px',
		dropdownClass: 'sbfui-select-panel',
	},
	argTypes: {
		style: { description: 'Styles of the outer container.', table: { category: 'attributes' } },
		modelValue: { control: 'text', description: 'Text in the field. Updated on input and when a suggestion is chosen.' },
		requestHandler: { control: false, description: 'Receives the text, the page number and an abort signal. Returns suggestions.' },
		getSuggestionText: { control: false, description: 'Builds the text to insert. By default the suggestion label is used.' },
		size: { options: SIZE_CHOICES, control: 'select', description: 'Field size.' },
		readonly: { control: 'boolean', description: 'Shows the text in read-only mode.' },
		showClearButton: { control: 'boolean', description: 'Shows the clear button for a filled field.' },
		name: { description: 'Name of the text field when the form is submitted.' },
		form: { description: 'ID of the HTML form the field is associated with.' },
		'update:modelValue': { action: 'update:modelValue', control: false, table: { category: 'events' } },
		select: {
			action: 'select',
			description: 'Emits the chosen suggestion.',
			control: false,
			table: { category: 'events' },
		},
	},
};

export const Default = {
	parameters: storyDescription('Type any city. You can choose a suggestion or keep your own text, for example Tbilisi.'),
};

export const WithoutClear = {
	parameters: storyDescription('Hide the clear button while keeping the text editable.'),
	args: { modelValue: 'Berlin', showClearButton: false },
};

export const LocalizedTexts = {
	name: 'French suggestion texts',
	args: {
		texts: {
			noOptions: 'Aucune suggestion',
			clearButtonAriaLabel: 'Effacer la saisie',
			clearButtonTitle: 'Effacer',
		},
	},
	parameters: { docs: { description: { story: 'Type zzz to see the French empty message. Hover over the clear button to see its title.' } } },
};

export const RequestOptions = {
	parameters: storyDescription('Suggestions arrive with a delay. Type a new query to cancel the previous one, or click Load more for the next page.'),
	args: {
		async requestHandler(text, page, { signal }) {
			await new Promise(resolve => setTimeout(resolve, 550));
			signal.throwIfAborted();
			const { options } = await local(text);
			const pageSize = 3;
			return { options: options.slice((page - 1) * pageSize, page * pageSize), hasNext: page * pageSize < options.length };
		},
	},
};

export const CustomOptions = {
	parameters: storyDescription('The list row shows the city and its ID. After a choice, the field gets only the city name.'),
	render: args => ({
		components: { FInputAutocomplete },
		setup: () => ({ args, text: ref(args.modelValue) }),
		template: `
			<FInputAutocomplete v-bind="args" v-model="text">
				<template #option-label="{ option }">{{ option.label }} · #{{ option.value }}</template>
			</FInputAutocomplete>
		`,
	}),
};

export const ChangeRequestHandler = {
	parameters: storyDescription('Switch the filter and type lin. Contains mode finds Berlin, while Starts with searches only by the beginning of the name.'),
	render: args => ({
		components: { FInputAutocomplete },
		setup() {
			const startsWith = ref(false);
			const prefix = createLocalHandlers(
				{
					options: cities,
					filterOption: (option, query) => option.label.toLowerCase().startsWith(query.toLowerCase()),
				}
			).requestHandler;
			return {
				args,
				text: ref(args.modelValue),
				startsWith,
				handler: computed(() => startsWith.value ? prefix : local),
			};
		},
		template: `
			<div>
				<label style="display: block; margin-bottom: 12px"><input v-model="startsWith" type="checkbox"> Starts with</label>
				<FInputAutocomplete v-bind="args" v-model="text" :request-handler="handler" />
			</div>
		`,
	}),
};

const appearance = makeComboAppearanceStories(FInputAutocomplete, () => '', () => 'Berlin');
export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = {
	...appearance.Scheme,
	name: 'Scheme (Light/Dark)',
};

export const FormSubmission = {
	parameters: storyDescription('Type your own text and submit the form. FormData receives the string from the field. Reset restores the initial text.'),
	render: args => ({
		components: { FInputAutocomplete },
		setup: () => ({
			args,
			text: ref(''),
			submitted: ref(null),
			formValue: form => new FormData(form).get('city'),
		}),
		template: `
			<form @submit.prevent="submitted = formValue($event.target)" @reset="submitted = null">
				<FInputAutocomplete v-bind="args" v-model="text" name="city" required aria-label="City" />
				<button type="submit">Submit</button> <button type="reset">Reset</button>
				<pre>{{ submitted }}</pre>
			</form>
		`,
	}),
};
