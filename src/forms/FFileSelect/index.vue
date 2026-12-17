<script setup>
import FilePicker from './FilePicker.vue';

defineOptions({ name: 'FFileSelect' });

/** Selected files in picker order. Each selection replaces the previous one. */
const files = defineModel(Array);
defineProps({
	/** Allows picking or dropping more than one file at a time. */
	multiple: Boolean,
	/** File extensions and MIME types accepted by the picker and by drag and drop. */
	accept: String,
	/** Disables the file chooser and drag and drop. */
	disabled: Boolean,
	/** Displays the field in its error state. */
	error: Boolean,
	/** Overrides the chooser text (`browse`), empty status (`empty`), or selection status (`count(number)`). */
	labels: Object,
});
</script>

<template>
	<FilePicker
		v-model="files"
		v-slot="{ files: selection }"
		class="fui-file-select"
		:accept="accept"
		:multiple="multiple"
		:disabled="disabled"
		:error="error"
	>
		<span class="fui-file-select-choose">{{ labels?.browse ?? (multiple ? 'Choose files' : 'Choose file') }}</span>
		<span class="fui-file-select-status" aria-hidden="true">
			{{ selection.length > 1
				? (labels?.count?.(selection.length) ?? `${selection.length} files selected`)
				: (selection[0]?.name ?? labels?.empty ?? 'No file chosen') }}
		</span>
	</FilePicker>
</template>
