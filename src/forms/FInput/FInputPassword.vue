<template>
	<label
		class="fui-input fui-input-password"
		:class="$attrs.class"
	>
		<slot
			name="start"
			v-bind="{
				'showPasswordStatus': showPasswordStatus,
				'showPassword': showPasswordFn,
				'hidePassword': hidePasswordFn,
			}"
		/>
		<input
			v-model="model"
			v-bind="inputAttrs()"
			:type="inputType"
			:disabled="disabled"
			class="fui-input-input"
		>
		<slot
			name="end"
			v-bind="{
				'showPasswordStatus': showPasswordStatus,
				'showPassword': showPasswordFn,
				'hidePassword': hidePasswordFn,
			}"
		/>
	</label>
</template>

<script setup >
import { computed, ref, useAttrs, provide } from 'vue';


defineOptions({
	name: 'FInputPassword',
	inheritAttrs: false,
});
defineEmits([ 'update:modelValue' ]);
const model = defineModel({ type: String });
defineProps({
	/** Disable flag. */
	disabled: Boolean,
});
const attrs = useAttrs();


function inputAttrs() {
	const { class: __omit, ..._attrs } = attrs; // eslint-disable-line no-unused-vars

	return _attrs;
}


// Show Password ////////////////////////////////
const showPasswordStatus = ref(false);

const inputType = computed(() => {
	if (showPasswordStatus.value) {
		return 'text';
	}

	return 'password';
});

const showPasswordFn = () => { showPasswordStatus.value = true; };
const hidePasswordFn = () => { showPasswordStatus.value = false; };

provide('showPasswordStatus', showPasswordStatus);
provide('showPassword', showPasswordFn);
provide('hidePassword', hidePasswordFn);
</script>
