import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FCopyButton/FCopyButton.browser.fixture.js', 'mountCopyButton', {
	plugins: [tailwindcss()],
});

// The icon-only button is keyboard accessible and confirms only a completed write.
test('FCopyButton confirms a completed write without submitting its form', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		window.clipboardWrites = [];
		navigator.clipboard.writeText = text => new Promise(resolve => {
			window.clipboardWrites.push(text);
			window.finishCopy = resolve;
		});
		window.mountCopyButton({ text: 'SKU-1042', type: 'submit' });
	});
	const button = page.getByRole('button', { name: 'Copy to clipboard' });
	await page.keyboard.press('Tab');
	assert.equal(await button.evaluate(element => element === document.activeElement), true);
	await page.keyboard.press('Enter');
	await page.keyboard.press('Space');
	assert.deepEqual(await page.evaluate(() => window.clipboardWrites), ['SKU-1042']);
	assert.deepEqual(await page.evaluate(() => window.copyEvents), []);
	assert.equal(await page.evaluate(() => window.formSubmissions), 0);
	await page.evaluate(() => window.finishCopy());
	await page.waitForFunction(() => window.copyEvents.length === 1);
	assert.deepEqual(await page.evaluate(() => window.copyEvents), [{ text: 'SKU-1042' }]);
});

// A visible label names the button and a denied write reports the browser error.
test('FCopyButton emits an error when clipboard access is denied', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		navigator.clipboard.writeText = () => Promise.reject(new DOMException('Permission denied', 'NotAllowedError'));
		document.execCommand = () => true;
		window.mountCopyButton({ text: 'SKU-1042' }, 'Copy SKU');
	});
	await page.getByRole('button', { name: 'Copy SKU', exact: true }).click();
	await page.waitForFunction(() => window.copyEvents.length === 1);
	assert.deepEqual(await page.evaluate(() => window.copyEvents), [{ error: 'NotAllowedError' }]);
});

// Without the Clipboard API, the keyboard click copies a temporary selection and restores focus.
test('FCopyButton copies when the Clipboard API is unavailable', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', { value: undefined });
		document.execCommand = command => {
			const field = document.activeElement;
			window.copyCommand = command;
			window.selectedText = field.value.slice(field.selectionStart, field.selectionEnd);
			return true;
		};
		window.mountCopyButton({ text: 'SKU-1042', 'aria-label': 'Copy SKU' });
	});
	const button = page.getByRole('button', { name: 'Copy SKU', exact: true });
	await page.keyboard.press('Tab');
	await page.keyboard.press('Space');
	assert.deepEqual(await page.evaluate(() => [window.copyCommand, window.selectedText]), ['copy', 'SKU-1042']);
	assert.deepEqual(await page.evaluate(() => window.copyEvents), [{ text: 'SKU-1042' }]);
	assert.equal(await page.locator('textarea').count(), 0);
	assert.equal(await button.evaluate(element => element === document.activeElement), true);
});

// A rejected copy command reports failure and removes the temporary selection.
test('FCopyButton reports a rejected copy command', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', { value: undefined });
		document.execCommand = () => false;
		window.mountCopyButton({ text: 'SKU-1042' });
	});
	await page.getByRole('button', { name: 'Copy to clipboard' }).click();
	assert.deepEqual(await page.evaluate(() => window.copyEvents), [{ error: 'NotAllowedError' }]);
	assert.equal(await page.locator('textarea').count(), 0);
});

// When neither copy method is available the button reports unsupported access.
test('FCopyButton reports unavailable clipboard access', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', { value: undefined });
		document.execCommand = undefined;
		window.mountCopyButton({ text: 'SKU-1042', 'aria-label': 'Copy SKU' });
	});
	await page.getByRole('button', { name: 'Copy SKU', exact: true }).click();
	assert.deepEqual(await page.evaluate(() => window.copyEvents), [{ error: 'NotSupportedError' }]);
});

// A disabled button cannot start a clipboard write.
test('FCopyButton does not copy while disabled', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		window.clipboardWrites = 0;
		navigator.clipboard.writeText = async () => { window.clipboardWrites++; };
		window.mountCopyButton({ text: 'SKU-1042', disabled: true });
	});
	const button = page.getByRole('button', { name: 'Copy to clipboard' });
	assert.equal(await button.isDisabled(), true);
	await button.dispatchEvent('click');
	assert.equal(await page.evaluate(() => window.clipboardWrites), 0);
});

for (const scheme of ['light', 'dark']) {
	// The icon-only button follows the regular text color token in either scheme.
	test(`FCopyButton defaults to the text color in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => {
			document.documentElement.style.colorScheme = scheme;
			document.documentElement.style.setProperty('--fui-color-text', '#5b6472');
			window.mountCopyButton({ text: 'SKU-1042' });
		}, scheme);
		const icon = page.getByRole('button', { name: 'Copy to clipboard' }).locator('svg');
		assert.equal(await icon.evaluate(element => getComputedStyle(element).color), 'rgb(91, 100, 114)');
	});

	// A visible label uses primary while the copy icon follows the regular text token.
	test(`FCopyButton uses a primary label and text-colored icon in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => {
			document.documentElement.style.colorScheme = scheme;
			document.documentElement.style.setProperty('--fui-color-text', '#5b6472');
			window.mountCopyButton({ text: 'SKU-1042' }, 'Copy SKU');
		}, scheme);
		const button = page.getByRole('button', { name: 'Copy SKU' });
		assert.deepEqual(await button.evaluate(element => {
			const reference = document.createElement('span');
			document.body.append(reference);
			reference.style.color = 'var(--fui-color-primary-600)';
			const primary = getComputedStyle(reference).color;
			reference.remove();
			return {
				usesPrimaryLabel: getComputedStyle(element).color === primary,
				iconColor: getComputedStyle(element.querySelector('svg')).color,
			};
		}), { usesPrimaryLabel: true, iconColor: 'rgb(91, 100, 114)' });
	});
}

for (const label of [undefined, 'Copy SKU']) {
	for (const interaction of ['hover', 'keyboard focus']) {
		// Either button variant gives the default icon the heading color on interaction.
		test(`FCopyButton highlights the icon on ${interaction} ${label ? 'with a label' : 'without a label'}`, async t => {
			const page = await fixture(t);
			await page.evaluate(label => {
				document.documentElement.style.setProperty('--fui-color-header', '#1b273a');
				window.mountCopyButton({ text: 'SKU-1042' }, label);
			}, label);
			const button = page.getByRole('button', { name: label ?? 'Copy to clipboard' });
			if (interaction === 'hover') {
				await button.hover();
			} else {
				await page.keyboard.press('Tab');
				assert.equal(await button.evaluate(element => element.matches(':focus-visible')), true);
			}
			await page.waitForFunction(() => getComputedStyle(document.querySelector('button svg')).color === 'rgb(27, 39, 58)');
		});
	}
}

// Hover reveals the icon without resizing the button and leaving hides it again.
test('FCopyButton reserves space for an icon revealed on hover', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountCopyButton({ text: 'SKU-1042', showIconOnHover: true }, 'Copy SKU'));
	const button = page.getByRole('button', { name: 'Copy SKU' });
	const icon = button.locator('svg');
	const beforeHover = await button.boundingBox();
	assert.equal(await icon.evaluate(element => getComputedStyle(element).opacity), '0');
	await button.hover();
	assert.equal(await icon.evaluate(element => getComputedStyle(element).opacity), '1');
	assert.deepEqual(await button.boundingBox(), beforeHover);
	await page.mouse.move(300, 300);
	assert.equal(await icon.evaluate(element => getComputedStyle(element).opacity), '0');
});

// Reaching a labeled button with the keyboard reveals its icon.
test('FCopyButton reveals a hidden icon on keyboard focus', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountCopyButton({ text: 'SKU-1042', showIconOnHover: true }, 'Copy SKU'));
	const button = page.getByRole('button', { name: 'Copy SKU' });
	const icon = button.locator('svg');
	assert.equal(await icon.evaluate(element => getComputedStyle(element).opacity), '0');
	await page.keyboard.press('Tab');
	assert.equal(await button.evaluate(element => element.matches(':focus-visible')), true);
	assert.equal(await icon.evaluate(element => getComputedStyle(element).opacity), '1');
});

// A button without a label keeps its only visible content even when the flag is set.
test('FCopyButton keeps its icon visible without a label', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountCopyButton({ text: 'SKU-1042', showIconOnHover: true }));
	const icon = page.getByRole('button', { name: 'Copy to clipboard' }).locator('svg');
	assert.equal(await icon.evaluate(element => getComputedStyle(element).opacity), '1');
});

// A labeled button configured to reveal its icon leaves it visible on a touch device.
test('FCopyButton keeps its icon visible on devices without hover', async t => {
	const page = await fixture(t, { hasTouch: true, isMobile: true });
	await page.evaluate(() => window.mountCopyButton({ text: 'SKU-1042', showIconOnHover: true }, 'Copy SKU'));
	const icon = page.getByRole('button', { name: 'Copy SKU' }).locator('svg');
	assert.equal(await icon.evaluate(element => getComputedStyle(element).opacity), '1');
});

// An explicit palette color overrides both the label and the icon.
test('FCopyButton applies an explicit color to the label and icon', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountCopyButton({ text: 'SKU-1042', color: 'red' }, 'Copy SKU'));
	const button = page.getByRole('button', { name: 'Copy SKU' });
	assert.equal(await button.evaluate(element => {
		const reference = document.createElement('span');
		reference.style.color = 'var(--fui-color-red-600)';
		document.body.append(reference);
		const red = getComputedStyle(reference).color;
		reference.remove();
		return getComputedStyle(element).color === red && getComputedStyle(element.querySelector('svg')).color === red;
	}), true);
});

// The icon-only button draws a square keyboard focus outline centered on the icon.
test('FCopyButton draws a square focus outline around the icon alone', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountCopyButton({ text: 'SKU-1042' }));
	await page.keyboard.press('Tab');
	const button = page.getByRole('button', { name: 'Copy to clipboard' });
	const ring = await button.evaluate(element => {
		const style = getComputedStyle(element);
		const buttonBox = element.getBoundingClientRect();
		const iconBox = element.querySelector('svg').getBoundingClientRect();
		return {
			focused: element.matches(':focus-visible'),
			outline: [style.outlineStyle, style.outlineWidth, style.outlineOffset],
			iconFillsButton: buttonBox.x === iconBox.x && buttonBox.y === iconBox.y
				&& buttonBox.width === iconBox.width && buttonBox.height === iconBox.height,
			square: buttonBox.width === buttonBox.height,
		};
	});
	assert.deepEqual(ring, {
		focused: true, outline: ['solid', '2px', '1px'], iconFillsButton: true, square: true,
	});
});

// The labeled copy button uses the same native outline as FButtonText.
test('FCopyButton draws a wider focus outline around the label and icon', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountCopyButton({ text: 'SKU-1042' }, 'Copy SKU'));
	await page.keyboard.press('Tab');
	const button = page.getByRole('button', { name: 'Copy SKU' });
	assert.equal(await button.evaluate(element => element.matches(':focus-visible')), true);
	assert.deepEqual(await button.evaluate(element => {
		const style = getComputedStyle(element);
		return [style.outlineStyle, style.outlineWidth, style.outlineOffset];
	}), ['solid', '2px', '1px']);
});
