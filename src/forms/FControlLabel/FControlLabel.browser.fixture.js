import { createApp, h } from 'vue';
import FSwitch from '../FSwitch/index.vue';
import FControlLabel from './index.vue';
import '../../styles/components.tailwind.css';

window.mountSwitchLabel = (colorScheme) => {
	document.documentElement.style.colorScheme = colorScheme;
	createApp({
		render: () => h(FControlLabel, { label: 'Notifications', size: 'xl' }, () => h(FSwitch)),
	}).mount('#app');
};
