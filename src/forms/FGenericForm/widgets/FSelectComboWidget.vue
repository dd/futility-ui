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
			:request-handler="meta.requestHandler"
			:request-current-handler="meta.requestCurrentHandler"
			:id="id"
			:name="name"
			:readonly="readonly"
			:selected-first="meta.selectedFirst"
			:error="error"
			:size="size"
			:disabled="disabled"
			:required="required"
			:placeholder-label="meta.placeholderLabel"
			:placeholder-filter="meta.placeholderFilter"
			:texts="meta.texts"
			v-bind="{ ...comboProps, ...attrs }"
		>
			<template v-if="meta.optionLabel" #option-label="option">
				<component :is="meta.optionLabel" v-bind="option" />
			</template>
		</component>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed } from 'vue';

import FSelectCombo from '@/forms/select/FSelectCombo';
import FMultiSelectCombo from '@/forms/select/FMultiSelectCombo';
import FFormRow from '@/forms/FFormRow';
import { useWidget, useWidgetField, WIDGET_PROPS, WIDGET_EMITS } from '../useWidget';

defineOptions({ name: 'FSelectComboWidget' });
const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

const { fields, error } = useWidget(model, props);
const { id, name, value, attrs, readonly, disabled, required, errorText } = useWidgetField(
	model, props, computed(() => fields.value[0])
);
const multiple = computed(() => props.meta.type === 'multiselect_combo');
const control = computed(() => multiple.value ? FMultiSelectCombo : FSelectCombo);
const comboProps = computed(() => multiple.value ? { formatCount: props.meta.formatCount } : {});
</script>
