import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { computed, ref } from 'vue';
import { useArgs } from 'storybook/preview-api';

import { makeUpdateArg } from '@/sb.stuff.js';
import FTextarea from './index.vue';
import { SIZE_CHOICES } from './constants';
import Readme from './README.md?raw';


export default {
	title: 'Forms/FTextarea',
	component: FTextarea,
	tags: [ 'autodocs' ],
	parameters: {
		layout: 'centered',
		docs: {
			description: { component: Readme.replace(/^# .+\n?/m, '') },
		},
	},
	argTypes: {
		modelValue: {
			description: 'Current textarea value.',
			control: 'text',
			table: {
				category: 'props',
				type: { summary: 'string' },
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
		error: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		placeholder: {
			control: 'text',
			table: {
				category: 'props',
				type: { summary: 'text' },
			},
		},
		disabled: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		// EVENTS
		'update:modelValue': {
			action: 'update:modelValue',
			control: false,
			description: 'Emitted when the textarea value changes.',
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
			components: { FTextarea },
			setup() {
				const newArgs = computed(() => {
					const result = { ...args };
					delete result[modelValueArg[1]];
					result[modelValueArg[0]] = modelValueArg[2];
					return result;
				});
				return { args: newArgs };
			},
			template: '<FTextarea v-bind="args" placeholder="Write text here ..." />',
		};
	},
	args: {
		modelValue: '',
		size: 'm',
		error: false,
	},
};


export const Default = {};


export const States = makeAppearanceStories(FTextarea, {
	States: {
		rows: [
			{ label: 'default', initial: () => undefined, modelKey: 'empty', props: { placeholder: 'Placeholder' } },
			{ label: 'with value', initial: () => 'Brown fox jumps over the lazy dog', modelKey: 'filled', props: { placeholder: 'Placeholder' } },
			{ label: 'disabled', initial: () => undefined, modelKey: 'empty', props: { placeholder: 'Placeholder', disabled: true } },
			{ label: 'disabled + value', initial: () => 'Brown fox jumps over the lazy dog', modelKey: 'filled', props: { placeholder: 'Placeholder', disabled: true } },
		],
		columns: [{ label: 'default', props: { error: false } }, { label: 'error', props: { error: true } }],
		model: 'modelValue',
		omit: ['disabled', 'error'],
		story: {
			argTypes: {
				modelValue: { control: { type: null } },
				disabled: { control: { type: null } },
				error: { control: { type: null } },
			},
			args: { modelValue: '<value>', disabled: '<disabled>', error: '<error>' },
		},
	},
}).States;


const SIZES_DESCRIPTION = `The \`size\` prop defines the textarea font size and padding:

\`\`\`html
<FTextarea size="<size>" />
\`\`\`
`;

export const Sizes = makeAppearanceStories(FTextarea, {
	Sizes: {
		sizes: SIZE_CHOICES.map(size => ({ size, props: { placeholder: 'Placeholder' } })),
		model: 'modelValue',
		linkModel: true,
		story: {
			parameters: { docs: { description: { story: SIZES_DESCRIPTION } } },
			argTypes: { size: { control: { type: null } } },
			args: { size: '<size>' },
		},
	},
}).Sizes;


const SCHEME_TEMPLATE = `
<PreviewTable><tbody>
	<tr>
		<td>
			<FTextarea v-bind="args" placeholder="Placeholder" />
		</td>
	</tr>
	<tr>
		<td>
			<FTextarea v-bind="args" disabled placeholder="Placeholder" />
		</td>
	</tr>
</tbody></PreviewTable>
`;


export const Scheme = {
	...makeAppearanceStories(FTextarea, {
		Scheme: {
			content: (args) => {
				const [ , updateArgs ] = useArgs();
				const modelValueArg = makeUpdateArg('modelValue', updateArgs);
				return {
					name: 'FTextareaSchemeStory',
					components: { FTextarea },
					setup() {
						const newArgs = computed(() => {
							const result = { ...args };
							delete result['disabled'];
							delete result[modelValueArg[1]];
							result[modelValueArg[0]] = modelValueArg[2];
							return result;
						});

						return { args: newArgs };
					},
					template: SCHEME_TEMPLATE,
				};
			},
			story: {
				argTypes: {
					disabled: { control: { type: null }},
				},
				args: {
					disabled: '<disabled>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
