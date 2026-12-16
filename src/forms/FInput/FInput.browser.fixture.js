import { createApp, h, ref, nextTick } from 'vue';
import FInput from '/src/forms/FInput/index.vue';
import ClearButton from '/src/forms/FInput/ClearButton.vue';
import ShowPasswordButton from '/src/forms/FInput/ShowPasswordButton.vue';
import FIcon from '/src/FIcon/index.vue';
import '../../styles/components.tailwind.css';

window.mountInput = async (type, readonly, toggleMode = true, strokeWidth) => {
	const value = ref('sample value');
	const locked = ref(readonly);
	const disabled = ref(false);
	const ariaLabel = ref('Original label');
	window.setInputDisabled = next => { disabled.value = next; return nextTick(); };
	window.setInputLabel = next => { ariaLabel.value = next; return nextTick(); };
	window.getValue = () => value.value;
	window.setInputReadonly = next => { locked.value = next; return nextTick(); };
	const app = createApp({
		render: () => h(FInput, {
			type,
			readonly: locked.value,
			disabled: disabled.value,
			'aria-label': ariaLabel.value,
			modelValue: value.value,
			'onUpdate:modelValue': next => { value.value = next; },
		}, {
			...(strokeWidth !== undefined ? { start: () => h(FIcon, { name: 'search_outline', strokeWidth }) } : {}),
			end: () => [
				h(ClearButton),
				...(type === 'password' ? [h(ShowPasswordButton, { toggleMode })] : []),
			],
		}),
	});
	app.mount('#app');
	await nextTick();
};
