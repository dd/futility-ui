import { toDisplayString } from 'vue';


/** Default string representation of an option value in a native form control. */
export function serializeOptionValue(value) {
	if (value == null) return '';
	return typeof value === 'object' ? JSON.stringify(value) : String(value);
}


/** Text for a row or selected value while its display label is unavailable. */
export function getOptionText(option) {
	if (option?.label != null && option.label !== '') return String(option.label);
	return toDisplayString(option?.value);
}


export const isOptionGroup = (item) => Array.isArray(item?.options);


/** Split matching rows out of the list while preserving the remaining groups. */
export function partitionOptions(optionList, matches) {
	const matching = [];
	const rest = [];
	for (const item of optionList) {
		if (isOptionGroup(item)) {
			const remaining = [];
			for (const option of item.options) {
				if (matches(option)) matching.push(option);
				else remaining.push(option);
			}
			if (remaining.length) rest.push({ ...item, options: remaining });
		} else if (matches(item)) {
			matching.push(item);
		} else {
			rest.push(item);
		}
	}
	return { matching, rest };
}

/** Move matching rows to the front. */
export function promoteOptions(optionList, matches) {
	const { matching, rest } = partitionOptions(optionList, matches);
	return [...matching, ...rest];
}


/** Append a page, deduplicating values and merging groups with the same key. */
export function mergeOptionPages(previous, page, isEqual) {
	const seen = flattenOptionList(previous);
	const unique = option => {
		if (seen.some(item => isEqual(item.value, option.value))) return false;
		seen.push(option);
		return true;
	};
	const items = [...previous];
	for (const item of page) {
		if (!isOptionGroup(item)) {
			if (unique(item)) items.push(item);
			continue;
		}
		const options = item.options.filter(unique);
		if (!options.length) continue;
		const index = item.key == null ? -1 : items.findIndex(group => isOptionGroup(group) && group.key === item.key);
		if (index < 0) items.push({ ...item, options });
		else items[index] = { ...items[index], options: [...items[index].options, ...options] };
	}
	return items;
}


/** Uses the value as the row key, including null for an explicit empty option. */
export const defaultGetOptionKey = (option) => option.value;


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


/**
 * Value comparison compatible with Vue's native select v-model for ordinary
 * primitives, arrays, dates and data objects. Pass Object.is for strict identity.
 * Cyclic objects are not supported, just as with Vue's native comparison.
 */
export function isSelectValueEqual(a, b) {
	if (a === b) return true;
	if (a instanceof Date || b instanceof Date) {
		return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
	}
	if (typeof a === 'symbol' || typeof b === 'symbol') return false;
	if (Array.isArray(a) || Array.isArray(b)) {
		return Array.isArray(a) && Array.isArray(b)
			&& a.length === b.length
			&& a.every((value, index) => isSelectValueEqual(value, b[index]));
	}
	const aObject = a !== null && typeof a === 'object';
	const bObject = b !== null && typeof b === 'object';
	if (aObject || bObject) {
		if (!aObject || !bObject) return false;
		const keys = Object.keys(a);
		if (keys.length !== Object.keys(b).length) return false;
		if (!keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && isSelectValueEqual(a[key], b[key]))) return false;
	}
	return String(a) === String(b);
}
