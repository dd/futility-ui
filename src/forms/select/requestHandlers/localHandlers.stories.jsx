import React from 'react';
import { Controls, Description, Stories, Title } from '@storybook/addon-docs/blocks';
import { computed } from 'vue';

import FSelectCombo from '../FSelectCombo/index.vue';
import { createLocalHandlers } from './index.js';


const CITIES = [
	{ value: 1, label: 'Amsterdam' },
	{ value: 2, label: 'Berlin' },
	{ value: 3, label: 'Copenhagen' },
	{ value: 4, label: 'Dublin' },
	{ value: 5, label: 'Edinburgh' },
];


export default {
	title: 'Forms/Select/Request Handlers/Local',
	tags: [ 'autodocs' ],
	args: { options: CITIES },
	argTypes: {
		options: {
			description: 'Local options or groups. Can also be a getter that returns the current list.',
			control: 'object',
			table: { type: { summary: 'SelectOptionList | (() => SelectOptionList)' } },
		},
		multiple: {
			description: 'Resolve an array of selected values for FMultiSelectCombo.',
			control: false,
			table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		getSearchText: {
			description: 'Text matched by the default filter. Uses the option label and falls back to its value.',
			control: false,
			table: { type: { summary: '(option) => string' } },
		},
		filterOption: {
			description: 'Custom matching rule. Receives an option and the trimmed query.',
			control: false,
			table: { type: { summary: '(option, query) => boolean' } },
		},
	},
	parameters: {
		layout: 'centered',
		docs: {
			page: () => (
				<>
					<Title />
					<Description />
					<Controls />
					<Stories includePrimary={true} title={null} />
				</>
			),
			description: {
				component: `Creates search and label lookup handlers for \`FSelectCombo\`
from an existing local options list. The default filter performs a case-insensitive substring
search against each option's \`label\`.

\`\`\`js
import { createLocalHandlers } from 'futility-ui/forms/select/requestHandlers';

const handlers = createLocalHandlers({
	options: [{ value: 1, label: 'Amsterdam' }, { value: 2, label: 'Berlin' }],
});
\`\`\`

Bind both handlers with \`v-bind="handlers"\`. Pass \`filterOption(option, query)\` to change the search rule.`,
			},
		},
	},
};


export const Default = {
	render: args => ({
		components: { FSelectCombo },
		setup() {
			return {
				handlers: computed(() => createLocalHandlers({ options: args.options })),
			};
		},
		template: `<FSelectCombo
	style="width: 300px"
	dropdown-class="sbfui-select-panel"
	v-bind="handlers"
	placeholder-label="Select a city"
	placeholder-filter="Type to filter…"
/>`,
	}),
};


export const CustomFilter = {
	render: args => ({
		components: { FSelectCombo },
		setup() {
			return {
				handlers: computed(() => createLocalHandlers({
					options: args.options,
					filterOption: (option, query) => (
						option.label.toLocaleLowerCase().startsWith(query.toLocaleLowerCase())
					),
				})),
			};
		},
		template: `<FSelectCombo
	style="width: 300px"
	dropdown-class="sbfui-select-panel"
	v-bind="handlers"
	placeholder-label="Select a city"
	placeholder-filter="Filter by prefix…"
/>`,
	}),
};
