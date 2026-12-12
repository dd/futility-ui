import { createApp, h, nextTick, ref } from 'vue';
import FButton from './FButton/index.vue';
import FButtonText from './FButtonText/index.vue';
import FDropdown from './FDropdown/index.vue';
import FTab from './FTabs/FTab.vue';
import FTabsContainer from './FTabs/FTabsContainer.vue';
import FControlLabel from './forms/FControlLabel/index.vue';
import FNumberPicker from './forms/FNumberPicker/index.vue';
import FSwitch from './forms/FSwitch/index.vue';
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

window.mountTabs = (colorScheme = 'light') => {
	document.documentElement.style.colorScheme = colorScheme;
	const tabs = ref(['Обзор', 'Настройки']);
	const active = ref();
	window.getActiveTab = () => active.value;
	window.setTabs = names => { tabs.value = names; return nextTick(); };
	mount(() => h('div', { style: { width: '145px' } }, [
		h(FTabsContainer, {
			activeTab: active.value,
			'onUpdate:activeTab': value => { active.value = value; },
		}, () => tabs.value.map(name => h(FTab, { name, key: name }, () => name + ' content'))),
	]));
};

window.mountNumberPicker = (props = {}) => {
	const model = ref(1);
	window.getNumber = () => model.value;
	mount(() => h('form', [
		h(FNumberPicker, {
			'aria-label': 'Quantity',
			min: 0,
			max: 1.5,
			step: 'any',
			...props,
			modelValue: model.value,
			'onUpdate:modelValue': value => { model.value = value; },
		}),
	]));
};

window.mountDropdown = () => {
	const label = ref('Original trigger');
	window.replaceDropdownTrigger = () => { label.value = 'New trigger'; return nextTick(); };
	mount(() => h(FDropdown, {}, {
		trigger: () => h('button', { key: label.value }, label.value),
		default: () => 'Dropdown panel',
	}));
};

window.mountSwitchLabel = (colorScheme) => {
	document.documentElement.style.colorScheme = colorScheme;
	mount(() => h(FControlLabel, { label: 'Notifications', size: 'xl' }, () => h(FSwitch)));
};
