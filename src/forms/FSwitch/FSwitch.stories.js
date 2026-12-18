import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewTable from '@storybook-internals/PreviewTable.vue';
import { ref } from 'vue';
import { useArgs } from 'storybook/preview-api';
import FSwitch from '.';
import { makeRenderer } from '@/sb.stuff.js';


const usage = `
A toggle switch component for switching between two or three states.

### Usage

Import the component:

\`\`\`js
import { ref } from 'vue';
import { FSwitch } from 'futility-ui/forms';

const notifications = ref(false);
\`\`\`

Use it in your template:

\`\`\`html
<label><FSwitch v-model="notifications" name="notifications" /> Notifications</label>
\`\`\`

That's it!
`;


export default {
	title: 'Forms/FSwitch',
	component: FSwitch,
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
			description: 'Current switch value.',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		disabled: {
			control: 'boolean',
			description: 'Whether the switch is disabled.',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
			},
		},
		// error: {
		// 	control: 'boolean',
		// 	description: 'Error flag.',
		// 	table: {
		// 		category: 'props',
		// 		type: { summary: 'boolean' },
		// 	},
		// },

		// EVENTS
		'update:modelValue': {
			action: 'update:modelValue',
			name: 'update:modelValue',
			control: false,
			description: 'Emitted when the value changes.',
			table: {
				category: 'events',
				type: { summary: null },
				defaultValue: { summary: null },
			},
		},
	},
	args: {
		modelValue: false,
		nullable: false,
		disabled: false,
		// error: false,
	},
	render: makeRenderer([ 'modelValue' ]),
};


export const Default = {};


export const Types = {
	parameters: {
		docs: {
			description: {
				story: `The standard switch behaves like a checkbox: it toggles between \`true\` and \`false\`.
However, by enabling the \`nullable\` flag, you can make the switch three-state, adding a \`null\` value.`,
			},
		},
	},
	render: (args, { argTypes }) => {
		const [ , updateArgs ] = useArgs();
		return {
			name: 'FSwitchTypesStory',
			props: Object.keys(argTypes),
			components: { FSwitch, PreviewTable },
			setup() {
				const dvalue = ref(false);
				const tvalue = ref(null);
				return { args, dvalue, tvalue };
			},
			template: `
			<PreviewTable>
				<thead>
					<tr>
						<th class="sbfui-pt-min_label" >Default</th>
						<th class="sbfui-pt-min_label" >Nullable</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>
							<FSwitch v-bind="args" v-model="dvalue" :nullable="false" />
						</td>
						<td>
							<FSwitch v-bind="args" v-model="tvalue" :nullable="true" />
						</td>
					</tr>
				</tbody>
			</PreviewTable>`,
		}
	},
	argTypes: {
		modelValue: { control: { type: null }},
		nullable: { control: { type: null }},
	},
	args: {
		nullable: '<nullable>',
		modelValue: '<value>',
	},
};


// export const WithError = {
// 	argTypes: {
// 		error: { control: { type: null }},
// 	},
// 	args: {
// 		error: true,
// 	},
// };


export const States = makeAppearanceStories(FSwitch, {
	States: {
		table: { class: 'sbfui-choice-states' },
		rows: [
			{ label: 'Off', initial: () => false, props: { nullable: false } },
			{ label: 'On', initial: () => true, props: { nullable: false } },
			{ label: 'Nullable off', initial: () => false, props: { nullable: true } },
			{ label: 'Indeterminate', initial: () => null, props: { nullable: true } },
			{ label: 'Nullable on', initial: () => true, props: { nullable: true } },
		],
		columns: [
			{ label: 'Enabled', props: { disabled: false } },
			{ label: 'Read only', props: { readonly: true } },
			{ label: 'Disabled', props: { disabled: true } },
		],
		model: 'modelValue',
		story: { parameters: {
			controls: { exclude: ['modelValue', 'readonly', 'disabled', 'nullable'] },
			docs: { description: { story: 'Click an enabled switch to change its value. The nullable examples cycle through off, on and indeterminate.' } },
		} },
	},
}).States;


export const Scheme = {
	...makeAppearanceStories(FSwitch, {
		Scheme: {
			rows: [
				{ modelValue: false, nullable: false },
				{ modelValue: true, nullable: false },
				{ modelValue: false, nullable: true },
				{ modelValue: null, nullable: true },
				{ modelValue: true, nullable: true },
			].map(props => [false, true].map(disabled => ({ props: { ...props, disabled } }))),
			story: {
				argTypes: {
					modelValue: { control: { type: null }},
					nullable: { control: { type: null }},
					disabled: { control: { type: null }},
				},
				args: {
					modelValue: '<value>',
					nullable: '<nullable>',
					disabled: '<disabled>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
