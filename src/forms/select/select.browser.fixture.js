import { createApp, h, nextTick, ref } from 'vue';
import { createVfm } from 'vue-final-modal';
import 'vue-final-modal/style.css';
import FModal from '@/FModal/index.vue';
import FInputAutocomplete from '@/forms/FInputAutocomplete/index.vue';
import FSelect from './FSelect/index.vue';
import FMultiSelect from './FMultiSelect/index.vue';
import FSelectCombo from './FSelectCombo/index.vue';
import FMultiSelectCombo from './FMultiSelectCombo/index.vue';
import { createLocalHandlers } from './requestHandlers/index.js';
import './FSelect/style.tailwind.css';
import './FMultiSelect/style.tailwind.css';

window.mountSelect = async (props = {}, modal = false, multiple = false) => {
	const multiCombo = multiple === 'multi-combo';
	const autocomplete = multiple === 'input_autocomplete';
	const value = ref(props.modelValue ?? (multiple === true || multiCombo ? [] : autocomplete ? '' : null));
	const { localOptions, ...widgetProps } = props;
	const config = ref(widgetProps);
	const sourceProps = multiple === 'combo' || multiCombo || autocomplete
		? (localOptions ? createLocalHandlers({ options: localOptions, multiple: multiCombo }) : { requestHandler: () => ({ options: [], hasNext: false }) })
		: { optionList: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }] };
	const widget = ref();
	let submitCount = 0;
	let selectedSuggestion;
	window.setProps = async (patch) => { Object.assign(config.value, patch); await nextTick(); };
	window.setOptionDisabled = async (index, disabled) => {
		config.value.optionList[index].disabled = disabled;
		await nextTick();
	};
	window.setValue = async (next) => { value.value = next; await nextTick(); };
	window.getValue = () => value.value;
	window.getSelectedSuggestion = () => selectedSuggestion;
	window.getSubmitCount = () => submitCount;
	window.focusSelect = () => widget.value.focus();
	const modalOpen = ref(true);
	window.isModalOpen = () => modalOpen.value;
	const renderControl = ref(!modal);
	const onSubmit = (event) => {
		event.preventDefault();
		submitCount += 1;
	};
	const Component = autocomplete ? FInputAutocomplete : multiCombo ? FMultiSelectCombo : multiple === 'combo' ? FSelectCombo : multiple ? FMultiSelect : FSelect;
	const renderForm = () => h('form', { id: 'test-form', onSubmit }, [
		renderControl.value && h(Component, {
			...sourceProps,
			name: 'choice', ...(!autocomplete && { nativeOnMobile: false }), ...config.value, ref: widget,
			...(autocomplete && { onSelect: option => { selectedSuggestion = option; } }),
			modelValue: value.value, 'onUpdate:modelValue': next => value.value = next }),
		h('button', { type: 'submit' }, 'Submit'),
		h('button', { type: 'reset' }, 'Reset'),
	]);
	const app = createApp({ render: () => modal
		? h(FModal, {
			modelValue: modalOpen.value,
			'onUpdate:modelValue': value => modalOpen.value = value,
			onOpened: () => { renderControl.value = true; },
		}, { default: renderForm })
		: renderForm()
	});
	app.use(createVfm());
	app.mount('#app');
	await nextTick();
};
