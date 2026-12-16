<template>
	<FButtonText
		v-bind="$attrs"
		:class="['fui-copy-button', { 'fui-copy-button-icon-only': !$slots.default }]"
		type="button"
		:color="color ?? ($slots.default ? 'primary' : 'gray-500')"
		:disabled="disabled"
		:aria-label="ariaLabel ?? ($slots.default ? undefined : 'Copy to clipboard')"
		@click="copyText"
	>
		<slot />
		<FIcon
			:stroke-width="1.6"
			stroke-mode="fixed"
			name="copy_outline"
			:class="{
				'fui-copy-button-default-icon': color == null,
				'fui-copy-button-reveal-icon': showIconOnHover && $slots.default,
			}"
		/>
	</FButtonText>
</template>

<script setup>
import FButtonText from '../FButtonText';
import FIcon from '../FIcon';
import { writeClipboardText } from '../composables/clipboard.js';

defineOptions({ name: 'FCopyButton', inheritAttrs: false });

const props = defineProps({
	/** Plain text to write to the clipboard. */
	text: { type: String, required: true },
	/** Overrides both colors. By default the label is primary and the icon uses the text color. */
	color: String,
	/** Prevents the button from being activated. */
	disabled: Boolean,
	/** Reveals the icon on hover or keyboard focus when the button has a label and the device supports hover. */
	showIconOnHover: Boolean,
	/** Accessible name. Defaults to "Copy to clipboard" for the icon-only button. */
	ariaLabel: String,
});

const emit = defineEmits(['copied', 'error']);
let copying = false;

async function copyText() {
	if (copying) return;

	const text = props.text;
	copying = true;
	try {
		await writeClipboardText(text);
	} catch (error) {
		emit('error', error);
		return;
	} finally {
		copying = false;
	}

	emit('copied', text);
}
</script>
