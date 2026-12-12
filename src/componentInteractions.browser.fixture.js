import { createApp, h, nextTick, ref } from 'vue';
import FButton from './FButton/index.vue';
import FButtonText from './FButtonText/index.vue';
import './styles/components.tailwind.css';

const mount = render => createApp({ render }).mount('#app');

window.mountButtons = () => {
	const active = ref(false);
	const links = [
		[FButton, 'Disabled', { disabled: true }],
		[FButton, 'Busy', { busy: true }],
		[FButtonText, 'Disabled text', { disabled: true }],
	];
	window.enableLinks = () => { active.value = true; return nextTick(); };
	window.linkClicks = 0;
	mount(() => links.map(([Component, label, options]) => h(Component, {
		...(active.value ? {} : options),
		type: 'a',
		href: '#destination',
		onClick: () => { window.linkClicks++; },
	}, () => label)));
};
