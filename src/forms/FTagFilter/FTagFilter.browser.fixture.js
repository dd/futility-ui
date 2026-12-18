import { createApp, h, ref } from 'vue';
import FTagFilter from './index.vue';
import '@/styles/components.tailwind.css';

let app;

window.mountTagFilter = (props, initial) => {
	app?.unmount();
	const selected = ref(initial.values);
	const exclude = ref(initial.exclude);
	window.getFilter = () => ({ values: selected.value, exclude: exclude.value });
	app = createApp({
		render: () => h(FTagFilter, {
			...props,
			modelValue: selected.value,
			exclude: exclude.value,
			'onUpdate:modelValue': value => { selected.value = value; },
			'onUpdate:exclude': value => { exclude.value = value; },
		}),
	});
	app.mount('#app');
};
