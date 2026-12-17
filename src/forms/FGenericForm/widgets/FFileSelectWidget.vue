<template>
	<FFormRow
		:id="id"
		:layout="layout"
		:size="size"
		:error-text="errorText"
		:error-highlight="error"
		:disabled="disabled"
		:required="required"
	>
		<template v-if="meta.label" #label>{{ meta.label }}</template>
		<component
			:is="control"
			v-model="value"
			:id="id"
			:name="name"
			:accept="meta.accept"
			:multiple="meta.multiple"
			:error="error"
			:disabled="disabled"
			:required="required"
			:aria-label="control === FFileSelectArea ? meta.label : undefined"
			v-bind="attrs"
		/>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed } from 'vue';

import FFileSelect from '@/forms/FFileSelect';
import FFileSelectArea from '@/forms/FFileSelectArea';
import FFormRow from '@/forms/FFormRow';
import { useWidget, useWidgetField, WIDGET_PROPS, WIDGET_EMITS } from '../useWidget';

defineOptions({ name: 'FFileSelectWidget' });
const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

const { fields } = useWidget(model, props);
const { id, name, value, attrs, disabled, required, error, errorText } = useWidgetField(
	model, props, computed(() => fields.value[0])
);
const control = computed(() => props.meta.type === 'file_area' ? FFileSelectArea : FFileSelect);
</script>
