import { createApp, h, ref } from 'vue';
import FButtonText from '@/FButtonText';
import FTagInput from '../FTagInput/index.vue';
import FTagPanel from './index.vue';
import '@/styles/components.tailwind.css';

let app;

window.mountTagPanel = (props, initial, component = 'panel') => {
	app?.unmount();
	const selected = ref(initial);
	window.getSelected = () => selected.value;
	app = createApp({
		render: () => h(component === 'input' ? FTagInput : FTagPanel, {
			...props,
			modelValue: selected.value,
			'onUpdate:modelValue': value => { selected.value = value; },
		}, component === 'custom-control' ? {
			control: ({ clear }) => [
				h(FButtonText, {}, () => 'Custom'),
				h(FButtonText, { class: 'fui-tag-panel-action', onClick: clear }, () => 'Styled'),
			],
		} : undefined),
	});
	app.mount('#app');
};
