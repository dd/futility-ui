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
		<FTagInput
			v-model="value"
			:id="id"
			:name="name"
			:size="size"
			:placeholder="meta.placeholder"
			:request-handler="meta.requestHandler ?? (meta.choices ? localHandlers.requestHandler : undefined)"
			:request-current-handler="meta.requestCurrentHandler ?? (meta.choices ? localHandlers.requestCurrentHandler : undefined)"
			:allow-create="meta.allowCreate ?? true"
			:normalize-text="meta.normalizeText"
			:case-sensitive="meta.caseSensitive"
			:validate-text="meta.validateText"
			:create-value="meta.createValue"
			:create-option="meta.createOption"
			:create-tag-handler="meta.createTagHandler"
			:delimiters="meta.delimiters"
			:max="meta.max"
			:disabled="disabled"
			:readonly="readonly"
			:required="required"
			:error="error"
			v-bind="attrs"
		/>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed } from 'vue';

import FTagInput from '@/forms/FTagInput';
import FFormRow from '@/forms/FFormRow';
import { createLocalHandlers } from '@/forms/select/requestHandlers/index.js';
import { useWidget, useWidgetField, WIDGET_PROPS, WIDGET_EMITS } from '../useWidget';

defineOptions({ name: 'FTagInputWidget' });
const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

const { fields } = useWidget(model, props);
const { id, name, value, attrs, disabled, readonly, required, error, errorText } = useWidgetField(
	model, props, computed(() => fields.value[0])
);
const localHandlers = createLocalHandlers({ options: () => props.meta.choices ?? [], multiple: true });
</script>
