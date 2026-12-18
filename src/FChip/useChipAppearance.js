import { computed, useSlots } from 'vue';


/** Resolve the visual shape and icon-only presentation, including single grapheme labels. */
export function useChipAppearance(props) {
	const slots = useSlots();
	const showIconOnly = computed(() => props.iconOnly && Boolean(props.icon || props.avatar || slots.icon));
	const singleContent = computed(() => {
		if (showIconOnly.value) return true;
		if (props.icon || props.avatar || slots.icon) return false;

		const text = props.label.trim();
		const characters = Intl.Segmenter ? new Intl.Segmenter().segment(text) : text;
		return [...characters].length === 1;
	});
	const resolvedShape = computed(() => props.shape === 'auto'
		? (singleContent.value ? 'compact' : 'default')
		: props.shape);

	return { showIconOnly, singleContent, resolvedShape };
}
