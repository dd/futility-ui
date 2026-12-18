import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { useArgs } from 'storybook/preview-api';

import FCheckbox from '.';
import { makeRenderer, makeUpdateArg } from '@/sb.stuff.js';


const usage = `
A standard checkbox component for selecting one or multiple options.


### Usage

Import the component:

\`\`\`js
import { ref } from 'vue';
import { FCheckbox } from 'futility-ui/forms';

const accepted = ref(false);
\`\`\`

Use it in your template:

\`\`\`html
<label><FCheckbox v-model="accepted" name="terms" /> Accept terms</label>
\`\`\`

That's it!
`;


export default {
	title: 'Forms/FCheckbox',
	component: FCheckbox,
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component: usage,
			},
		}
	},
	tags: [ 'autodocs' ],
	argTypes: {
		modelValue: {
			description: 'Current checkbox value.',
			table: {
				category: 'props',
				type: { summary: 'boolean | array' },
			},
		},
		disabled: {
			description: 'Whether the checkbox is disabled.',
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},

		// EVENTS
		'update:modelValue': {
			action: 'update:modelValue',
			description: 'Emitted when the value changes.',
			control: false,
			table: {
				category: 'events',
				type: { summary: null },
				defaultValue: { summary: null },
			},
		},
	},
	args: {
		modelValue: false,
		disabled: false,
	},
	render: makeRenderer([ 'modelValue' ]),
};

export const Default = {};

export const CheckboxGroup = {
	render: (args, { component }) => {
		const [ , updateArgs ] = useArgs();
		const updateValue = makeUpdateArg('modelValue', updateArgs);
		return {
			components: { [component.name]: component },
			setup() {
				const promisedArgs = { [updateValue[0]]: updateValue[1] };
				return { args, promisedArgs };
			},
			template: `<div>
		<FCheckbox v-bind="args" v-on="promisedArgs" name="test_group" value="checkbox-1" />
		<FCheckbox v-bind="args" v-on="promisedArgs" name="test_group" value="checkbox-2" class="fui:ml-4" />
		<FCheckbox v-bind="args" v-on="promisedArgs" name="test_group" value="checkbox-3" class="fui:ml-4" />
	</div>`,
		};
	},
	args: {
		modelValue: [],
	},
};

export const States = makeAppearanceStories(FCheckbox, {
	States: {
		table: { class: 'sbfui-choice-states' },
		rows: [
			{ label: 'Unchecked', initial: () => false },
			{ label: 'Checked', initial: () => true },
		],
		columns: [
			{ label: 'Enabled', props: { disabled: false } },
			{ label: 'Read only', props: { readonly: true } },
			{ label: 'Disabled', props: { disabled: true } },
		],
		model: 'modelValue',
		story: { parameters: {
			controls: { exclude: ['modelValue', 'readonly', 'disabled'] },
			docs: { description: { story: 'Click the checkboxes under Enabled to toggle them. Read-only checkboxes keep their value and can receive focus.' } },
		} },
	},
}).States;


export const Scheme = {
	...makeAppearanceStories(FCheckbox, {
		Scheme: {
			rows: [false, true].map(disabled => [false, true].map(modelValue => ({ props: { disabled, modelValue } }))),
			story: {
				argTypes: {
					modelValue: { control: { type: null }},
					disabled: { control: { type: null }},
				},
				args: {
					modelValue: '<value>',
					disabled: '<disabled>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
