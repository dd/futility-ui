import { createApp, h, ref } from 'vue';
import FNumberPicker from './index.vue';
import '../../styles/components.tailwind.css';

window.mountNumberPicker = (props = {}) => {
	const model = ref(1);
	window.getNumber = () => model.value;
	createApp({
		render: () => h('form', [
			h(FNumberPicker, {
				'aria-label': 'Quantity',
				min: 0,
				max: 1.5,
				step: 'any',
				...props,
				modelValue: model.value,
				'onUpdate:modelValue': value => { model.value = value; },
			}),
		]),
	}).mount('#app');
};
