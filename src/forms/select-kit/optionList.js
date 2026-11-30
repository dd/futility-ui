import { toDisplayString } from 'vue';


/** Text for a row or selected value while its display label is unavailable. */
export function getOptionText(option) {
	if (option?.label != null && option.label !== '') return String(option.label);
	return toDisplayString(option?.value);
}


export const isOptionGroup = (item) => Array.isArray(item?.options);


export const defaultGetGroupKey = (group, index) =>
	group?.key ?? group?.label ?? index;


/** Default availability rule for select options. */
export const defaultIsOptionDisabled = (option) => Boolean(option?.disabled);


// Vue needs primitive keys. Keep reference identity and separate key types and row kinds.
export const createListKeyResolver = () => {
	const referenceIds = new WeakMap();
	const symbolIds = new Map();
	let nextId = 0;

	return (kind, key) => {
		const type = typeof key;
		const isReference = key !== null && (type === 'object' || type === 'function');
		if (!isReference && type !== 'symbol') {
			return `${kind}:${type}:${key}`;
		}

		const ids = type === 'symbol' ? symbolIds : referenceIds;
		if (!ids.has(key)) ids.set(key, nextId++);
		return `${kind}:${type}:${ids.get(key)}`;
	};
};


/**
 * Normalizes a mixed list of options and option groups while preserving
 * top-level order. Empty groups are intentionally omitted.
 */
export const normalizeOptionList = (
	optionList,
	getGroupKey = defaultGetGroupKey,
) => {
	let optionIndex = 0;
	const items = [];
	const options = [];

	(optionList ?? []).forEach((item, itemIndex) => {
		if (isOptionGroup(item)) {
			if (!item.options.length) return;

			const groupIndex = itemIndex;
			const groupOptions = item.options.map((option) => {
				const normalizedOption = {
					option,
					index: optionIndex,
					group: item,
					groupIndex,
				};
				optionIndex += 1;
				options.push(option);
				return normalizedOption;
			});

			items.push({
				type: 'group',
				group: item,
				groupIndex,
				key: getGroupKey(item, groupIndex),
				options: groupOptions,
			});
			return;
		}

		const normalizedOption = {
			type: 'option',
			option: item,
			index: optionIndex,
			group: null,
			groupIndex: -1,
		};
		optionIndex += 1;
		options.push(item);
		items.push(normalizedOption);
	});

	return { items, options };
};


export const flattenOptionList = (optionList) =>
	normalizeOptionList(optionList).options;
