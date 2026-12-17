import { createApp, h, reactive, ref } from 'vue';
import FFileSelect from './index.vue';
import FFileSelectArea from '../FFileSelectArea/index.vue';
import '../../styles/components.tailwind.css';

window.mountFileSelect = ({ area = false, fieldsetDisabled = false, customActions = false, ...props } = {}) => {
	const files = ref([]);
	const selected = ref([]);
	const rejected = ref([]);
	const action = ref('');
	const componentProps = reactive(props);
	const component = area ? FFileSelectArea : FFileSelect;
	const slots = customActions ? {
		actions: ({ openPicker, disabled }) => [
			h('button', { type: 'button', disabled, onClick: openPicker }, 'Browse'),
			h('button', { type: 'button', disabled, onClick: () => { action.value = 'Library opened'; } }, 'Library'),
			h('button', { type: 'button', disabled, onClick: () => { action.value = 'Link opened'; } }, 'Link'),
		],
	} : undefined;

	const app = createApp({
		render: () => h('form', [
			h('fieldset', { disabled: fieldsetDisabled }, [
				h(component, {
					...componentProps,
					name: 'attachments',
					'aria-label': 'Select attachments',
					modelValue: files.value,
					'onUpdate:modelValue': value => { files.value = value; },
					onSelected: value => { selected.value = Array.from(value, file => file.name); },
					onRejected: value => { rejected.value = value.map(file => file.name); },
				}, slots),
			]),
			customActions ? h('output', action.value) : null,
			h('button', { type: 'reset' }, 'Reset form'),
		]),
	});
	app.mount('#app');
	window.clearFileModel = () => { files.value = []; };
	window.setFileSelectProps = next => Object.assign(componentProps, next);
	window.fileSelection = () => ({
		model: files.value.map(file => file.name),
		selected: selected.value,
		rejected: rejected.value,
		form: new FormData(document.querySelector('form')).getAll('attachments').map(file => file.name),
	});
};
