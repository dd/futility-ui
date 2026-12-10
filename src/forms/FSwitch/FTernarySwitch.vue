<template>
	<div
		class="fui-switch fui-ternary_switch"
		:class="widgetClasses"
		:title="title"
	>
		<select
			v-model="formValue"
			:inert="readonly"
			class="fui-tsw-select"
			tabindex="-1"
			:disabled="disabled"
			v-bind="inputAttrs"
		>
			<option value="" >---</option>
			<option :value="true" >True</option>
			<option :value="false" >False</option>
		</select>
		<button
			type="button"
			class="fui-tsw-widget"
			:class="{
				'fui-value-null': model === null || model === undefined,
				'fui-value-true': model === true,
				'fui-value-false': model === false,
			}"
			role="checkbox"
			:aria-checked="model == null ? 'mixed' : model"
			:aria-readonly="readonly || undefined"
			:aria-label="ariaLabel"
			:disabled="disabled"
			@click="switchValue"
		/>
	</div>
</template>

<script setup >
import { computed, useAttrs } from 'vue';


defineOptions({
	name: 'FTernarySwitch',
	inheritAttrs: false,
});

defineEmits([ 'update:modelValue' ]);
const model = defineModel({ type: [ Boolean, null ]});

const formValue = computed({
	get: () => model.value ?? '',
	set: value => { model.value = value === '' ? null : value; },
});

const props = defineProps({
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
	/** Disabled flag. */
	disabled: Boolean,

	/** Widget title. */
	title: String,

	/** Widget aria-label. */
	ariaLabel: String,
});

const attrs = useAttrs();


const disabled = computed(() => props.disabled);

/** Method to switch current value. */
const switchValue = (e) => {
	if (props.readonly || disabled.value) {
		return ;
	}

	if (model.value === true) {
		model.value = false;
	} else if (model.value === false) {
		model.value = null;
	} else if (model.value === null || model.value === undefined) {
		model.value = true;
	} else {
		console.warn('FTripleSwitch | Unknown condition', model.value); // eslint-disable-line no-console
		// We perceive an unknown state as true and, accordingly, when switching the state, we convert it to true
		model.value = false;
	}
};


const widgetClasses = computed(() => {
	const result = [];

	if (attrs.class) {
		result.push(attrs.class);
	}

	return result;
});

const inputAttrs = computed(() => {
	const { class: __omit, ..._attrs } = attrs; // eslint-disable-line no-unused-vars

	return _attrs;
});
</script>
