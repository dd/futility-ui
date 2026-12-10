<template>
	<FFormRow
		:id="id"
		:error-text="errorText"
		:error-highlight="error"
		:layout="layout"
		:size="size"
		:disabled="disabled"
		:required="required"
	>
		<template #label>{{ meta.label }}</template>
		<component
			:is="control"
			v-model="value"
			:id="id"
			:name="name"
			:readonly="readonly"
			:option-list="meta.choices"
			:error="error"
			:size="size"
			:disabled="disabled"
			:required="required"
			v-bind="{ ...selectProps, ...attrs }"
		/>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup >
import { computed } from 'vue';

import FSelect from '@/forms/select/FSelect';
import FMultiSelect from '@/forms/select/FMultiSelect';
import FFormRow from '@/forms/FFormRow';
import { useWidget, useWidgetField, WIDGET_PROPS, WIDGET_EMITS } from '../useWidget';

defineOptions({ name: 'FSelectWidget' });
const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

const { fields, error } = useWidget(model, props);
const { id, name, value, attrs, readonly, disabled, required, errorText } = useWidgetField(
	model, props, computed(() => fields.value[0])
);

const multiple = computed(() => props.meta.type === 'multiselect');
const control = computed(() => multiple.value ? FMultiSelect : FSelect);
const selectProps = computed(() => {
	const { placeholder, emptyOptionLabel, emptyOptionValue, selectedFirst, formatCount } = props.meta;
	if (multiple.value) return { placeholder, selectedFirst, formatCount };

	// Preserve native required validation for an empty legacy placeholder.
	const allowEmpty = Boolean(emptyOptionLabel) && (!required.value || (emptyOptionValue != null && emptyOptionValue !== ''));
	return {
		placeholder: placeholder ?? emptyOptionLabel,
		allowEmpty: props.meta.allowEmpty ?? allowEmpty,
		emptyOptionLabel,
		emptyOptionValue: emptyOptionValue ?? null,
	};
});
</script>
