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
	/** Подпись тега. У чипа из одной иконки доступна скринридеру. */
	label: { type: String, required: true },
	/** Имя иконки FIcon. */
	icon: String,
	/** URL изображения. Если задан, используется вместо иконки. */
	avatar: String,
	/** Показывает только иконку или изображение, если они заданы. */
	iconOnly: Boolean,
	/** Размер чипа. */
	size: { type: String, default: 's', validator: value => CHIP_SIZES.includes(value) },
	/** `pill` скругляет края, `compact` дополнительно уменьшает отступы. */
	shape: { type: String, default: 'auto', validator: value => CHIP_SHAPES.includes(value) },
	/** Цветовая палитра чипа. */
	color: { type: String, default: 'gray', validator: value => CHIP_COLORS.includes(value) },
	/** Отмечает чип, выбранный для удаления с клавиатуры. */
	active: Boolean,
	/** Приглушает чип и отключает удаление. */
	disabled: Boolean,
	/** Добавляет возможность удалить чип. */
	removable: Boolean,
	/** Порядок фокуса кнопки удаления. Значение `-1` исключает её из обхода Tab. */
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
