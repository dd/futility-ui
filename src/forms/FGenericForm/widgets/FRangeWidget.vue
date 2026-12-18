<template>
	<FFormRow
		:id="from.id.value"
		:layout="layout"
		:size="size"
		:error-text="from.errorText.value ?? to.errorText.value"
		:error-highlight="error"
		:disabled="from.disabled.value && to.disabled.value"
		:required="from.required.value || to.required.value"
	>
		<template v-if="meta.label" #label><span :id="labelId">{{ meta.label }}</span></template>
		<div class="fui-gf-range_widget" role="group" :aria-labelledby="meta.label ? labelId : undefined">
			<FInput
				:aria-label="isNumber ? 'Minimum' : 'From'"
				:placeholder="isNumber ? 'Min' : undefined"
				v-bind="from.attrs.value"
				v-model="fromValue"
				:id="from.id.value"
				:name="from.name.value"
				:type="inputType"
				:size="size"
				:error="from.error.value"
				:disabled="from.disabled.value"
				:readonly="from.readonly.value"
				:required="from.required.value"
				:aria-invalid="from.error.value || undefined"
			/>
			<span aria-hidden="true">–</span>
			<FInput
				:aria-label="isNumber ? 'Maximum' : 'To'"
				:placeholder="isNumber ? 'Max' : undefined"
				v-bind="to.attrs.value"
				v-model="toValue"
				:id="to.id.value"
				:name="to.name.value"
				:type="inputType"
				:size="size"
				:error="to.error.value"
				:disabled="to.disabled.value"
				:readonly="to.readonly.value"
				:required="to.required.value"
				:aria-invalid="to.error.value || undefined"
			/>
		</div>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed, useId } from 'vue';
import FInput from '@/forms/FInput';
import FFormRow from '@/forms/FFormRow';
import { useWidget, useWidgetField, WIDGET_PROPS, WIDGET_EMITS } from '../useWidget';

defineOptions({ name: 'FRangeWidget' });

const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

const labelId = useId();
const { fields, error } = useWidget(model, props);
const from = useWidgetField(model, props, computed(() => fields.value[0]));
const to = useWidgetField(model, props, computed(() => fields.value[1]));

const isNumber = computed(() => props.meta.type === 'number_range');
const inputType = computed(() => isNumber.value ? 'number' : 'date');

/* Native inputs represent an empty value as an empty string. */
const fromValue = computed({
	get: () => from.value.value ?? '',
	set: value => { from.value.value = value === '' && from.allowNull.value ? null : value; },
});
const toValue = computed({
	get: () => to.value.value ?? '',
	set: value => { to.value.value = value === '' && to.allowNull.value ? null : value; },
});
</script>
