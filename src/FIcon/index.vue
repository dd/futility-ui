<template>
	<svg
		role="img"
		aria-hidden="true"
		:class="['fui-icon', `fui-icon-${name}`]"
		:style="iconStyle"
	>
		<use :xlink:href="iconPath"></use>
	</svg>
</template>

<script setup>
import { computed } from 'vue';

import spriteUrl from './__spritemap';


defineOptions({ name: 'FIcon' });
const props = defineProps({
	/** Name of icon */
	name: {
		type: String,
		required: true,
	},
	/** Size in pixels. Falls back to the theme size (24 px by default). */
	size: Number,
	/** Outline width in pixels for a fixed stroke, or SVG units for a scaled stroke. */
	strokeWidth: {
		type: Number,
		default: 2,
	},
	/** Whether the outline stays fixed in pixels or scales with the icon. */
	strokeMode: {
		type: String,
		default: 'fixed',
		validator: value => value === 'fixed' || value === 'scaled',
	},
});

const iconStyle = computed(() => ({
	'--fui-icon-size': props.size == null ? undefined : `${props.size}px`,
	'--fui-icon-stroke-width': props.strokeWidth,
	'--fui-icon-vector-effect': props.strokeMode === 'scaled' ? 'none' : 'non-scaling-stroke',
}));


const iconPath = computed(() => {
	if (import.meta.env.DEV) {
		return `/__spritemap#ficon-${props.name}`;
	}

	return `${spriteUrl}#ficon-${props.name}`;
});
</script>
