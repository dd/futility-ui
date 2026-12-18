<template>
	<FFormRow
		:layout="layout"
		:size="size"
		:error-text="valueError || modeError"
		:error-highlight="error"
		:disabled="disabled"
	>
		<template v-if="meta.label" #label><span :id="labelId">{{ meta.label }}</span></template>
		<FTagPanel
			v-bind="attrs"
			v-model="value"
			:option-list="meta.choices"
			:size="size"
			:class="{ 'fui-tag-filter-exclude': mode === 'exclude' }"
			:aria-labelledby="meta.label ? labelId : undefined"
			:error="error"
			:disabled="disabled"
			:readonly="readonly"
		>
			<template #control="{ clear, actionColor, actionSize }">
				<div class="fui-tag-filter-modes" role="radiogroup" :aria-label="texts.modeLabel">
					<label v-for="option in modes" :key="option">
						<FRadioButton
							v-model="mode"
							:name="modeName"
							:form="modeName"
							:value="option"
							:disabled="disabled || modeDisabled"
							:readonly="readonly || modeReadonly"
						/>
						<span>{{ texts[option] }}</span>
					</label>
				</div>
				<FButton
					class="fui-tag-panel-action"
					design="transparent"
					:size="actionSize"
					:color="actionColor"
					type="button"
					:disabled="disabled || readonly || !value?.length"
					@click="clear"
				>
					{{ texts.clear }}
				</FButton>
			</template>
		</FTagPanel>
		<template v-if="meta.helpText" #help>{{ meta.helpText }}</template>
	</FFormRow>
</template>

<script setup>
import { computed, useId } from 'vue';
import FButton from '@/FButton';
import FFormRow from '@/forms/FFormRow';
import FRadioButton from '@/forms/FRadioButton';
import FTagPanel from '@/forms/FTagPanel';
import { useWidget, useWidgetField, WIDGET_EMITS, WIDGET_PROPS } from '../useWidget';

defineOptions({ name: 'FTagFilterWidget' });

const model = defineModel({ type: Object });
const props = defineProps({ ...WIDGET_PROPS });
defineEmits(WIDGET_EMITS);

/* Form field bindings */

const labelId = useId();
const { fields, error } = useWidget(model, props);
const { value, attrs, disabled, readonly, errorText: valueError } =
	useWidgetField(model, props, computed(() => fields.value[0]));
const { value: exclude, disabled: modeDisabled, readonly: modeReadonly, errorText: modeError } =
	useWidgetField(model, props, computed(() => fields.value[1]));

/* Filter mode controls */

// Keep the UI radio values out of native FormData. The API uses the fields in the model.
const modeName = useId();
const modes = ['include', 'exclude'];

const mode = computed({
	get: () => exclude.value === true ? 'exclude' : 'include',
	set: option => { exclude.value = option === 'exclude'; },
});

const texts = computed(() => ({
	modeLabel: 'Match options',
	include: 'Only selected',
	exclude: 'Except selected',
	clear: 'Clear',
	...props.meta.texts,
}));
</script>
