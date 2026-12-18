<template>
	<label class="fui-tag-panel-chip">
		<input
			type="checkbox"
			:tabindex="tabIndex"
			:checked="checked"
			:disabled="disabled"
			:aria-readonly="readonly || undefined"
			@click="readonly && $event.preventDefault()"
			@change="checked = $event.target.checked"
		/>
		<FChip
			class="fui-tag-panel-chip-content"
			:label="label"
			:color="color"
			:filled="checked"
			:disabled="disabled"
			:size="size"
			shape="default"
			wrap
			label-class="fui-tag-panel-chip-label"
		>
			<template #end>
				<span class="fui-tag-panel-chip-indicator" aria-hidden="true">
					<FIcon v-if="checked" name="check" />
					<FIcon v-if="checked && !readonly && !disabled" name="close" />
					<FIcon v-if="!checked && !readonly && !disabled" name="plus" />
				</span>
			</template>
		</FChip>
	</label>
</template>

<script setup>
import FChip from '@/FChip/FChip.vue';
import FIcon from '@/FIcon';
import { CHIP_SIZES } from '@/FChip/constants.js';

defineOptions({ name: 'FTagPanelChip' });

/** Whether this option is selected. */
const checked = defineModel({ type: Boolean, default: false });

defineProps({
	/** Visible label and accessible name for the checkbox. */
	label: { type: String, required: true },
	/** Built-in or custom chip color name. */
	color: { type: String, default: 'surface' },
	/** Visual size of the chip. */
	size: { type: String, default: 'm', validator: value => CHIP_SIZES.includes(value) },
	/** Disables selection and removes the checkbox from the tab order. */
	disabled: Boolean,
	/** The panel uses a single tab stop across its tags. */
	tabIndex: Number,
	/** Keeps the checkbox focusable and prevents edits. */
	readonly: Boolean,
});
</script>
