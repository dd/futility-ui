<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watchEffect } from 'vue';

defineOptions({ inheritAttrs: false });

const props = defineProps({
	accept: String,
	multiple: Boolean,
	disabled: Boolean,
	error: Boolean,
	buttonTrigger: Boolean,
});
const files = defineModel(Array);
const emit = defineEmits(['selected', 'rejected']);
const attrs = useAttrs();
const input = ref(null);
const dragDepth = ref(0);

const acceptTokens = computed(() => (props.accept ?? '').toLowerCase().split(',')
	.map(token => token.trim()).filter(Boolean));

function inputAttrs() {
	const { class: rootClass, style: rootStyle, ...rest } = attrs;
	return rest;
}

function openPicker() {
	input.value?.click();
}

function matchesAccept(file) {
	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();
	return acceptTokens.value.length === 0 || acceptTokens.value.some(token => {
		if (token.startsWith('.')) return name.endsWith(token);
		if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
		return type === token;
	});
}

function synchronizeInput(element, selection) {
	if (element.files.length === selection.length
		&& selection.every((file, index) => file === element.files[index])) return;

	if (selection.length === 0) {
		element.value = '';
		return;
	}

	// Keep native constraint validation and FormData in sync with drops and the model.
	const transfer = new DataTransfer();
	for (const file of selection) transfer.items.add(file);
	element.files = transfer.files;
}

watchEffect(() => {
	if (input.value) synchronizeInput(input.value, files.value ?? []);
}, { flush: 'post' });

function selectFiles(incoming) {
	const accepted = [];
	const rejected = [];
	for (const file of incoming) (matchesAccept(file) ? accepted : rejected).push(file);

	if (accepted.length) {
		const selection = props.multiple ? accepted : accepted.slice(0, 1);
		synchronizeInput(input.value, selection);
		files.value = selection;
		emit('selected', input.value.files);
	} else {
		synchronizeInput(input.value, files.value ?? []);
	}

	if (rejected.length) emit('rejected', rejected);
}

function isFileDrag(event) {
	return event.dataTransfer?.types.includes('Files');
}

function dragEnter(event) {
	if (isFileDrag(event) && !input.value.matches(':disabled')) dragDepth.value++;
}

function dragLeave(event) {
	if (isFileDrag(event) && dragDepth.value > 0) dragDepth.value--;
}

function dragOver(event) {
	if (!isFileDrag(event)) return;
	event.preventDefault();
	event.dataTransfer.dropEffect = input.value.matches(':disabled') ? 'none' : 'copy';
}

function drop(event) {
	dragDepth.value = 0;
	if (!isFileDrag(event)) return;
	event.preventDefault();
	event.stopPropagation();
	if (!input.value.matches(':disabled')) selectFiles(event.dataTransfer.files);
}

function reset(event) {
	const element = input.value;
	if (event.target !== element?.form) return;

	// Wait for the browser's reset and honor reset handlers that cancel it.
	setTimeout(() => {
		if (input.value === element && !event.defaultPrevented && element.files.length === 0) files.value = [];
	});
}

onMounted(() => input.value.ownerDocument.addEventListener('reset', reset, true));
onBeforeUnmount(() => input.value.ownerDocument.removeEventListener('reset', reset, true));
</script>

<template>
	<component
		:is="buttonTrigger ? 'div' : 'label'"
		class="fui-file-picker"
		:class="[$attrs.class, { 'has-error': error }]"
		:style="$attrs.style"
		:data-dragging="!disabled && dragDepth > 0 ? '' : undefined"
		@dragenter="dragEnter"
		@dragleave="dragLeave"
		@dragover="dragOver"
		@drop="drop"
	>
		<input
			ref="input"
			v-bind="inputAttrs()"
			type="file"
			class="fui-file-picker-input"
			:tabindex="buttonTrigger ? -1 : $attrs.tabindex"
			:aria-invalid="error ? 'true' : $attrs['aria-invalid']"
			:accept="accept"
			:multiple="multiple"
			:disabled="disabled"
			@change="selectFiles($event.target.files)"
		>
		<slot :files="files ?? []" :open-picker="openPicker" />
	</component>
</template>
