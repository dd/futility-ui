import { createApp, h, nextTick, ref } from 'vue';
import FButton from './index.vue';
import '../styles/components.tailwind.css';

window.mountButtons = () => {
	const active = ref(false);
	const links = [
		['Disabled', { disabled: true }],
		['Busy', { busy: true }],
	];
	window.enableLinks = () => { active.value = true; return nextTick(); };
	window.linkClicks = 0;
	createApp({
		render: () => links.map(([label, options]) => h(FButton, {
			...(active.value ? {} : options),
			type: 'a',
			href: '#destination',
			onClick: () => { window.linkClicks++; },
		}, () => label)),
	}).mount('#app');
};
