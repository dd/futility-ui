import { createApp, h, nextTick, ref } from 'vue';
import FGenericForm from './index.vue';
import { DEFAULT_WIDGETS } from './constants.js';
import { getFormDefaults } from './utils.js';
import { createLocalHandlers } from '@/forms/select/requestHandlers/index.js';

let app;

window.mountGenericForm = async (meta, errors) => {
	app?.unmount();
	const formData = ref(getFormDefaults(meta, DEFAULT_WIDGETS));
	window.getValue = () => formData.value;
	app = createApp({
		render: () => h('form', [
			h(FGenericForm, {
				meta,
				errors,
				modelValue: formData.value,
				'onUpdate:modelValue': next => { formData.value = next; },
			}),
		]),
	});
	app.mount('#app');
	await nextTick();
};

window.mountRepeatedForms = async meta => {
	app?.unmount();
	const values = [ref(getFormDefaults(meta, DEFAULT_WIDGETS)), ref(getFormDefaults(meta, DEFAULT_WIDGETS))];
	window.getRepeatedValues = () => values.map(value => value.value);
	app = createApp({
		render: () => values.map((value, index) => h('form', { key: index }, [
			h(FGenericForm, {
				meta,
				modelValue: value.value,
				'onUpdate:modelValue': next => { value.value = next; },
			}),
		])),
	});
	app.mount('#app');
	await nextTick();
};
window.mountSelectWidget = (required, emptyOptionValue) => window.mountGenericForm([{
	type: 'select',
	label: 'Plan',
	choices: [{ value: 'pro', label: 'Pro' }],
	emptyOptionLabel: 'Choose a plan',
	emptyOptionValue,
	fields: [{ fieldName: 'choice', required }],
}]);
window.mountSearchWidget = (type, initialValue) => {
	const options = [{ value: 0, label: 'Berlin' }, { value: 1, label: 'Lisbon' }];
	const handlers = createLocalHandlers({ options, multiple: type === 'multiselect_combo' });
	window.getChosenOption = () => null;
	return window.mountGenericForm([{
		type,
		label: 'City',
		...handlers,
		optionLabel: ({ option }) => h('span', option.label + ' city'),
		fields: [{
			fieldName: 'city',
			default: initialValue,
			attrs: {
				'data-widget': type,
				'onUpdate:option': option => { window.getChosenOption = () => option; },
			},
		}],
	}]);
};
