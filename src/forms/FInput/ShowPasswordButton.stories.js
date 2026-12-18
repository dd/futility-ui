import FInput from './index.vue';
import ShowPasswordButton from './ShowPasswordButton.vue';

const usage = `
### Usage

To enable password visibility toggling, use the \`FInputShowPasswordButton\` component.
You can place it into a slot of an [FInput](?path=/docs/forms-finput--docs) field with
\`type="password"\`.

\`\`\`js
import { ref } from 'vue';
import { FInput } from 'futility-ui/forms';
import FInputShowPasswordButton from 'futility-ui/forms/FInput/ShowPasswordButton';

const password = ref('');
\`\`\`

Example:

\`\`\`html
<FInput v-model="password" type="password" aria-label="Password">
	<template #end><FInputShowPasswordButton /></template>
</FInput>
\`\`\`

### Localized texts

Pass a \`texts\` object. Each key sets both the accessible name and the tooltip (the button's \`title\`).

| Key | When it is used | Default |
| --- | --- | --- |
| \`show\` | While the password is hidden, in either mode. | \`Show password\` |
| \`hide\` | While the password is visible in click-to-toggle mode (\`toggleMode: true\`). | \`Hide password\` |
| \`showing\` | While the button is held down to reveal the password. | \`Showing password\` |

Omitted keys keep their defaults. Try **French visibility button titles** to see the tooltip change when you click the button.`;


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
				defaultValue: { summary: '{}' },
			},
		},
	},
	args: {
		toggleMode: false,
		texts: {},
	},
};

export const Default = {};

export const LocalizedTexts = {
	name: 'French visibility button titles',
	args: {
		toggleMode: true,
		texts: { show: 'Afficher le mot de passe', hide: 'Masquer le mot de passe' },
	},
	parameters: { docs: { description: { story: 'Hover over the button and click it to switch between the French show and hide titles.' } } },
};
