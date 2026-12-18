<template>
	<FChip
		:as="removeFromChip ? 'button' : 'span'"
		:class="['fui-tag-input-chip', `fui-tag-input-chip-size-${size}`, { 'is-active': active }]"
		:label="label"
		:icon="icon"
		:avatar="avatar"
		:icon-only="iconOnly"
		:size="size"
		:shape="shape"
		:color="color"
		:disabled="disabled"
		label-class="fui-tag-input-chip-label"
		avatar-class="fui-tag-input-chip-avatar"
		:type="removeFromChip ? 'button' : undefined"
		:tabindex="removeFromChip ? removeTabindex : undefined"
		:aria-label="removeFromChip ? removeLabel : undefined"
		@mousedown="event => { if (removeFromChip) event.preventDefault(); }"
		@click="removeFromChip && emit('remove')"
	>
		<template v-if="$slots.icon" #icon>
			<slot name="icon" />
		</template>
		<template v-if="canRemove && !removeFromChip" #end>
			<button
				type="button"
				:tabindex="removeTabindex"
				:aria-label="removeLabel"
				@mousedown.prevent
				@click="emit('remove')"
			>
				<FIcon name="close" />
			</button>
		</template>
	</FChip>
</template>

<script setup>
import { computed } from 'vue';
import FChip from '@/FChip/FChip.vue';
import { useChipAppearance } from '@/FChip/useChipAppearance.js';
import FIcon from '@/FIcon';
import { CHIP_SHAPES, CHIP_SIZES } from './constants.js';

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
	/** Built-in or custom chip color name. */
	color: { type: String, default: 'gray' },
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
const { showIconOnly, singleContent, resolvedShape } = useChipAppearance(props);
const canRemove = computed(() => props.removable && !props.disabled);
const removeFromChip = computed(() => canRemove.value && (showIconOnly.value || (resolvedShape.value === 'compact' && singleContent.value)));
const removeLabel = computed(() => `Remove ${props.label}`);
</script>
