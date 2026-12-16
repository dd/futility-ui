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
	strokeWidth: Number,
	/** Whether the outline stays fixed in pixels or scales with the icon. */
	strokeMode: {
		type: String,
		validator: value => value === 'fixed' || value === 'scaled',
	},
});

const iconStyle = computed(() => {
	const style = {};
	if (props.size != null) style['--fui-icon-size'] = `${props.size}px`;
	if (props.strokeWidth != null) style['--fui-icon-stroke-width'] = props.strokeWidth;
	if (props.strokeMode === 'scaled') style['--fui-icon-vector-effect'] = 'none';
	if (props.strokeMode === 'fixed') style['--fui-icon-vector-effect'] = 'non-scaling-stroke';
	return style;
});


const iconPath = computed(() => {
	if (import.meta.env.DEV) {
		return `/__spritemap#ficon-${props.name}`;
	}

	return `${spriteUrl}#ficon-${props.name}`;
});
</script>
