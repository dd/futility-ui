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

/** Значение выбранной опции. `null` означает, что ничего не выбрано. */
const model = defineModel({ default: null });
/** Текст поиска. При закрытии списка сбрасывается. */
const query = defineModel('query', { type: String, default: '' });
/** Состояние поиска. Связывается через `v-model:open`. */
const open = defineModel('open', { type: Boolean, default: false });

const props = defineProps({
	...comboProps,
	/** При пустом поиске показывает известную выбранную опцию первой. Если та же опция загружается позже, обновляет верхнюю строку. При вводе запроса сохраняется порядок хендлера. */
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
