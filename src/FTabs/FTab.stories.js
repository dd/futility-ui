import { computed } from 'vue';
import { useArgs } from 'storybook/preview-api';

import { makeUpdateArg } from '@/sb.stuff.js';
import FTabsContainer from './FTabsContainer';
import FTab from './FTab';


export default {
	title: 'Layout & Navigation/FTabs/FTab',
	id: 'ftabs-ftab',
	component: FTab,
	parameters: {
		layout: 'centered',
	},
	argTypes: {
		slug: {
			table: { defaultValue: { summary: 'slugify(name)' }},
		},
		disabled: {
			table: { defaultValue: { summary: 'false' }},
		},
		// slots
		default: {
			control: { type: null },
			description: 'Tab content, rendered only when the tab is active.',
			table: { category: 'slots', type: { summary: 'vnode' }},
		},
	},
	args: {
		name: 'Tab title',
		slug: '',
		disabled: false,
		tag: '',
	},
};


const DEFAULT_TEMP = `<div style="min-width: 320px" >
	<FTabsContainer>
		<FTab v-bind="args"><p>Content of "{{ args.name }}".</p></FTab>
		<FTab name="Other tab"><p>Other tab content.</p></FTab>
	</FTabsContainer>
</div>`;


export const Default = {
	render: (args) => {
		return {
			name: 'FTabDefaultStory',
			components: { FTabsContainer, FTab },
			setup: () => ({ args }),
			template: DEFAULT_TEMP,
		};
	},
};


const WITH_TAG_TEMP = `<div style="min-width: 320px">
	<FTabsContainer>
		<FTab name="With tag" tag="div">
			<p>This tab is wrapped in a <code>&lt;div&gt;</code>.</p>
			<p>Handy when a single root element is needed, for example for <code>&lt;Transition&gt;</code>.</p>
		</FTab>
		<FTab name="Without tag">
			<p>This tab is rendered as a fragment, without a wrapper in the DOM.</p>
		</FTab>
	</FTabsContainer>
</div>`;


export const WithTag = {
	render: () => ({
		name: 'FTabWithTagStory',
		components: { FTabsContainer, FTab },
		template: WITH_TAG_TEMP,
	}),
};
