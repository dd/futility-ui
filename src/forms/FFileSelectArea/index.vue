<script setup>
import FButton from '../../FButton';
import FIcon from '../../FIcon';
import { COLOR_CHOICES, SIZE_CHOICES } from '../../FButton/constants.js';
import FilePicker from '../FFileSelect/FilePicker.vue';

defineOptions({ name: 'FFileSelectArea' });

/** Selected files in picker order. Each selection replaces the previous one. */
const files = defineModel(Array);
defineProps({
	/** Allows picking or dropping more than one file at a time. */
	multiple: Boolean,
	/** File extensions and MIME types accepted by the picker and by drag and drop. */
	accept: String,
	/** Disables the file chooser and drag and drop. */
	disabled: Boolean,
	/** Displays the area in its error state. */
	error: Boolean,
	/** Displays the area's success state after the application accepts the files. */
	success: Boolean,
	/** Displays application-specific instructions below the prompt. */
	hint: String,
	/** Color of the Browse control, from the FButton palette. */
	browseColor: {
		type: String,
		default: 'primary',
		validator: color => COLOR_CHOICES.includes(color),
	},
	/** Size of the Browse control, from the FButton size scale. */
	browseSize: {
		type: String,
		default: 'xs',
		validator: size => SIZE_CHOICES.includes(size),
	},
	/** Overrides the instructions (`prompt`), built-in button label (`browse`), or selection status (`count(number)`). */
	labels: Object,
});
</script>

<template>
	<FilePicker
		v-model="files"
		v-slot="{ files: selection, openPicker }"
		class="fui-file-select-area"
		:class="{ 'has-success': success }"
		:accept="accept"
		:multiple="multiple"
		:disabled="disabled"
		:error="error"
		button-trigger
	>
		<svg class="fui-file-select-area-border" aria-hidden="true">
			<rect width="100%" height="100%" rx="8" />
		</svg>
		<FIcon name="upload_outline" />
		<span class="fui-file-select-area-prompt">{{ labels?.prompt ?? 'Click to browse or drag and drop' }}</span>
		<span v-if="hint" class="fui-file-select-area-hint">{{ hint }}</span>
		<div v-if="$slots.actions" class="fui-file-select-area-actions">
			<slot name="actions" :open-picker="openPicker" :disabled="disabled" />
		</div>
		<FButton
			v-else
			class="fui-file-select-area-browse"
			:class="{ 'is-gray': browseColor?.startsWith('gray-') }"
			:color="browseColor"
			:size="browseSize"
			:disabled="disabled"
			:tabindex="$attrs.tabindex"
			:aria-label="$attrs['aria-label']"
			:aria-labelledby="$attrs['aria-labelledby']"
			:aria-describedby="$attrs['aria-describedby']"
			:aria-invalid="error ? 'true' : $attrs['aria-invalid']"
			@click="openPicker"
		>
			<FIcon name="search_outline" />
			{{ labels?.browse ?? (multiple ? 'Browse files' : 'Browse file') }}
		</FButton>
		<span v-if="selection.length" class="fui-file-select-area-status" aria-hidden="true">
			{{ selection.length === 1 ? selection[0].name : (labels?.count?.(selection.length) ?? `${selection.length} files selected`) }}
		</span>
	</FilePicker>
</template>
