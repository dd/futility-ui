<template>
	<FFormRow
		:layout="layout"
		:size="size"
		:error-text="valueError || modeError"
		:error-highlight="error"
		:disabled="disabled"
	>
		<template v-if="meta.label" #label><span :id="labelId">{{ meta.label }}</span></template>
		<FTagFilter
			v-bind="attrs"
			:id="id"
			v-model="value"
			v-model:exclude="exclude"
			:option-list="meta.choices"
			:size="size"
			:aria-labelledby="meta.label ? labelId : undefined"
			:error="error"
			:disabled="disabled"
			:readonly="readonly"
			:mode-disabled="modeDisabled"
			:mode-readonly="modeReadonly"
			:mode-texts="meta.texts"
		/>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed, useId } from 'vue';
import FFormRow from '@/forms/FFormRow';
import FTagFilter from '@/forms/FTagFilter';
import { useWidget, useWidgetField, WIDGET_EMITS, WIDGET_PROPS } from '../useWidget';

defineOptions({ name: 'FTagFilterWidget' });

const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

/* Form field bindings */

const labelId = useId();
const { fields, error } = useWidget(model, props);
const { id, value, attrs, disabled, readonly, errorText: valueError } =
	useWidgetField(model, props, computed(() => fields.value[0]));
const { value: exclude, disabled: modeDisabled, readonly: modeReadonly, errorText: modeError } =
	useWidgetField(model, props, computed(() => fields.value[1]));
</script>
