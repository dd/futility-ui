<template>
	<FSelectComboControl
		ref="control"
		v-bind="{ ...$attrs, ...props }"
		v-model="model"
		v-model:query="query"
		v-model:open="open"
		:multiple="false"
		:selected-first="selectedFirst"
		@update:option="emit('update:option', $event)"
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

defineOptions({ name: 'FSelectCombo', inheritAttrs: false });

/** Value of the selected option. `null` means nothing is selected. */
const model = defineModel({ default: null });
/** Search text. Reset when the list closes. */
const query = defineModel('query', { type: String, default: '' });
/** Panel open state. Bound with `v-model:open`. */
const open = defineModel('open', { type: Boolean, default: false });

const props = defineProps({
	...comboProps,
	/** With an empty search, shows the known selected option first. If the same option loads later, the top row is updated. While a query is typed, the handler's order is kept. */
	selectedFirst: Boolean,
});

const emit = defineEmits(['update:option']);
const control = ref(null);

defineExpose({
	open: () => control.value?.open(),
	close: () => control.value?.close(),
	focus: () => control.value?.focus(),
});
</script>
