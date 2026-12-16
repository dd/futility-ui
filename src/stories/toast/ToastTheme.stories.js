import { useToast } from 'vue-toastification';
import FButton from '../../FButton';
import FStack from '../../FStack';


const messages = {
	default: 'Your preferences were updated.',
	info: 'A new version is available.',
	success: 'Changes saved.',
	warning: 'Your session will expire soon.',
	error: 'Could not save changes.',
};

export default {
	title: 'Overlays/Toast theme',
	parameters: { layout: 'centered' },
};

const VARIANTS_TEMPLATE = `<div>
	<FStack>
		<FButton size="s" color="gray-200" @click="notify('default')">Default</FButton>
		<FButton size="s" color="blue" @click="notify('info')">Info</FButton>
		<FButton size="s" color="green" @click="notify('success')">Success</FButton>
		<FButton
			size="s"
			style="--fui-b-bgcolor: var(--fui-color-amber-800); --fui-b-bgcolor-active: var(--fui-color-amber-900)"
			@click="notify('warning')"
		>Warning</FButton>
		<FButton size="s" color="red" @click="notify('error')">Error</FButton>
	</FStack>
</div>`;

export const Variants = {
	render: () => ({
		components: { FButton, FStack },
		setup() {
			const toast = useToast();
			const notify = type => toast(messages[type], { type });
			return { notify };
		},
		template: VARIANTS_TEMPLATE,
	}),
};
