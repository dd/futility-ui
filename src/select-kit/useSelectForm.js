import { onMounted, ref, useId, watchPostEffect } from 'vue';
import { useTimeoutFn } from '@vueuse/core';

/** Connect the visible control to native form validation and cancellable resets. */
export function useSelectForm({
	formSelect, formId, snapshot, restore, focus, close, useNativeValidation = () => false,
}) {
	const validationMessage = ref('');
	const validationId = `fui-select-validation-${useId()}`;

	const { start: focusAfterValidation } = useTimeoutFn(() => {
		const element = formSelect.value;
		if (useNativeValidation() || !element?.willValidate || element.validity.valid) return;

		const firstInvalid = Array.from(element.form?.elements ?? []).find(control =>
			control.willValidate && !control.validity.valid
		);
		if (!element.form || firstInvalid === element) {
			close();
			focus();
		}
	}, 0, { immediate: false });

	const onInvalid = (event) => {
		if (useNativeValidation()) return;
		event.preventDefault();
		validationMessage.value = event.target.validationMessage;
		// The browser can focus another invalid field after all invalid events have fired.
		focusAfterValidation();
	};

	onMounted(() => {
		const initialValue = snapshot();
		watchPostEffect((onCleanup) => {
			// Reading form also rebinds the listener when the form prop changes.
			formId();
			const owner = formSelect.value?.form;
			if (!owner) return;
			let resetTimer;
			const onReset = (event) => {
				clearTimeout(resetTimer);
				// Native reset runs after the event, including its microtask checkpoint.
				resetTimer = setTimeout(() => {
					if (event.defaultPrevented) return;
					restore(initialValue);
					validationMessage.value = '';
					close();
				}, 0);
			};
			owner.addEventListener('reset', onReset);
			onCleanup(() => {
				owner.removeEventListener('reset', onReset);
				clearTimeout(resetTimer);
			});
		});
	});

	return { validationId, validationMessage, onInvalid };
}
