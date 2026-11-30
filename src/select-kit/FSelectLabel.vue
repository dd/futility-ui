<template>
	<span class="fui-select-label" :class="{ 'is-placeholder': !hasSelection }">
		<slot>
			<template v-if="!hasSelection">{{ placeholder }}</template>
			<template v-else-if="options.length <= 3">{{ text }}</template>
			<template v-else>{{ formatCount(options.length) }}</template>
		</slot>
	</span>
</template>

<script setup>
import { computed } from 'vue';
import { getOptionText } from './optionList.js';

defineOptions({ name: 'FSelectLabel' });

const props = defineProps({
	/** Selected options in display order. */
	options: {
		type: Array,
		default: () => [],
	},
	/** Formats the count when four or more options are selected. */
	formatCount: {
		type: Function,
		default: (count) => `Selected: ${count}`,
	},
	/** Hint displayed when no options are selected. */
	placeholder: {
		type: String,
		default: '',
	},
});
const text = computed(() => props.options.map(getOptionText).join(', '));
const hasSelection = computed(() => props.options.length > 0);
</script>
