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
		<FInputAutocomplete
			v-model="value"
			:id="id"
			:name="name"
			:request-handler="meta.requestHandler"
			:get-suggestion-text="meta.getSuggestionText"
			:placeholder="meta.placeholder"
			:texts="meta.texts"
			:size="size"
			:disabled="disabled"
			:readonly="readonly"
			:required="required"
			:error="error"
			v-bind="attrs"
		>
			<template v-if="meta.optionLabel" #option-label="option">
				<component :is="meta.optionLabel" v-bind="option" />
			</template>
		</FInputAutocomplete>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed } from 'vue';

import FInputAutocomplete from '@/forms/FInputAutocomplete';
import FFormRow from '@/forms/FFormRow';
import { useWidget, useWidgetField, WIDGET_PROPS, WIDGET_EMITS } from '../useWidget';

defineOptions({ name: 'FInputAutocompleteWidget' });
const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

const { fields } = useWidget(model, props);
const { id, name, value, attrs, disabled, readonly, required, error, errorText } = useWidgetField(
	model, props, computed(() => fields.value[0])
);
</script>
