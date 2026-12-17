import { computed, ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewData from '@storybook-internals/PreviewData.vue';
import FFileSelect from '.';

export default {
	title: 'Forms/FFileSelect',
	component: FFileSelect,
	argTypes: { modelValue: { control: false } },
};

export const Default = {
	render: args => ({
		components: { FFileSelect, PreviewData },
		setup() {
			const files = ref([]);
			const names = computed(() => files.value.length ? files.value.map(file => file.name) : undefined);
			return { args, files, names };
		},
		template: `
			<div class="sbfui-preview-columns">
				<FFileSelect v-bind="args" v-model="files" />
				<PreviewData :value="names" empty-text="No files selected" />
			</div>
		`,
	}),
};

export const Multiple = {
	...Default,
	args: { multiple: true },
	parameters: { docs: { description: { story: 'Select several files to see their count in the field.' } } },
};

export const LocalizedTexts = {
	...Default,
	args: {
		multiple: true,
		labels: {
			browse: 'Choisir des fichiers',
			empty: 'Aucun fichier sélectionné',
			count: count => `${count} fichiers sélectionnés`,
		},
	},
	parameters: { docs: { description: { story: 'Select at least two files to see the French selection count.' } } },
};

const appearance = makeAppearanceStories(FFileSelect, {
	States: {
		story: { parameters: { controls: { exclude: ['disabled', 'error'] } } },
		rows: [
			{ label: 'Default' },
			{ label: 'Error', props: { error: true } },
			{ label: 'Disabled', props: { disabled: true } },
			{ label: 'Error + disabled', props: { error: true, disabled: true } },
		],
	},
	Scheme: {
		story: { parameters: { controls: { exclude: ['error'] } } },
		rows: [[{}], [{ props: { error: true } }]],
	},
});

export const States = appearance.States;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
