<template>
	<component
		:is="as"
		:class="[
			'fui-chip',
			`fui-chip-size-${size}`,
			{
				'is-disabled': disabled,
				'is-icon-only': showIconOnly,
				'is-pill': resolvedShape === 'pill',
				'is-compact': resolvedShape === 'compact',
				'is-round': resolvedShape === 'compact' && singleContent,
				'is-plain': !filled,
				'is-wrap': wrap,
			},
		]"
		:data-color="color"
		:title="showIconOnly ? label : undefined"
	>
		<slot name="icon">
			<img v-if="avatar" :class="['fui-chip-avatar', avatarClass]" :src="avatar" alt="">
			<FIcon v-else-if="icon" :name="icon" />
		</slot>
		<span :class="['fui-chip-label', labelClass]">{{ label }}</span>
		<slot name="end" />
	</component>
</template>

<script setup>
import FIcon from '@/FIcon';
import { CHIP_SHAPES, CHIP_SIZES } from './constants.js';
import { useChipAppearance } from './useChipAppearance.js';

defineOptions({ name: 'FChip' });

const props = defineProps({
	/** Element used to render the chip. Interactive hosts supply their own behavior. */
	as: { type: String, default: 'span', validator: value => ['span', 'button'].includes(value) },
	/** Visible label. It remains available to screen readers for icon-only chips. */
	label: { type: String, required: true },
	/** Name of a built-in FIcon icon. */
	icon: String,
	/** Image URL. Takes precedence over the icon. */
	avatar: String,
	/** Show only the icon or avatar when one is provided. */
	iconOnly: Boolean,
	/** Built-in or custom chip color name. */
	color: { type: String, default: 'gray' },
	/** Visual size of the chip. */
	size: { type: String, default: 's', validator: value => CHIP_SIZES.includes(value) },
	/** Shape of the chip. Auto uses a compact shape for single visible items. */
	shape: { type: String, default: 'auto', validator: value => CHIP_SHAPES.includes(value) },
	/** Apply the palette's text and background colors. */
	filled: { type: Boolean, default: true },
	/** Allow a long label to wrap. */
	wrap: Boolean,
	/** Visually dim the chip. */
	disabled: Boolean,
	/** Additional class for the label. */
	labelClass: String,
	/** Additional class for the avatar. */
	avatarClass: String,
});

const { showIconOnly, singleContent, resolvedShape } = useChipAppearance(props);
</script>
