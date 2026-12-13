import { h, ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { COLOR_CHOICES } from '../FButtonText/constants.js';
import FCopyButton from '.';

export default {
	title: 'Basics/FCopyButton',
	component: FCopyButton,
	parameters: { layout: 'centered' },
	args: { text: 'SKU-1042' },
	argTypes: {
		color: { options: COLOR_CHOICES, control: 'select' },
	},
};

export const Default = {};

export const WithLabel = {
	render: args => ({
		components: { FCopyButton },
		setup: () => ({ args, result: ref('Ready to copy') }),
		template: `
			<div class="sbfui-preview-columns">
				<FCopyButton
					v-bind="args"
					@copied="result = 'Copied ' + $event"
					@error="result = 'Could not copy (' + $event.name + ')'"
				>Copy SKU</FCopyButton>
				<output aria-live="polite">{{ result }}</output>
			</div>
		`,
	}),
};

export const RevealOnHover = {
	render: WithLabel.render,
	args: { showIconOnHover: true },
};

const appearance = makeAppearanceStories(FCopyButton, {
	States: {
		rows: [
			{ label: 'Default', props: { disabled: false } },
			{ label: 'Disabled', props: { disabled: true } },
		],
		columns: [
			{ label: 'Icon only' },
			{ label: 'With label', content: () => 'Copy SKU' },
		],
	},
	Scheme: {
		renderCell: ({ props }) => h('div', { class: 'sbfui-preview-columns' }, [
			h(FCopyButton, props),
			h(FCopyButton, props, () => 'Copy SKU'),
		]),
	},
});

export const States = appearance.States;
export const Scheme = {
	...appearance.Scheme,
	name: 'Scheme (Light/Dark)',
};
