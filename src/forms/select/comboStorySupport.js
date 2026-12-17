import { comboProps } from '@/select-kit/comboProps.js';
import ComboPropsSource from '@/select-kit/comboProps.js?raw';
import { readPropDescriptions } from './storyPropDescriptions.js';
import { SIZE_CHOICES } from '@/select-kit/constants.js';

const sharedDescriptions = readPropDescriptions(ComboPropsSource);
const controlTypes = new Map([[Boolean, 'boolean'], [Function, 'function']]);
const sharedProps = Object.fromEntries(Object.entries(comboProps).map(([name, prop]) => {
	const type = controlTypes.get(prop.type ?? prop);
	return [name, { ...sharedDescriptions[name], ...(type && { type }) }];
}));

export const comboArgTypes = {
	...sharedProps,
	texts: { ...sharedProps.texts, control: 'object', table: { category: 'props', subcategory: 'Text' } },
	query: {
		type: 'string',
		table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } },
	},
	open: {
		control: 'boolean',
		table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
	},
	requestHandler: {
		...sharedProps.requestHandler,
		table: { category: 'props', type: { summary: 'Function' } },
	},
	size: {
		...sharedProps.size,
		options: SIZE_CHOICES,
		control: 'select',
		table: { type: { summary: "'s' | 'm' | 'xl'" } },
	},
	class: { description: 'CSS classes of the outer container.', table: { category: 'attributes' } },
	style: { description: 'Styles of the outer container.', table: { category: 'attributes' } },
	'update:modelValue': {
		description: 'Emits the new value on selection, clearing or form reset.',
		action: 'update:modelValue',
		control: false,
		table: { category: 'events' },
	},
	'update:query': {
		description: 'Emits the new search text, including the reset on close.',
		action: 'update:query',
		control: false,
		table: { category: 'events' },
	},
	'update:open': {
		description: 'Emits the new open state.',
		action: 'update:open',
		control: false,
		table: { category: 'events' },
	},
	'option-label': {
		name: '#option-label',
		description: 'Replaces the row content. The `value` field holds the current `v-model` value.',
		control: false,
		table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group, value }' } },
	},
	'expose:open': {
		name: 'open()',
		description: 'Opens the panel if the field is available.',
		control: false,
		table: { category: 'expose', type: { summary: '() => void' } },
	},
	close: {
		name: 'close()',
		description: 'Closes the panel and resets the search text.',
		control: false,
		table: { category: 'expose', type: { summary: '() => void' } },
	},
	focus: {
		name: 'focus()',
		description: 'Moves focus to the input without opening the panel.',
		control: false,
		table: { category: 'expose', type: { summary: '() => void' } },
	},
};
