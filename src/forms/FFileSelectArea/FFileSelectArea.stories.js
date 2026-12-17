import { computed, ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewData from '@storybook-internals/PreviewData.vue';
import { COLOR_CHOICES, SIZE_CHOICES } from '../../FButton/constants.js';
import FButton from '../../FButton';
import FIcon from '../../FIcon';
import FFileSelectArea from '.';

export default {
	title: 'Forms/FFileSelectArea',
	component: FFileSelectArea,
	args: { browseColor: 'primary', browseSize: 'xs' },
	argTypes: {
		actions: {
			control: false,
			table: { category: 'slots', type: { summary: '{ openPicker, disabled }' } },
		},
		modelValue: { control: false },
		accept: { table: { category: 'props', subcategory: 'Selection' } },
		multiple: { table: { category: 'props', subcategory: 'Selection' } },
		disabled: { table: { category: 'props', subcategory: 'State' } },
		error: { table: { category: 'props', subcategory: 'State' } },
		success: { table: { category: 'props', subcategory: 'State' } },
		browseColor: { control: 'select', options: COLOR_CHOICES, table: { category: 'props', subcategory: 'Browse button' } },
		browseSize: { control: 'select', options: SIZE_CHOICES, table: { category: 'props', subcategory: 'Browse button' } },
		hint: { table: { category: 'props', subcategory: 'Text' } },
		labels: { table: { category: 'props', subcategory: 'Text' } },
	},
};

export const Default = {};

export const NeutralBrowse = {
	args: { browseColor: 'gray-200', browseSize: 's' },
};

export const CustomActions = {
	args: { labels: { prompt: 'Drag and drop a file here, or choose a source' } },
	parameters: {
		controls: { exclude: ['browseColor', 'browseSize'] },
		docs: { description: { story: 'Browse opens the system file picker. Library and Link show how to connect application actions.' } },
	},
	render: args => ({
		components: { FFileSelectArea, FButton, FIcon },
		setup: () => ({ args, action: ref('') }),
		template: `
			<div class="sbfui-preview-columns">
				<FFileSelectArea v-bind="args" @selected="action = ''">
					<template #actions="{ openPicker, disabled }">
						<FButton size="xs" color="gray-200" :disabled="disabled" @click="openPicker">
							<FIcon name="search_outline" /> Browse
						</FButton>
						<FButton size="xs" color="gray-200" :disabled="disabled" @click="action = 'Opening the library'">
							<FIcon name="archive_outline" /> Library
						</FButton>
						<FButton size="xs" color="gray-200" :disabled="disabled" @click="action = 'Entering a link'">
							<FIcon name="link" /> Link
						</FButton>
					</template>
				</FFileSelectArea>
				<output aria-live="polite">{{ action }}</output>
			</div>
		`,
	}),
};

export const Images = {
	args: { accept: 'image/*', multiple: true, hint: 'You can select several images' },
	parameters: {
		controls: { exclude: ['error', 'success'] },
		docs: { description: { story: 'Drop images onto the area. The panel lists accepted and rejected files, and the story sets the field state from the result.' } },
	},
	render: args => ({
		components: { FFileSelectArea, PreviewData },
		setup() {
			const files = ref([]);
			const rejected = ref([]);
			const result = computed(() => files.value.length || rejected.value.length ? {
				selected: files.value.map(file => file.name),
				rejected: rejected.value.map(file => file.name),
			} : undefined);
			return { args, files, rejected, result };
		},
		template: `
			<div class="sbfui-preview-columns">
				<FFileSelectArea
					v-bind="args"
					v-model="files"
					:error="rejected.length > 0"
					:success="files.length > 0"
					@selected="rejected = []"
					@rejected="rejected = $event"
				/>
				<PreviewData :value="result" empty-text="No files selected" />
			</div>
		`,
	}),
};

export const LocalizedTexts = {
	args: {
		multiple: true,
		labels: {
			prompt: 'Glissez vos fichiers ici',
			browse: 'Parcourir les fichiers',
			count: count => `${count} fichiers sélectionnés`,
		},
	},
	parameters: { docs: { description: { story: 'Select at least two files to see the French selection count.' } } },
};

const appearance = makeAppearanceStories(FFileSelectArea, {
	States: {
		story: { parameters: { controls: { exclude: ['disabled', 'error', 'success'] } } },
		rows: [
			{ label: 'Default' },
			{ label: 'Disabled', props: { disabled: true } },
			{ label: 'Success', props: { success: true } },
			{ label: 'Error', props: { error: true } },
		],
	},
	Scheme: {
		story: { parameters: { controls: { exclude: ['browseColor', 'success'] } } },
		rows: [
			[{ props: { browseColor: 'gray-200' } }],
			[{ props: { browseColor: 'gray-200', success: true } }],
		],
	},
});

export const States = appearance.States;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
