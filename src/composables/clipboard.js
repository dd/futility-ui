/**
 * Writes plain text with the Clipboard API, or copies a temporary selection
 * during user activation when the API is unavailable.
 *
 * @param {string} text Text to copy.
 * @returns {Promise<void>} Resolves after a successful copy.
 */
export async function writeClipboardText(text) {
	const clipboard = navigator.clipboard;
	if (clipboard?.writeText) {
		await clipboard.writeText(text);
		return;
	}

	if (!document.execCommand) {
		throw new DOMException('Clipboard API is unavailable', 'NotSupportedError');
	}

	const previousFocus = document.activeElement;
	const field = document.createElement('textarea');
	field.value = text;
	field.readOnly = true;
	field.style.position = 'fixed';
	field.style.opacity = '0';
	document.body.append(field);

	try {
		field.focus({ preventScroll: true });
		field.select();
		if (!document.execCommand('copy')) {
			throw new DOMException('Copy command failed', 'NotAllowedError');
		}
	} finally {
		field.remove();
		previousFocus?.focus({ preventScroll: true });
	}
}
