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

/** Массив выбранных значений в порядке выбора. */
const model = defineModel({ type: Array, default: () => [] });
/** Текст поиска. При закрытии списка сбрасывается. */
const query = defineModel('query', { type: String, default: '' });
/** Состояние поиска. Связывается через `v-model:open`. */
const open = defineModel('open', { type: Boolean, default: false });

const props = defineProps({
	...comboProps,
	/** При пустом поиске показывает сверху опции, выбранные на момент открытия списка. Новые отметки изменят порядок при следующем открытии. */
	selectedFirst: Boolean,
	/** Форматирует сводку при четырёх и более выбранных опциях. */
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
