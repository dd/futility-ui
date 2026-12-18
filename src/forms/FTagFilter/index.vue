<template>
	<FTagPanel
		v-model="selected"
		class="fui-tag-filter"
		:class="{ 'fui-tag-filter-exclude': exclude }"
		:disabled="disabled"
		:readonly="readonly"
	>
		<template #control="{ clear, actionColor, actionSize }">
			<label class="fui-tag-filter-mode">
				<FSwitch
					v-model="exclude"
					:aria-label="texts.modeLabel"
					:disabled="disabled || modeDisabled"
					:readonly="readonly || modeReadonly"
				/>
				<span>{{ exclude ? texts.exclude : texts.include }}</span>
			</label>
			<FButton
				class="fui-tag-panel-action"
				design="transparent"
				:size="actionSize"
				:color="actionColor"
				type="button"
				:disabled="disabled || readonly || !selected?.length"
				@click="clear"
			>
				{{ texts.clear }}
			</FButton>
		</template>
	</FTagPanel>
</template>

<script setup>
import { computed } from 'vue';
import FButton from '@/FButton';
import FSwitch from '@/forms/FSwitch';
import FTagPanel from '@/forms/FTagPanel';

defineOptions({ name: 'FTagFilter' });

/** Selected option values. */
const selected = defineModel({ type: Array, default: () => [] });
/** Whether to exclude the selected values from the result. */
const exclude = defineModel('exclude', { type: Boolean, default: false });

const props = defineProps({
	/** Disables both the mode switch and tag selection. */
	disabled: Boolean,
	/** Prevents changes to both the mode and selection. */
	readonly: Boolean,
	/** Disables the mode switch independently of tag selection. */
	modeDisabled: Boolean,
	/** Keeps the mode switch focusable while preventing changes. */
	modeReadonly: Boolean,
	/** Localized mode labels and the clear action. */
	modeTexts: { type: Object, default: () => ({}) },
});

const texts = computed(() => ({
	modeLabel: 'Exclude selected options',
	include: 'Only selected',
	exclude: 'Except selected',
	clear: 'Clear',
	...props.modeTexts,
}));
</script>
