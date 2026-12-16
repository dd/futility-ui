import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/FButtonText/FButtonText.browser.fixture.js', 'mountButtonTextInParagraph', {
	markup: '<style>@layer base { #app p svg { display: block; } }</style><div id="app"></div>',
	plugins: [tailwindcss()],
});

// Slotted icons grow with the surrounding text, including their stroke.
test('FButtonText scales its icon outline with the font size', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountButtonTextInParagraph({ withIcon: true }));
	const icon = page.locator('.fui-icon-copy_outline');
	assert.equal(await icon.evaluate(element => getComputedStyle(element).getPropertyValue('--fui-icon-vector-effect')), 'none');
	const initial = (await icon.boundingBox()).height;
	await page.locator('#app p').evaluate(element => { element.style.fontSize = '24px'; });
	assert.ok(Math.abs((await icon.boundingBox()).height - initial * 1.5) < 0.05);
});

// A disabled text link blocks keyboard and pointer activation until it is re-enabled.
test('FButtonText suppresses link activation while disabled', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountButtonTextLink());
	const link = page.getByRole('link', { name: 'Disabled text' });
	await link.press('Enter');
	await link.click({ force: true });
	await link.dispatchEvent('auxclick', { button: 1, cancelable: true });
	assert.equal(await page.evaluate(() => window.linkClicks), 0);
	assert.equal(new URL(page.url()).hash, '');
	await page.evaluate(() => window.enableLink());
	await link.press('Enter');
	assert.equal(await page.evaluate(() => window.linkClicks), 1);
	assert.equal(new URL(page.url()).hash, '#destination');
});

for (const scheme of ['light', 'dark']) {
	// Keyboard focus uses the shared secondary outline with room around the text.
	test(`FButtonText uses the secondary focus outline in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => {
			document.documentElement.style.colorScheme = scheme;
			document.documentElement.style.setProperty('--fui-color-focus-secondary', '#2563eb');
			window.mountButtonTextInParagraph();
		}, scheme);
		const button = page.getByRole('button', { name: 'Open order details' });
		const beforeFocus = await button.boundingBox();
		await page.keyboard.press('Tab');
		assert.equal(await button.evaluate(element => element.matches(':focus-visible')), true);
		assert.deepEqual(await button.boundingBox(), beforeFocus);
		await page.waitForFunction(() => getComputedStyle(document.activeElement).outlineColor === 'rgb(37, 99, 235)');
		assert.deepEqual(await button.evaluate(element => {
			const style = getComputedStyle(element);
			return [style.outlineStyle, style.outlineColor, style.outlineWidth, style.outlineOffset,
				style.paddingInlineStart, style.paddingInlineEnd, style.marginInlineStart, style.marginInlineEnd];
		}), ['solid', 'rgb(37, 99, 235)', '2px', '1px', '2px', '2px', '-2px', '-2px']);
	});
}

// When there is too little space left on the line, the icon and label move together.
test('FButtonText moves its label and icon together to the next line', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountButtonTextInParagraph({ withIcon: true }));
	const button = page.getByRole('button', { name: 'Open order' });
	const layout = await button.evaluate(element => {
		const label = document.createRange();
		const labelText = [...element.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
		label.selectNodeContents(labelText);
		const icon = element.querySelector('svg').getBoundingClientRect();
		const text = label.getBoundingClientRect();
		return {
			labelBelowPrefix: text.top >= element.previousElementSibling.getBoundingClientRect().bottom,
			labelBesideIcon: icon.left >= text.right && icon.top < text.bottom && icon.bottom > text.top,
		};
	});
	assert.deepEqual(layout, { labelBelowPrefix: true, labelBesideIcon: true });
});

// A text-only link wraps in the paragraph and its native outline follows both line fragments.
test('FButtonText outlines a wrapped text link across lines', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		document.documentElement.style.setProperty('--fui-color-focus-secondary', '#2563eb');
		window.mountButtonTextInParagraph({ type: 'a' });
	});
	await page.keyboard.press('Tab');
	await page.waitForFunction(() => getComputedStyle(document.activeElement).outlineColor === 'rgb(37, 99, 235)');
	const link = page.getByRole('link', { name: 'Open order details' });
	assert.deepEqual(await link.evaluate(element => {
		const fragments = [...element.getClientRects()];
		const prefix = element.previousElementSibling.getBoundingClientRect();
		const style = getComputedStyle(element);
		return {
			focused: element.matches(':focus-visible'),
			firstFragmentBesidePrefix: fragments[0].y === prefix.y,
			lines: new Set(fragments.map(fragment => fragment.y)).size,
			outline: [style.outlineStyle, style.outlineWidth, style.outlineColor],
		};
	}), {
		focused: true,
		firstFragmentBesidePrefix: true,
		lines: 2,
		outline: ['solid', '2px', 'rgb(37, 99, 235)'],
	});
});

// The browser outlines the full button box when its label wraps inside it.
test('FButtonText outlines a native button with a wrapped label', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountButtonTextInParagraph({ width: '115px' }));
	await page.keyboard.press('Tab');
	const button = page.getByRole('button', { name: 'Open order details' });
	assert.deepEqual(await button.evaluate(element => {
		const label = document.createRange();
		label.selectNodeContents(element);
		const textLines = [...label.getClientRects()].filter(rect => rect.width > 0).map(rect => rect.y);
		const style = getComputedStyle(element);
		return {
			focused: element.matches(':focus-visible'),
			buttonBoxes: element.getClientRects().length,
			textLines: new Set(textLines).size,
			outline: [style.outlineStyle, style.outlineWidth, style.outlineOffset],
		};
	}), {
		focused: true,
		buttonBoxes: 1,
		textLines: 2,
		outline: ['solid', '2px', '1px'],
	});
});
