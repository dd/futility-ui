import { createApp, h, nextTick, ref } from 'vue';
import FTab from './FTab.vue';
import FTabsContainer from './FTabsContainer.vue';
import '../styles/components.tailwind.css';

window.mountTabs = (colorScheme = 'light') => {
	document.documentElement.style.colorScheme = colorScheme;
	const tabs = ref(['Обзор', 'Настройки']);
	const active = ref();
	window.getActiveTab = () => active.value;
	window.setTabs = names => { tabs.value = names; return nextTick(); };
	createApp({
		render: () => h('div', { style: { width: '145px' } }, [
			h(FTabsContainer, {
				activeTab: active.value,
				'onUpdate:activeTab': value => { active.value = value; },
			}, () => tabs.value.map(name => h(FTab, { name, key: name }, () => name + ' content'))),
		]),
	}).mount('#app');
};
