import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewTable from '@storybook-internals/PreviewTable.vue';
import FLoader from '.';


const usage = `
A loading spinner component used to indicate ongoing work such as data fetching or form submission.


### Usage

Import the component:

\`\`\`js
import { FLoader } from 'futility-ui'
// or
import FLoader from 'futility-ui/FLoader'
\`\`\`

Use it in your template:

\`\`\`html
<FLoader />
\`\`\`

That's it!
`;

export default {
	title: 'Basics/FLoader',
	id: 'floader',
	component: FLoader,
	tags: [ 'autodocs' ],
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component: usage,
			},
		}
	},
	argTypes: {
		size: {
			options: [ 'sm', 'md', 'lg' ],
			control: { type: 'select' },
		},
	},
	args: {
		size: 'md',
		hideTrack: false,
	},
};

export const Default = {};


const SIZES_TEMPLATE = `<div class="sbfui-loader_preview-table-wrapper" >
	<PreviewTable class="sbfui-loader_preview-table">
		<tbody>
			<tr>
				<td class="sbfui-pt-label" >sm: 25px</td>
				<td class="sbfui-pt-label" >md: 50px</td>
				<td class="sbfui-pt-label" >lg: 75px</td>
			</tr>
			<tr>
				<td><FLoader v-bind="args" size="sm" /></td>
				<td><FLoader v-bind="args" size="md" /></td>
				<td><FLoader v-bind="args" size="lg" /></td>
			</tr>
		</tbody>
	</PreviewTable>
</div>`;


export const Sizes = makeAppearanceStories(FLoader, {
	Sizes: {
		content: (args, { argTypes, updateArgs }) => ({
			name: 'FLoaderSizesStory',
			props: Object.keys(argTypes),
			components: { FLoader, PreviewTable },
			setup() {
				return { args };
			},
			template: SIZES_TEMPLATE,
		}),
		story: {
			parameters: {
				docs: {
					description: {
						story: 'Choose one of the built-in loader sizes:',
					},
				},
			},
			argTypes: {
				size: { control: { type: null }},
			},
			args: {
				size: '<size>',
			},
		},
	},
}).Sizes;

export const WithoutTrack = {
	parameters: {
		docs: {
			description: {
				story: `If needed, you can hide the loader track by setting the \`hideTrack\` prop.`,
			},
		},
	},
	argTypes: {
		hideTrack: { control: { type: null }},
	},
	args: {
		hideTrack: true,
	},
};


export const CustomSize = {
	parameters: {
		docs: {
			description: {
				story: `
If needed, you can define a custom size with the \`fui-loader-<custom_size>\` selector.

\`\`\`css
.fui-loader-custom {
	height: 100px;
}
\`\`\`
`,
			},
		},
	},
	argTypes: {
		size: { control: { type: null }},
	},
	args: {
		size: 'custom',
	},
};

export const Scheme = {
	...makeAppearanceStories(FLoader).Scheme,
	name: 'Scheme (Light/Dark)',
};
