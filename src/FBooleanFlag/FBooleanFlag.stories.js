import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewTable from '@storybook-internals/PreviewTable.vue';
import FBooleanFlag from '.';


const usage = `
A simple boolean indicator that displays a check or cross icon.


### Usage

Import the component:

\`\`\`js
import { FBooleanFlag } from 'futility-ui'
// or
import FBooleanFlag from 'futility-ui/FBooleanFlag'
\`\`\`

Use it in your template:

\`\`\`html
<FBooleanFlag ok />
<FBooleanFlag />
\`\`\`
`;

export default {
	title: 'Data/FBooleanFlag',
	id: 'fbooleanflag',
	component: FBooleanFlag,
	tags: [ 'autodocs' ],
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component: usage,
			},
		},
	},
	args: {
		ok: true,
	},
};

export const Default = {};

export const Variations = {
	parameters: {
		docs: {
			description: {
				story: 'The two possible states of the boolean flag:',
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FBooleanFlagVariationsStory',
		props: Object.keys(argTypes),
		components: { FBooleanFlag, PreviewTable },
		setup() {
			return { args };
		},
		template: `
<div class="sbfui-loader_preview-table-wrapper" >
	<PreviewTable>
		<tbody>
			<tr>
				<td class="sbfui-pt-label" >ok</td>
				<td class="sbfui-pt-label" >not ok</td>
			</tr>
			<tr>
				<td><FBooleanFlag ok /></td>
				<td><FBooleanFlag /></td>
			</tr>
		</tbody>
	</PreviewTable>
</div>
`,
	}),
	argTypes: {
		ok: { control: { type: null } },
	},
};

export const Scheme = {
	...makeAppearanceStories(FBooleanFlag).Scheme,
	name: 'Scheme (Light/Dark)',
};
