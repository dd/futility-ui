import { createApp, h, nextTick, ref } from 'vue';
import FTagInput from './index.vue';
import '@/FChip/style.tailwind.css';
import './style.tailwind.css';

let app;

window.mountTags = async (props = {}, slots = {}) => {
	app?.unmount();
	const tags = ref(props.modelValue ?? []);
	let updateCount = 0;
	const invalid = [];
	window.getValue = () => tags.value;
	window.getTagUpdates = () => updateCount;
	window.getInvalidTags = () => invalid;
	app = createApp({
		render: () => h('form', { onSubmit: event => event.preventDefault() }, [
			h('label', { for: 'tags' }, 'Tags'),
			h(FTagInput, {
				id: 'tags',
				name: 'tags',
				...props,
				modelValue: tags.value,
				'onUpdate:modelValue': next => { tags.value = next; updateCount++; },
				onInvalid: detail => { invalid.push(detail); },
			}, slots),
			h('button', { type: 'reset' }, 'Reset tags'),
		]),
	});
	app.mount('#app');
	await nextTick();
};
