import { createApp, h, ref, nextTick } from 'vue';
import FInput from '/src/forms/FInput/index.vue';
import ClearButton from '/src/forms/FInput/ClearButton.vue';
import ShowPasswordButton from '/src/forms/FInput/ShowPasswordButton.vue';
window.mountInput = async (type, readonly, toggleMode = true) => {
	const value = ref('sample value');
	const locked = ref(readonly);
	window.getValue = () => value.value;
	window.setInputReadonly = next => { locked.value = next; return nextTick(); };
	const app = createApp({
		render: () => h(FInput, {
			type,
			readonly: locked.value,
			modelValue: value.value,
			'onUpdate:modelValue': next => { value.value = next; },
		}, { end: () => [
			h(ClearButton),
			...(type === 'password' ? [h(ShowPasswordButton, { toggleMode })] : []),
		] }),
	});
	app.mount('#app');
	await nextTick();
};
