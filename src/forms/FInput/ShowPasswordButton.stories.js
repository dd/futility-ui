import FInput from './index.vue';
import ShowPasswordButton from './ShowPasswordButton.vue';
import { SHOW_PASSWORD_DEFAULT_TEXTS } from './constants';

const usage = `
### Usage

To enable password visibility toggling, use the \`FInputShowPasswordButton\` component.
You can place it into a slot of an [FInput](?path=/docs/forms-finput--docs) field with
\`type="password"\`.

\`\`\`js
import { ref } from 'vue';
import { FInput } from 'futility-ui';
import FInputShowPasswordButton from 'futility-ui/forms/FInput/ShowPasswordButton';

const password = ref('');
\`\`\`

Example:

\`\`\`html
<FInput v-model="password" type="password" aria-label="Password">
	<template #end><FInputShowPasswordButton /></template>
</FInput>
\`\`\`

That's it!`;


export default {
	title: 'Forms/FInput/ShowPasswordButton',
	component: ShowPasswordButton,
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component: usage,
			},
		},
	},
	tags: [ 'autodocs' ],
	render: (args, { argTypes, component }) => {
		return {
			props: Object.keys(argTypes),
			components: { FInput, ShowPasswordButton },
			setup() { return { args }; },
			template: `<FInput type="password" modelValue="secret password" >
		<template v-slot:end >
			<ShowPasswordButton v-bind="args" />
		</template>
	</FInput>`,
		};
	},
	argTypes: {
		toggleMode: {
			control: 'boolean',
			table: {
				category: 'props',
				type: { summary: 'boolean' },
				defaultValue: { summary: false },
			},
		},
		texts: {
			table: {
				defaultValue: { summary: JSON.stringify(SHOW_PASSWORD_DEFAULT_TEXTS) },
			},
		},
	},
	args: {
		toggleMode: false,
		texts: SHOW_PASSWORD_DEFAULT_TEXTS,
	},
};

export const Default = {};
