import { nextTick, ref, watch } from 'vue';
import { useListboxNavigation } from './useListboxNavigation.js';

/** Keyboard and focus behavior of a button that opens a select-kit listbox. */
export function useSelectPopup({
	props, isOpen, isNative, flatOptions, selectedIndex, currentIndex = () => selectedIndex.value,
	onSelect, beforeOpen, closeOnEmptyConfirm = false,
}) {
	const dropdownRef = ref(null);
	const triggerRef = ref(null);
	const keyboardActive = ref(false);
	let shouldFocusListbox = false;

	const {
		highlightedIndex,
		highlight,
		handleKeydown,
		first,
		last,
		reset,
		typeahead,
	} = useListboxNavigation(flatOptions, {
		getOptionKey: (option, index) => props.getOptionKey(option, index),
	});


	const focusListbox = (scrollToIndex) => {
		nextTick(() => dropdownRef.value?.focusListbox(scrollToIndex));
	};

	const open = ({ keyboard = false } = {}) => {
		if (props.disabled || props.readonly || isNative.value) return;
		beforeOpen?.();
		keyboardActive.value = keyboard;
		// Keyboard opening starts from the current value, like a native select
		if (keyboard) highlight(currentIndex());
		else reset();
		// Focus moves when the list is actually rendered: with a controlled `v-model:open`
		// the parent may apply the new state later than the next tick
		shouldFocusListbox = true;
		isOpen.value = true;
	};

	const close = ({ restoreFocus = false } = {}) => {
		isOpen.value = false;
		keyboardActive.value = false;
		reset();
		if (restoreFocus) nextTick(() => triggerRef.value?.focus());
	};

	const onTriggerClick = () => {
		if (isOpen.value) close();
		else open();
	};

	const onOptionPointerInteraction = () => {
		keyboardActive.value = false;
		reset();
	};

	const onTriggerKeydown = (event) => {
		if (props.readonly || isOpen.value) return;

		if (event.key === 'Enter' || event.key === ' ') {
			// Prevents the native click: the button would otherwise open the list a second time
			event.preventDefault();
			open({ keyboard: true });
		} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			open({ keyboard: true });
			if (highlightedIndex.value < 0) {
				if (event.key === 'ArrowDown') first();
				else last();
			}
		} else if (
			event.key.length === 1
			&& !event.ctrlKey
			&& !event.metaKey
			&& !event.altKey
		) {
			open({ keyboard: true });
			typeahead(event.key);
		}
	};

	const onListboxKeydown = (event) => {
		keyboardActive.value = true;

		if (event.key === 'Tab') {
			// Focus goes back to the trigger first, so Tab continues from it in document order
			close();
			triggerRef.value?.focus();
			return;
		}

		// Mouse-opened list has no highlight yet: arrows start from the current value
		if (
			highlightedIndex.value < 0
			&& (event.key === 'ArrowDown' || event.key === 'ArrowUp')
			&& highlight(currentIndex()) >= 0
		) {
			event.preventDefault();
			return;
		}

		const action = handleKeydown(event, {
			onSelect,
			onEscape: () => close({ restoreFocus: true }),
		});
		if (action === 'noop' && closeOnEmptyConfirm) close({ restoreFocus: true });
	};

	watch([() => props.readonly, isOpen], ([readonly, opened]) => {
		if (readonly && opened) close();
	}, { immediate: true });

	watch(isOpen, (value) => {
		if (value) {
			if (shouldFocusListbox) focusListbox(keyboardActive.value ? -1 : selectedIndex.value);
		} else {
			keyboardActive.value = false;
			reset();
		}
		shouldFocusListbox = false;
	});

	return {
		triggerRef, dropdownRef, highlightedIndex, keyboardActive, open, close,
		onTriggerClick, onTriggerKeydown, onListboxKeydown, onOptionPointerInteraction,
	};
}
