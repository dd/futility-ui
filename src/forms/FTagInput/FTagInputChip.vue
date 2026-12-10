<template>
	<component
		:is="removeFromChip ? 'button' : 'span'"
		:class="[
			'fui-tag-input-chip',
			`fui-tag-input-chip-size-${size}`,
			{
				'is-active': active,
				'is-disabled': disabled,
				'is-icon-only': showIconOnly,
				'is-pill': resolvedShape === 'pill',
				'is-compact': resolvedShape === 'compact',
				'is-round': resolvedShape === 'compact' && singleContent,
			},
		]"
		:data-color="color"
		:type="removeFromChip ? 'button' : undefined"
		:tabindex="removeFromChip ? removeTabindex : undefined"
		:aria-label="removeFromChip ? removeLabel : undefined"
		:title="showIconOnly ? label : undefined"
		@mousedown="event => { if (removeFromChip) event.preventDefault(); }"
		@click="removeFromChip && emit('remove')"
	>
		<slot name="icon">
			<img v-if="avatar" class="fui-tag-input-chip-avatar" :src="avatar" alt="">
			<FIcon v-else-if="icon" :name="icon" />
		</slot>
		<span class="fui-tag-input-chip-label">{{ label }}</span>
		<button
			v-if="canRemove && !removeFromChip"
			type="button"
			:tabindex="removeTabindex"
			:aria-label="removeLabel"
			@mousedown.prevent
			@click="emit('remove')"
		>
			<FIcon name="close" />
		</button>
	</component>
</template>

<script setup>
import { computed, useSlots } from 'vue';
import FIcon from '@/FIcon';
import { CHIP_COLORS, CHIP_SHAPES, CHIP_SIZES } from './constants.js';

const props = defineProps({
	/** Tag label. It remains available to screen readers on icon-only chips. */
	label: { type: String, required: true },
	/** Name of an FIcon icon. */
	icon: String,
	/** Image URL. When provided, the avatar takes precedence over the icon. */
	avatar: String,
	/** Shows only the icon or avatar when one is provided. */
	iconOnly: Boolean,
	/** Chip size. */
	size: { type: String, default: 's', validator: value => CHIP_SIZES.includes(value) },
	/** `pill` rounds the ends, and `compact` also reduces padding. */
	shape: { type: String, default: 'auto', validator: value => CHIP_SHAPES.includes(value) },
	/** Chip color. */
	color: { type: String, default: 'gray', validator: value => CHIP_COLORS.includes(value) },
	/** Marks the chip currently selected for keyboard removal. */
	active: Boolean,
	/** Dims the chip and disables removal. */
	disabled: Boolean,
	/** Allows the chip to be removed. */
	removable: Boolean,
	/** Tab order of the remove button. Use `-1` to skip it when tabbing. */
	removeTabindex: Number,
});

const emit = defineEmits(['remove']);
const slots = useSlots();
const showIconOnly = computed(() => props.iconOnly && Boolean(props.icon || props.avatar || slots.icon));
const singleContent = computed(() => {
	if (showIconOnly.value) return true;
	if (props.icon || props.avatar || slots.icon) return false;
	const text = props.label.trim();
	const characters = Intl.Segmenter ? new Intl.Segmenter().segment(text) : text;
	return [...characters].length === 1;
});
const resolvedShape = computed(() => props.shape === 'auto' ? (singleContent.value ? 'compact' : 'default') : props.shape);
const canRemove = computed(() => props.removable && !props.disabled);
const removeFromChip = computed(() => canRemove.value && (showIconOnly.value || (resolvedShape.value === 'compact' && singleContent.value)));
const removeLabel = computed(() => `Remove ${props.label}`);
</script>
