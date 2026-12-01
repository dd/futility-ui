<template>
	<FSelectComboControl
		ref="control"
		v-bind="{ ...$attrs, ...props }"
		v-model="model"
		v-model:query="query"
		v-model:open="open"
		multiple :format-count="formatCount" :selected-first="selectedFirst"
		@update:options="emit('update:options', $event)"
	>
		<template v-if="$slots['option-label']" #option-label="slotProps">
			<slot name="option-label" v-bind="slotProps" />
		</template>
	</FSelectComboControl>
</template>

<script setup>
import { ref } from 'vue';
import FSelectComboControl from '@/select-kit/FSelectComboControl.vue';
import { comboProps } from '@/select-kit/comboProps.js';

defineOptions({ name: 'FMultiSelectCombo', inheritAttrs: false });

/** Array of selected values in selection order. */
const model = defineModel({ type: Array, default: () => [] });
/** Search text. Reset when the list closes. */
const query = defineModel('query', { type: String, default: '' });
/** Panel open state. Bound with `v-model:open`. */
const open = defineModel('open', { type: Boolean, default: false });

const props = defineProps({
	...comboProps,
	/** With an empty search, shows the options that were selected when the list opened at the top. New selections change the order the next time the list opens. */
	selectedFirst: Boolean,
	/** Formats the summary when four or more options are selected. */
	formatCount: Function,
});

const emit = defineEmits(['update:options']);
const control = ref(null);

defineExpose({
	open: () => control.value?.open(),
	close: () => control.value?.close(),
	focus: () => control.value?.focus(),
});
</script>
