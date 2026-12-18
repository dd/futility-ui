import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { useArgs } from 'storybook/preview-api';

import FRadioButton from '.';
import { makeRenderer, makeUpdateArg } from '@/sb.stuff.js';


const usage = `
A radio button component for selecting a single option from a group.


### Usage

Import the component:

\`\`\`js
import { ref } from 'vue';
import { FRadioButton } from 'futility-ui/forms';

const plan = ref('free');
\`\`\`

Use it in your template:

\`\`\`html
<label><FRadioButton v-model="plan" name="plan" value="free" /> Free</label>
<label><FRadioButton v-model="plan" name="plan" value="pro" /> Pro</label>
\`\`\`

That's it!
`;


export default {
	title: 'Forms/FRadioButton',
	component: FRadioButton,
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
			description: 'Current value of the radio group.',
			type: 'string',
			table: {
				category: 'props',
				type: { summary: 'text | number' },
			},
		},
		disabled: {
			description: 'Whether the radio button is disabled.',
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		error: {
			table: { disable: true },
			control: false,
		},

		// EVENTS
		'update:modelValue': {
			action: 'update:modelValue',
			description: 'Emitted when the selected value changes.',
			control: false,
			table: {
				category: 'events',
				type: { summary: null },
				defaultValue: { summary: null },
			},
		},
	},
	args: {
		disabled: false,
		// error: false,
	},
	render: makeRenderer([ 'modelValue' ]),
};

export const Default = {};


export const RadioButtonGroup = {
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
		<FRadioButton v-bind="args" v-on="promisedArgs" name="test_group" value="variant-1" />
		<FRadioButton v-bind="args" v-on="promisedArgs" name="test_group" value="variant-2" class="fui:ml-4" />
		<FRadioButton v-bind="args" v-on="promisedArgs" name="test_group" value="variant-3" class="fui:ml-4" />
	</div>`,
		};
	},
	args: {
		modelValue: 'variant-1',
	},
};


export const States = makeAppearanceStories(FRadioButton, {
	States: {
		table: { class: 'sbfui-choice-states' },
		rows: [
			{ label: 'Unselected', initial: () => undefined, props: { value: 'option' } },
			{ label: 'Selected', initial: () => 'option', props: { value: 'option' } },
		],
		columns: [
			{ label: 'Enabled', props: { disabled: false } },
			{ label: 'Read only', props: { readonly: true } },
			{ label: 'Disabled', props: { disabled: true } },
		],
		model: 'modelValue',
		omit: ['name'],
		story: { parameters: {
			controls: { exclude: ['modelValue', 'readonly', 'disabled'] },
			docs: { description: { story: 'Compare selected and unselected radio buttons. Use the group example to switch between options.' } },
		} },
	},
}).States;


export const Scheme = {
	...makeAppearanceStories(FRadioButton, {
		Scheme: {
			rows: [false, true].map(disabled => ['1', '2'].map(value => ({ props: { disabled, value } }))),
			story: {
				argTypes: {
					modelValue: { control: { type: null }},
					disabled: { control: { type: null }},
				},
				args: {
					modelValue: 1,
					disabled: '<disabled>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
