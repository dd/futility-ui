import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FFileSelect/fileSelect.browser.fixture.js', 'mountFileSelect', {
	plugins: [tailwindcss()],
});

const textFile = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('notes') };
const imageFile = { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('test image') };

// The compact control uses the native chooser and keeps its form value and events in sync.
test('FFileSelect opens by keyboard and reports the selected file', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ required: true }));
	const input = page.getByLabel('Select attachments');
	assert.equal(await input.evaluate(element => element.validity.valueMissing), true);

	await page.keyboard.press('Tab');
	assert.equal(await input.evaluate(element => element.matches(':focus-visible')), true);
	const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.keyboard.press('Space')]);
	await chooser.setFiles(textFile);
	await page.getByText(textFile.name).waitFor();

	assert.deepEqual(await page.evaluate(() => window.fileSelection()), {
		model: [textFile.name],
		selected: [textFile.name],
		rejected: [],
		form: [textFile.name],
	});
	assert.equal(await input.evaluate(element => element.validity.valueMissing), false);
});

// A mixed drop keeps accepted extensions and MIME types, reports rejected files and populates FormData.
test('FFileSelectArea filters a drop and keeps the accepted files in order', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true, multiple: true, accept: '.txt,image/*' }));
	const area = page.locator('.fui-file-select-area');
	const dataTransfer = await page.evaluateHandle(() => {
		const transfer = new DataTransfer();
		transfer.items.add(new File(['notes'], 'notes.TXT', { type: 'application/octet-stream' }));
		transfer.items.add(new File(['photo'], 'photo.jpg', { type: 'image/jpeg' }));
		transfer.items.add(new File(['pdf'], 'report.pdf', { type: 'application/pdf' }));
		return transfer;
	});

	await area.dispatchEvent('dragenter', { dataTransfer });
	assert.equal(await area.getAttribute('data-dragging'), '');
	await area.dispatchEvent('drop', { dataTransfer, bubbles: true, cancelable: true });
	assert.equal(await area.getAttribute('data-dragging'), null);
	await page.getByText('2 files selected').waitFor();
	assert.deepEqual(await page.evaluate(() => window.fileSelection()), {
		model: ['notes.TXT', 'photo.jpg'],
		selected: ['notes.TXT', 'photo.jpg'],
		rejected: ['report.pdf'],
		form: ['notes.TXT', 'photo.jpg'],
	});
});

// A chooser selection consisting entirely of unsupported files retains the previous selection.
test('FFileSelect preserves its selection when the replacement is rejected', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ accept: 'text/plain' }));
	const input = page.getByLabel('Select attachments');
	await input.setInputFiles(textFile);
	await input.setInputFiles(imageFile);

	assert.deepEqual(await page.evaluate(() => window.fileSelection()), {
		model: [textFile.name],
		selected: [textFile.name],
		rejected: [imageFile.name],
		form: [textFile.name],
	});
});

// The native disabled fieldset also blocks drops on the area.
test('FFileSelectArea ignores files dropped inside a disabled fieldset', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true, fieldsetDisabled: true }));
	const area = page.locator('.fui-file-select-area');
	const dataTransfer = await page.evaluateHandle(() => {
		const transfer = new DataTransfer();
		transfer.items.add(new File(['notes'], 'notes.txt'));
		return transfer;
	});

	await area.dispatchEvent('drop', { dataTransfer, bubbles: true, cancelable: true });
	assert.equal(await area.locator('input[type=file]').isDisabled(), true);
	assert.equal(await area.locator('button.fui-file-select-area-browse').isDisabled(), true);
	assert.deepEqual(await page.evaluate(() => window.fileSelection()), {
		model: [], selected: [], rejected: [], form: [],
	});
});

// Both the application's v-model and the form reset can clear a native file selection.
test('FFileSelect clears the native input and display on reset', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect());
	const input = page.getByLabel('Select attachments');

	await input.setInputFiles(textFile);
	await page.evaluate(() => window.clearFileModel());
	await page.getByText('No file chosen').waitFor();
	assert.equal(await input.evaluate(element => element.files.length), 0);

	await input.setInputFiles(textFile);
	await page.getByRole('button', { name: 'Reset form' }).click();
	await page.getByText('No file chosen').waitFor();
	assert.deepEqual(await page.evaluate(() => window.fileSelection().model), []);
});

// The compact field highlights its outer border on focus in both schemes.
for (const scheme of ['light', 'dark']) {
	test(`FFileSelect uses the FInput focus border in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => {
			document.documentElement.style.colorScheme = scheme;
			window.mountFileSelect();
		}, scheme);
		const field = page.locator('.fui-file-select');
		const divider = field.locator('.fui-file-select-choose');
		const originalBorder = await field.evaluate(element => getComputedStyle(element).borderColor);

		await page.keyboard.press('Tab');

		const focused = await field.evaluate(element => {
			const reference = document.createElement('span');
			reference.style.color = 'var(--fui-color-input-bf)';
			element.append(reference);
			const focusColor = getComputedStyle(reference).color;
			reference.remove();
			return { border: getComputedStyle(element).borderColor, focusColor };
		});
		assert.notEqual(focused.border, originalBorder);
		assert.equal(focused.border, focused.focusColor);
		assert.equal(await divider.evaluate(element => getComputedStyle(element).borderInlineEndColor), originalBorder);
	});
}

// Error styles apply to both parts of the compact control and keep their color on focus.
test('FFileSelect uses one error color for text and borders across both segments', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ error: true }));
	const colors = await page.locator('.fui-file-select').evaluate(element => {
		const field = getComputedStyle(element);
		const choose = getComputedStyle(element.querySelector('.fui-file-select-choose'));
		const status = getComputedStyle(element.querySelector('.fui-file-select-status'));
		return {
			fieldBorder: field.borderColor,
			divider: choose.borderInlineEndColor,
			fieldText: field.color,
			chooseText: choose.color,
			statusText: status.color,
			fieldBackground: field.backgroundColor,
			chooseBackground: choose.backgroundColor,
			weight: choose.fontWeight,
		};
	});

	assert.equal(colors.divider, colors.fieldBorder);
	assert.equal(colors.chooseText, colors.fieldText);
	assert.equal(colors.statusText, colors.fieldText);
	assert.notEqual(colors.chooseBackground, colors.fieldBackground);
	assert.equal(colors.weight, '400');

	await page.keyboard.press('Tab');
	assert.equal(await page.locator('.fui-file-select').evaluate(element => getComputedStyle(element).borderColor), colors.fieldBorder);
});

// The dark success state highlights the text and border while retaining the normal surface.
test('FFileSelectArea preserves the dark surface in the success state', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		document.documentElement.style.colorScheme = 'dark';
		window.mountFileSelect({ area: true });
	});
	const area = page.locator('.fui-file-select-area');
	const readColors = element => {
		const style = getComputedStyle(element);
		const outline = getComputedStyle(element.querySelector('.fui-file-select-area-border'));
		return { background: style.backgroundColor, text: style.color, stroke: outline.stroke };
	};
	const normal = await area.evaluate(readColors);
	await page.evaluate(() => window.setFileSelectProps({ success: true }));
	const success = await area.evaluate(readColors);

	assert.equal(success.background, normal.background);
	assert.notEqual(success.text, normal.text);
	assert.notEqual(success.stroke, normal.stroke);
});

// Browse takes keyboard focus in both schemes while the area keeps its border.
for (const scheme of ['light', 'dark']) {
	test(`FFileSelectArea highlights Browse on keyboard focus in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => {
			document.documentElement.style.colorScheme = scheme;
			window.mountFileSelect({ area: true });
		}, scheme);
		const area = page.locator('.fui-file-select-area');
		const browse = area.locator('button.fui-file-select-area-browse');
		const border = area.locator('.fui-file-select-area-border');
		const originalStroke = await border.evaluate(element => getComputedStyle(element).stroke);

		await page.keyboard.press('Tab');
		assert.equal(await browse.evaluate(element => element.matches(':focus-visible')), true);
		await page.waitForFunction(() => {
			const browse = document.querySelector('.fui-file-select-area-browse');
			return getComputedStyle(browse).outlineColor !== 'rgba(0, 0, 0, 0)';
		});
		assert.equal(await area.evaluate(element => getComputedStyle(element).outlineStyle), 'none');
		assert.equal(await border.evaluate(element => getComputedStyle(element).stroke), originalStroke);
		await page.keyboard.press('Tab');
		assert.equal(await page.getByRole('button', { name: 'Reset form' }).evaluate(element => element === document.activeElement), true);
	});
}

// An error on the drop area does not override Browse's own focus color.
test('FFileSelectArea keeps the primary Browse focus ring on error', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		document.documentElement.style.colorScheme = 'dark';
		window.mountFileSelect({ area: true, error: true });
	});
	const browse = page.locator('button.fui-file-select-area-browse');
	const expected = await browse.evaluate(element => {
		const reference = document.createElement('span');
		reference.style.color = 'var(--fui-b-outline-color)';
		element.append(reference);
		const color = getComputedStyle(reference).color;
		reference.remove();
		return color;
	});
	await page.keyboard.press('Tab');
	await page.waitForFunction(color => {
		const button = document.querySelector('.fui-file-select-area-browse:focus-visible');
		return button && getComputedStyle(button).outlineColor === color;
	}, expected);
});

// Gray Browse buttons use a neutral ring adapted to the drop area's scheme.
for (const [scheme, browseColor, focusColor] of [
	['light', 'gray-200', 'var(--fui-color-gray-200)'],
	['dark', 'gray-800', 'var(--fui-color-gray-700)'],
]) {
	test(`FFileSelectArea gives ${browseColor} Browse a visible ring in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(({ scheme, browseColor }) => {
			document.documentElement.style.colorScheme = scheme;
			window.mountFileSelect({ area: true, browseColor });
		}, { scheme, browseColor });
		await page.keyboard.press('Tab');
		const expected = await page.locator('.fui-file-select-area').evaluate((element, color) => {
			const reference = document.createElement('span');
			reference.style.color = color;
			element.append(reference);
			const resolvedColor = getComputedStyle(reference).color;
			reference.remove();
			return resolvedColor;
		}, focusColor);
		await page.waitForFunction(color => {
			const browse = document.querySelector('.fui-file-select-area-browse');
			return browse.matches(':focus-visible') && getComputedStyle(browse).outlineColor === color;
		}, expected);
	});
}

// The Browse size uses the existing FButton scale.
test('FFileSelectArea adjusts Browse height with browseSize', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true, browseSize: '2xs' }));
	const browse = page.locator('.fui-file-select-area-browse');
	assert.equal((await browse.boundingBox()).height, 28);
	await page.evaluate(() => window.setFileSelectProps({ browseSize: 'm' }));
	assert.equal((await browse.boundingBox()).height, 42);
});

// Hovering over the drop zone background leaves both surfaces in their resting state.
test('FFileSelectArea only highlights Browse when the pointer is over the button', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true }));
	const area = page.locator('.fui-file-select-area');
	const browse = area.locator('button.fui-file-select-area-browse');
	const areaColor = await area.evaluate(element => getComputedStyle(element).backgroundColor);
	const buttonColor = await browse.evaluate(element => getComputedStyle(element).backgroundColor);

	await area.hover({ position: { x: 12, y: 12 } });
	assert.equal(await area.evaluate(element => getComputedStyle(element).backgroundColor), areaColor);
	assert.equal(await browse.evaluate(element => getComputedStyle(element).backgroundColor), buttonColor);

	await browse.hover();
	await page.waitForFunction(color => {
		const button = document.querySelector('.fui-file-select-area-browse');
		return getComputedStyle(button).backgroundColor !== color;
	}, buttonColor);
	assert.equal(await area.evaluate(element => getComputedStyle(element).backgroundColor), areaColor);
});

// A neutral Browse appearance still opens the same native chooser.
test('FFileSelectArea accepts a button palette color without changing activation', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true, browseColor: 'gray-200' }));
	const browse = page.locator('button.fui-file-select-area-browse');
	assert.equal(await browse.evaluate(element => element.classList.contains('fui-b-color-gray-200')), true);
	const chooserPromise = page.waitForEvent('filechooser');
	await browse.press('Space');
	const chooser = await chooserPromise;
	await chooser.setFiles(textFile);
	await page.getByText(textFile.name).waitFor();
});

// Clicking the background also opens the chooser through the native input.
test('FFileSelectArea still opens the chooser outside Browse', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true }));
	const chooserPromise = page.waitForEvent('filechooser');
	await page.locator('.fui-file-select-area').click({ position: { x: 12, y: 12 } });
	const chooser = await chooserPromise;
	await chooser.setFiles(textFile);
	await page.getByText(textFile.name).waitFor();
});

// The actions slot replaces Browse and lets a custom control invoke the existing file input.
test('FFileSelectArea opens the native chooser from the actions slot', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true, customActions: true }));
	const customBrowse = page.getByRole('button', { name: 'Browse', exact: true });
	assert.equal(await page.locator('.fui-file-select-area-browse').count(), 0);

	const [chooser] = await Promise.all([page.waitForEvent('filechooser'), customBrowse.press('Enter')]);
	await chooser.setFiles(textFile);
	assert.deepEqual(await page.evaluate(() => window.fileSelection().model), [textFile.name]);
});

// Custom actions receive pointer events above the file input and reflect the field's disabled state.
test('FFileSelectArea leaves custom actions to the application', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountFileSelect({ area: true, customActions: true }));
	const library = page.getByRole('button', { name: 'Library' });
	const link = page.getByRole('button', { name: 'Link' });

	await library.click();
	await page.getByText('Library opened').waitFor();
	await link.click();
	await page.getByText('Link opened').waitFor();

	await page.evaluate(() => window.setFileSelectProps({ disabled: true }));
	assert.equal(await library.isDisabled(), true);
	assert.equal(await link.isDisabled(), true);
});
