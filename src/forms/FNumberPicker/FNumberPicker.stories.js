import { fieldStates, makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { computed, ref } from 'vue';
import { useArgs } from 'storybook/preview-api';

import { makeUpdateArg } from '@/sb.stuff.js';
import Readme from './README.md?raw';
import FNumberPicker from './index.vue';
import { SIZE_CHOICES } from './constants';


export default {
	title: 'Forms/FNumberPicker',
	component: FNumberPicker,
	tags: [ 'autodocs' ],
	parameters: {
		layout: 'centered',
		docs: {
			description: { component: Readme.replace(/^# .+\n?/m, '') },
		},
	},
	argTypes: {
		modelValue: {
			description: 'Current numeric value.',
			control: 'number',
			table: {
				category: 'props',
				type: { summary: 'number' },
			},
		},
		size: {
			options: SIZE_CHOICES,
			control: 'select',
			table: {
				category: 'props',
				type: { summary: 'text' },
			},
		},
		min: {
			control: 'number',
			table: {
				category: 'props',
				type: { summary: 'number' },
			},
		},
		max: {
			control: 'number',
			table: {
				category: 'props',
				type: { summary: 'number' },
			},
		},
		error: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		disabled: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		disableInput: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		allowExtremeClicks: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		focusableButtons: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		// EVENTS
		onClickDecrease: {
			action: 'clickDecrease',
			description: 'Emitted when the decrease button is clicked. Payload is the prospective new value.',
			table: {
				category: 'events',
				type: { summary: null },
				defaultValue: { summary: null },
			},
		},
		onClickIncrease: {
			action: 'clickIncrease',
			description: 'Emitted when the increase button is clicked. Payload is the prospective new value.',
			table: {
				category: 'events',
				type: { summary: null },
				defaultValue: { summary: null },
			},
		},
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
	render: (args) => {
		const [ , updateArgs ] = useArgs();
		const modelValueArg = makeUpdateArg('modelValue', updateArgs);
		return {
			components: { FNumberPicker },
			setup() {
				const newArgs = computed(() => {
					const result = { ...args };
					delete result[modelValueArg[1]];
					result[modelValueArg[0]] = modelValueArg[2];
					return result;
				});
				return { args: newArgs };
			},
			template: `<FNumberPicker v-bind="args" />`,
		};
	},
	args: {
		modelValue: 5,
		size: 'm',
		min: 0,
		max: 10,
		error: false,
		disabled: false,
		disableInput: false,
		allowExtremeClicks: false,
		focusableButtons: false,
		texts: {},
	},
};


export const Default = {};


export const LocalizedTexts = {
	name: 'French step button titles',
	args: {
		texts: { decrease: 'Diminuer la quantité', increase: 'Augmenter la quantité' },
	},
	parameters: { docs: { description: { story: 'Hover over either step button to see its French title.' } } },
};

export const States = makeAppearanceStories(FNumberPicker, {
	States: {
		...fieldStates({
			empty: () => 0,
			filled: () => 42,
			readonly: true,
			extraRows: [{ label: 'Input disabled', initial: () => 7, props: { disableInput: true } }],
		}),
		model: 'modelValue',
		inheritArgs: false,
		story: {
			parameters: {
				docs: { description: { story: 'Read only also locks the step buttons. In the Input disabled row, use Tab to reach the step buttons and Enter or Space to change the value. Disabled turns off the entire control.' } },
			},
			argTypes: {
				modelValue: { control: { type: null } },
				disabled: { control: { type: null } },
				error: { control: { type: null } },
				disableInput: { control: { type: null } },
			},
			args: { modelValue: '<value>', disabled: '<disabled>', error: '<error>', disableInput: '<disableInput>' },
		},
	},
}).States;


const SIZES_DESCRIPTION = `The \`size\` prop defines the component height and padding:

\`\`\`html
<FNumberPicker size="<size>" />
\`\`\`
`;

const SIZE_HEIGHTS = ['20px', '28px', '34px', '36px', '42px', '52px'];

export const Sizes = makeAppearanceStories(FNumberPicker, {
	Sizes: {
		sizes: SIZE_CHOICES.map((size, index) => ({ size, height: SIZE_HEIGHTS[index] })),
		model: 'modelValue',
		linkModel: true,
		story: {
			parameters: { docs: { description: { story: SIZES_DESCRIPTION } } },
			argTypes: { size: { control: { type: null } } },
			args: { size: '<size>' },
		},
	},
}).Sizes;


const MIN_MAX_DESCRIPTION = `Use the \`min\` and \`max\` props to constrain the value range.
When the value reaches a boundary, the corresponding button becomes disabled.

\`\`\`html
<FNumberPicker :min="0" :max="10" />
\`\`\`
`;


export const MinMax = {
	name: 'Min / Max',
	parameters: {
		docs: {
			description: { story: MIN_MAX_DESCRIPTION },
		},
	},
	render: () => {
		return {
			components: { FNumberPicker },
			setup() {
				const value = ref(5);
				return { value };
			},
			template: `<FNumberPicker v-model="value" :min="0" :max="10" />`,
		};
	},
	args: {
		modelValue: 5,
		min: 0,
		max: 10,
	},
};


export const Scheme = {
	...makeAppearanceStories(FNumberPicker, {
		Scheme: {
			rows: [[{ initial: () => 5 }], [{ initial: () => 5, props: { disabled: true } }]],
			model: 'modelValue',
			inheritArgs: false,
			story: {
				argTypes: { modelValue: { control: { type: null } }, disabled: { control: { type: null } } },
				args: { modelValue: '<value>', disabled: '<disabled>' },
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
