import { ref, watch } from 'vue';
import { defaultIsOptionDisabled, getOptionText } from '@/select-kit/optionList.js';

const messages = {
	empty: 'Enter a tag.',
	duplicate: 'This tag is already selected.',
	max: 'The tag limit has been reached.',
	disabled: 'This option is unavailable.',
	'no-match': 'Choose an option from the list.',
};

/** Edits chips and commits a batch of tags in a single model update. */
export function useTagEditing({ props, model, values, query, suggestions, remember, emit }) {
	const activeTagIndex = ref(-1);
	const errorText = ref('');
	const announcement = ref('');

	const reset = () => { activeTagIndex.value = -1; };
	const clearError = () => { errorText.value = ''; };
	const reject = (text, reason) => {
		errorText.value = Object.hasOwn(messages, reason) ? messages[reason] : reason;
		emit('invalid', { text, reason });
	};

	const exactMatch = text => {
		const matchKey = value => props.caseSensitive ? value : value.toLocaleLowerCase();
		const label = matchKey(text);
		const matches = suggestions.value.filter(option =>
			matchKey(props.normalizeText(getOptionText(option))) === label);
		return matches.find(option => !defaultIsOptionDisabled(option)) ?? matches[0];
	};

	const resolveText = (rawText) => {
		const text = props.normalizeText(rawText);
		if (!text) return { text, reason: 'empty' };
		const existing = exactMatch(text);
		if (existing) return { text, option: existing };
		if (!props.allowCreate) return { text, reason: 'no-match' };
		const validation = props.validateText?.(text);
		if (typeof validation === 'string' || validation === false) {
			return { text, reason: validation || 'Enter a valid tag.' };
		}
		const value = props.createValue(text);
		return { text, option: { ...props.createOption(value, text), value } };
	};

	const append = (candidates) => {
		clearError();
		const next = [...values.value];
		const added = [];
		for (const { text, option, reason } of candidates) {
			if (reason) reject(text, reason);
			else if (defaultIsOptionDisabled(option)) reject(text, 'disabled');
			else if (next.some(value => props.isValueEqual(value, option.value))) reject(text, 'duplicate');
			else if (props.max != null && next.length >= props.max) reject(text, 'max');
			else {
				next.push(option.value);
				added.push(option);
			}
		}
		if (!added.length) return false;
		for (const option of added) remember(option);
		model.value = next;
		announcement.value = added.length === 1
			? `Added ${getOptionText(added[0])}.`
			: `Added ${added.length} tags.`;
		return true;
	};

	const remove = (index, label) => {
		if (index < 0 || index >= values.value.length) return;
		model.value = values.value.filter((_, position) => position !== index);
		activeTagIndex.value = -1;
		clearError();
		announcement.value = `Removed ${label}.`;
	};

	const onChipKeydown = (event, tags) => {
		const index = activeTagIndex.value;
		const atStart = event.target.selectionStart === 0 && event.target.selectionEnd === 0;
		if (index >= 0 && (event.key === 'Backspace' || event.key === 'Delete')) {
			event.preventDefault();
			remove(index, getOptionText(tags[index]));
			return true;
		}

		const backspace = event.key === 'Backspace' && !query.value;
		const left = event.key === 'ArrowLeft' && atStart;
		const right = event.key === 'ArrowRight' && index >= 0;
		if (!tags.length || (!backspace && !left && !right)) return false;

		event.preventDefault();
		if (right) activeTagIndex.value = index + 1 < tags.length ? index + 1 : -1;
		else activeTagIndex.value = index < 0 ? tags.length - 1 : Math.max(0, index - 1);
		if (activeTagIndex.value >= 0) {
			const label = getOptionText(tags[activeTagIndex.value]);
			announcement.value = `${label}. Press Backspace or Delete to remove.`;
		}
		return true;
	};

	watch(() => [...values.value], reset, { flush: 'sync' });

	return { activeTagIndex, errorText, announcement, reset, clearError, exactMatch, resolveText, append, remove, onChipKeydown };
}
