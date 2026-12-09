import { defaultIsOptionDisabled } from './optionList.js';
import { useListboxNavigation } from './useListboxNavigation.js';

/** Navigate a search popup while keeping DOM focus in the text input. */
export function useSearchListbox({
	options, open, panelOpen, show, close, choose, hasNext, error, loadNext, retry, submitOnEnter = false,
}) {
	const { highlightedIndex, highlightedOption, move, reset } = useListboxNavigation(options);
	const onKeydown = (event) => {
		if (event.isComposing || event.keyCode === 229) return;
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			show();
			if (event.key === 'ArrowDown' && (hasNext.value || error.value)) {
				const lastEnabledIndex = options.value.findLastIndex(option => !defaultIsOptionDisabled(option));
				if (highlightedIndex.value === lastEnabledIndex) {
					if (error.value) void retry();
					else void loadNext();
					return;
				}
			}
			move(event.key === 'ArrowDown' ? 1 : -1);
		} else if (event.key === 'Enter' && panelOpen.value) {
			if (submitOnEnter && !highlightedOption.value) {
				close();
				return;
			}
			event.preventDefault();
			if (highlightedOption.value) choose(highlightedOption.value);
			else if (error.value) void retry();
			else void loadNext();
		} else if (event.key === 'Escape' && open.value) {
			event.preventDefault();
			event.stopPropagation();
			close();
		} else if (event.key === 'Tab') {
			close();
		}
	};
	const onScroll = ({ currentTarget: panel }) => {
		if (panel.scrollHeight - panel.scrollTop - panel.clientHeight <= 24) void loadNext();
	};
	return { highlightedIndex, reset, onKeydown, onScroll };
}
