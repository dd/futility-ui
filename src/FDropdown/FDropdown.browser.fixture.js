import { createApp, h, nextTick, ref } from 'vue';
import FDropdown from './index.vue';
import '../styles/components.tailwind.css';

window.mountDropdown = () => {
	const label = ref('Original trigger');
	window.replaceDropdownTrigger = () => { label.value = 'New trigger'; return nextTick(); };
	createApp({
		render: () => h(FDropdown, {}, {
			trigger: () => h('button', { key: label.value }, label.value),
			default: () => 'Dropdown panel',
		}),
	}).mount('#app');
};
