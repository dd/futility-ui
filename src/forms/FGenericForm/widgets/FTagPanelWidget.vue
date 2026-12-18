<template>
	<FFormRow
		:layout="layout"
		:size="size"
		:error-text="errorText"
		:error-highlight="error"
		:disabled="disabled"
		:required="required"
	>
		<template v-if="meta.label" #label><span :id="labelId">{{ meta.label }}</span></template>
		<FTagPanel
			v-bind="attrs"
			:id="id"
			v-model="value"
			:option-list="meta.choices"
			:size="size"
			:aria-labelledby="meta.label ? labelId : undefined"
			:error="error"
			:disabled="disabled"
			:readonly="readonly"
		/>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed, useId } from 'vue';
import FFormRow from '@/forms/FFormRow';
import FTagPanel from '@/forms/FTagPanel';
import { useWidget, useWidgetField, WIDGET_EMITS, WIDGET_PROPS } from '../useWidget';

defineOptions({ name: 'FTagPanelWidget' });

const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

const labelId = useId();
const { fields } = useWidget(model, props);
const { id, value, attrs, disabled, readonly, required, error, errorText } = useWidgetField(
	model, props, computed(() => fields.value[0])
);
</script>
