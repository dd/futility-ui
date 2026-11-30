import { defaultGetOptionKey, defaultIsOptionDisabled, getOptionText as defaultGetOptionText } from './optionList.js';
import { computed, onScopeDispose, shallowRef, toValue, watch } from 'vue';


/**
 * Shared highlighted-option navigation for select-like widgets.
 *
 * Selection intentionally stays outside of this composable: single-select,
 * multi-select and autocomplete widgets have different selection rules, while
 * Arrow/Home/End navigation is the same.
 *
 * @param {Array|import('vue').Ref|import('vue').ComputedRef} optionList
 * @param {Object} config
 * @param {(option: Object) => boolean} config.isOptionDisabled
 * @param {(option: Object, index: number) => unknown} config.getOptionKey
 */
export function useListboxNavigation(optionList, config = {}) {
	const highlightTarget = shallowRef(null);
	let typeaheadQuery = '';
	let typeaheadTimer = null;

	const options = computed(() => toValue(optionList) ?? []);
	const isOptionDisabled = config.isOptionDisabled ?? defaultIsOptionDisabled;
	const getOptionText = config.getOptionText ?? defaultGetOptionText;
	const getOptionKey = config.getOptionKey ?? defaultGetOptionKey;

	const highlightedIndex = computed(() => {
		const target = highlightTarget.value;
		if (!target) return -1;

		const list = options.value;
		const originalIndex = list.indexOf(target.option);
		if (originalIndex >= 0) return isOptionDisabled(list[originalIndex]) ? -1 : originalIndex;
		if (!target.uniqueKey) return -1;

		// A replacement can preserve the key. An ambiguous key cannot identify the old row.
		let match = -1;
		for (const [index, option] of list.entries()) {
			if (!Object.is(getOptionKey(option, index), target.key)) continue;
			if (match >= 0) return -1;
			match = index;
		}
		return match >= 0 && !isOptionDisabled(list[match]) ? match : -1;
	});

	const highlight = (index) => {
		const option = options.value[index];
		if (!option || isOptionDisabled(option)) {
			highlightTarget.value = null;
			return -1;
		}
		const key = getOptionKey(option, index);
		const uniqueKey = !options.value.some((other, otherIndex) =>
			otherIndex !== index && Object.is(getOptionKey(other, otherIndex), key)
		);
		highlightTarget.value = { option, key, uniqueKey };
		return index;
	};

	const reset = () => {
		highlightTarget.value = null;
		typeaheadQuery = '';
		clearTimeout(typeaheadTimer);
		typeaheadTimer = null;
	};

	const findEnabledIndex = (startIndex, step) => {
		const list = options.value;
		if (!list.length) return -1;

		for (let offset = 0; offset < list.length; offset += 1) {
			const index = (startIndex + (offset * step) + list.length) % list.length;
			if (!isOptionDisabled(list[index])) return index;
		}

		return -1;
	};

	const move = (step) => {
		const startIndex = highlightedIndex.value < 0
			? (step > 0 ? 0 : options.value.length - 1)
			: highlightedIndex.value + step;

		return highlight(findEnabledIndex(startIndex, step));
	};

	const first = () => highlight(findEnabledIndex(0, 1));

	const last = () => highlight(findEnabledIndex(options.value.length - 1, -1));

	const highlightValue = (value, isValueEqual = Object.is) => {
		const index = options.value.findIndex((option) =>
			!isOptionDisabled(option) && isValueEqual(option.value, value)
		);
		return highlight(index);
	};

	const typeahead = (character) => {
		const char = character.toLocaleLowerCase();
		// "a", "a", "a" cycles through options starting with "a", like a native select
		const isRepeatedChar = typeaheadQuery.length > 0
			&& [ ...typeaheadQuery ].every((queryChar) => queryChar === char);

		clearTimeout(typeaheadTimer);
		typeaheadQuery += char;
		typeaheadTimer = setTimeout(() => {
			typeaheadQuery = '';
		}, 500);

		const list = options.value;
		if (!list.length) return -1;

		const query = isRepeatedChar ? char : typeaheadQuery;
		// A new search moves to the next option; a longer query keeps the current one
		// while it still matches ("d" → Design, "de" stays on Design)
		const startIndex = highlightedIndex.value < 0
			? 0
			: highlightedIndex.value + (query.length > 1 ? 0 : 1);
		for (let offset = 0; offset < list.length; offset += 1) {
			const index = (startIndex + offset) % list.length;
			const option = list[index];
			if (
				!isOptionDisabled(option)
				&& getOptionText(option).toLocaleLowerCase().startsWith(query)
			) {
				return highlight(index);
			}
		}

		return highlightedIndex.value;
	};

	/**
	 * Handles the common listbox keys and returns the performed action.
	 * Selection and popup state are delegated through optional callbacks.
	 */
	const handleKeydown = (event, handlers = {}) => {
		let action = null;

		if (event.key === 'ArrowDown') {
			event.preventDefault();
			handlers.onOpen?.();
			move(1);
			action = 'next';
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			handlers.onOpen?.();
			move(-1);
			action = 'previous';
		} else if (event.key === 'Home') {
			event.preventDefault();
			first();
			action = 'first';
		} else if (event.key === 'End') {
			event.preventDefault();
			last();
			action = 'last';
		} else if (event.key === 'Enter' || event.key === ' ') {
			// The listbox owns these keys even before an option is highlighted:
			// Space must not scroll the page and Enter must not submit a parent form.
			event.preventDefault();
			if (highlightedOption.value) {
				handlers.onSelect?.(highlightedOption.value, highlightedIndex.value);
				action = 'select';
			} else {
				action = 'noop';
			}
		} else if (event.key === 'Escape') {
			if (handlers.onEscape) {
				event.preventDefault();
				handlers.onEscape();
				action = 'escape';
			}
		} else if (
			event.key.length === 1
			&& !event.ctrlKey
			&& !event.metaKey
			&& !event.altKey
		) {
			typeahead(event.key);
			action = 'typeahead';
		}

		return action;
	};

	const highlightedOption = computed(() =>
		highlightedIndex.value >= 0
			? options.value[highlightedIndex.value]
			: null
	);

	watch([ highlightedIndex, highlightTarget ], ([ index, target ]) => {
		if (target && index < 0) highlightTarget.value = null;
	});

	onScopeDispose(() => clearTimeout(typeaheadTimer));

	return {
		highlightedIndex,
		highlightedOption,
		move,
		first,
		last,
		highlight,
		highlightValue,
		reset,
		typeahead,
		handleKeydown,
	};
}
