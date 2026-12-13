import { createApp, h } from 'vue';
import FButton from '../FButton/index.vue';
import FStack from './index.vue';
import FSelect from '../forms/select/FSelect/index.vue';
import '../styles/components.tailwind.css';

window.mountStack = ({ nativeOnMobile = false, colorScheme = 'light', withButtons = false } = {}) => {
	document.documentElement.style.colorScheme = colorScheme;
	const select = name => h(FSelect, {
		key: name,
		'aria-label': name,
		placeholder: name,
		nativeOnMobile,
		optionList: [{ value: 'eu-west-1', label: 'Europe (Ireland)' }],
	});

	createApp({
		render: () => h(FStack, { 'aria-label': 'Region filters' }, () => withButtons ? [
			h(FButton, { color: 'gray-200' }, () => 'Preview'),
			select('Region'),
			h(FButton, { color: 'gray-200' }, () => 'Deploy'),
		] : ['Source', 'Region', 'Destination'].map(select)),
	}).mount('#app');
};
