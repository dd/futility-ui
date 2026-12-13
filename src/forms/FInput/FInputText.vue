<template>
	<label
		class="fui-input fui-input-text"
		:class="[`fui-input-text-${type}`, $attrs.class]"
	>
		<slot name="start" />
		<input
			v-model="model"
			v-bind="inputAttrs()"
			:type="type"
			class="fui-input-input"
		>
		<span
			v-if="['date', 'datetime-local', 'month', 'week'].includes(type)"
			class="fui-input-date_icon"
		>
			<FIcon name="calendar_outline" />
		</span>
		<span v-if="type === 'time'" class="fui-input-time_icon" >
			<FIcon name="clock_outline" />
		</span>
		<slot name="end" />
	</label>
</template>

<script setup >
import { useAttrs, defineAsyncComponent } from 'vue';
const FIcon = defineAsyncComponent(() => import('@/FIcon'));
import { TEXT_ALLOWED_TYPES } from './constants';


defineOptions({
	name: 'FInputText',
	inheritAttrs: false,
});
defineEmits([ 'update:modelValue' ]);
const model = defineModel({ type: [ String, Number ]});

defineProps({
	/** Input type. */
	type: {
		type: String,
		default: 'text',
		validator: (type) => TEXT_ALLOWED_TYPES.includes(type),
	},
});
const attrs = useAttrs();


function inputAttrs() {
	const { class: __omit, ..._attrs } = attrs; // eslint-disable-line no-unused-vars
	return _attrs;
}
</script>
