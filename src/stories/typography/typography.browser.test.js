import assert from 'node:assert/strict';
import { test } from 'node:test';
import tailwindcss from '@tailwindcss/vite';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/stories/typography/typography.browser.fixture.js', 'setTypographyScheme', {
	plugins: [tailwindcss()],
	markup: `
		<h1>Typography</h1>
		<h2>Examples</h2>
		<p>Read the <a href="#examples">examples</a> and <strong>check the results</strong> for <b>each section</b>.</p>
		<blockquote>Give the reader a <strong>verifiable example</strong>.</blockquote>
		<p>Press <kbd>Enter</kbd> to run <code>pnpm build</code>.</p>
		<ul id="examples"><li>Unordered item<ul><li>Nested item</li></ul></li></ul>
		<ol type="A"><li>Ordered item</li></ol>
		<nav><ul class="fui-header-nav-list"><li>Navigation item</li></ul></nav>
		<p class="fui-select-custom-error" role="alert">Select an item</p>
		<h2 class="fui:text-sm">Small heading</h2>
		<div id="typography-preview"></div>
	`,
});

// Base typography restores heading hierarchy, paragraph spacing, and list markers after Preflight.
test('base typography styles semantic HTML after Preflight', async t => {
	const page = await fixture(t);
	const h1Size = await page.locator('h1').evaluate(element => parseFloat(getComputedStyle(element).fontSize));
	const h2Size = await page.locator('h2').first().evaluate(element => parseFloat(getComputedStyle(element).fontSize));
	assert.ok(h1Size > h2Size && h2Size > 16);
	assert.equal(await page.locator('p').first().evaluate(element => getComputedStyle(element).marginBlockEnd), '16px');
	assert.equal(await page.locator('#examples').evaluate(element => getComputedStyle(element).listStyleType), 'disc');
	assert.equal(await page.locator('#examples ul').evaluate(element => getComputedStyle(element).marginBlockEnd), '0px');
	assert.equal(await page.locator('ol').evaluate(element => getComputedStyle(element).listStyleType), 'upper-alpha');
});

// Preformatted text inherits four-space tab stops from the base stylesheet.
test('preformatted text uses four-space tab stops', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTypographyPreview('blocks'));
	const block = page.frameLocator('iframe[title="Typography preview"]').locator('pre');
	assert.match(await block.textContent(), /\n\tcolor-scheme/);
	assert.equal(await block.evaluate(element => getComputedStyle(element).tabSize), '4');
});

// Text, heading, and underlined link colors respond to the app's color scheme.
test('base typography colors follow color-scheme', async t => {
	const page = await fixture(t);
	const colors = () => page.locator('h1, p:first-of-type, a').evaluateAll(elements =>
		elements.map(element => getComputedStyle(element).color));
	await page.evaluate(() => window.setTypographyScheme('light'));
	const light = await colors();
	await page.evaluate(() => window.setTypographyScheme('dark'));
	const dark = await colors();
	for (const [index, color] of light.entries()) assert.notEqual(color, dark[index]);
	assert.equal(await page.locator('a').evaluate(element => getComputedStyle(element).textDecorationLine), 'underline');
});

// Quotes have their own tone, with bold emphasis in the heading color.
for (const scheme of ['light', 'dark']) {
	test(`bold text stands out in paragraphs and quotes in the ${scheme} scheme`, async t => {
		const page = await fixture(t);
		await page.evaluate(scheme => window.setTypographyScheme(scheme), scheme);
		const headingColor = await page.locator('h1').evaluate(element => getComputedStyle(element).color);
		const paragraphColor = await page.locator('p').first().evaluate(element => getComputedStyle(element).color);
		const quoteColor = await page.locator('blockquote').evaluate(element => getComputedStyle(element).color);
		assert.notEqual(quoteColor, paragraphColor);

		const emphasis = await page.locator('strong, b').evaluateAll(elements => elements.map(element => {
			const { color, fontWeight, fontStyle } = getComputedStyle(element);
			return { color, fontWeight, fontStyle, surroundingColor: getComputedStyle(element.parentElement).color };
		}));

		for (const style of emphasis) {
			assert.equal(style.color, headingColor);
			assert.notEqual(style.color, style.surroundingColor);
			assert.equal(style.fontWeight, '700');
		}
		assert.deepEqual(emphasis.map(style => style.fontStyle), ['normal', 'normal', 'italic']);
	});
}

// The selection background switches with the color scheme and can be overridden by the app.
test('base typography styles text selection in both color schemes', async t => {
	const page = await fixture(t);
	const selection = () => page.locator('p').first().evaluate(element => {
		const { backgroundColor, color } = getComputedStyle(element, '::selection');
		return { backgroundColor, color };
	});

	await page.evaluate(() => window.setTypographyScheme('light'));
	const light = await selection();
	await page.evaluate(() => window.setTypographyScheme('dark'));
	const dark = await selection();
	assert.notEqual(light.backgroundColor, dark.backgroundColor);
	assert.notEqual(light.color, dark.color);

	await page.addStyleTag({ content: ':root { --fui-color-selection: #035a65; }' });
	assert.equal((await selection()).backgroundColor, 'rgb(3, 90, 101)');
});

// Keyboard input looks like a key with a raised edge and adapts to the current color scheme.
test('kbd has a keycap style in both color schemes', async t => {
	const page = await fixture(t);
	const key = page.locator('kbd');
	const background = () => key.evaluate(element => getComputedStyle(element).backgroundColor);
	await page.evaluate(() => window.setTypographyScheme('light'));
	const light = await background();
	await page.evaluate(() => window.setTypographyScheme('dark'));
	const dark = await background();

	assert.notEqual(light, dark);
	assert.deepEqual(await key.evaluate(element => {
		const { display, borderBlockStartWidth, borderBlockEndWidth, borderRadius } = getComputedStyle(element);
		return [display, borderBlockStartWidth, borderBlockEndWidth, borderRadius, element.tabIndex];
	}), ['inline-block', '1px', '2px', '4px', -1]);
	assert.equal(await page.locator('code').evaluate(element => getComputedStyle(element).borderBlockEndWidth), '0px');
});

// Quote and keycap colors follow their assigned palette steps rather than the text and heading colors.
test('quote and keycap colors follow dedicated Tailwind palette steps', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.setTypographyScheme('light'));
	const colors = () => page.locator('blockquote, kbd').evaluateAll(elements => elements.map(element => {
		const { color, backgroundColor, borderInlineStartColor } = getComputedStyle(element);
		return [element.matches('blockquote') ? color : backgroundColor, borderInlineStartColor];
	}));

	const before = await colors();
	await page.addStyleTag({ content: ':root { --fui-color-text: #47643b; --fui-color-header: #17383e; }' });
	assert.deepEqual(await colors(), before);

	await page.addStyleTag({ content: ':root { --fui-color-gray-800: #47643b; --fui-color-gray-50: #edf8ed; }' });
	const [quote, keycap] = await colors();
	assert.equal(quote[0], 'rgb(71, 100, 59)');
	assert.equal(keycap[0], 'rgb(237, 248, 237)');
});

// Component spacing and list resets, as well as explicit utilities, override element defaults.
test('component styles and utilities take precedence over base typography', async t => {
	const page = await fixture(t);
	assert.equal(await page.locator('nav ul').evaluate(element => getComputedStyle(element).listStyleType), 'none');
	assert.equal(await page.locator('[role="alert"]').evaluate(element => getComputedStyle(element).marginBlockEnd), '0px');
	assert.equal(await page.getByRole('heading', { name: 'Small heading' }).evaluate(element => getComputedStyle(element).fontSize), '14px');
});

// The Storybook article follows the canvas color scheme and exposes its background through the iframe.
test('the typography article follows its canvas without inheriting canvas typography', async t => {
	const page = await fixture(t, { colorScheme: 'light' });
	await page.addStyleTag({ content: 'h1 { font-size: 64px; }' });
	await page.evaluate(() => window.mountTypographyPreview());
	const preview = page.frameLocator('iframe[title="Typography preview"]');
	const heading = preview.getByRole('heading', { level: 1 });
	const headingStyle = () => heading.evaluate(element => {
		const style = getComputedStyle(element);
		return { fontSize: style.fontSize, color: style.color };
	});

	const light = await headingStyle();
	await page.evaluate(() => window.setTypographyScheme('dark'));
	const dark = await headingStyle();

	assert.equal(light.fontSize, '48px');
	assert.equal(dark.fontSize, light.fontSize);
	assert.notEqual(dark.color, light.color);
	assert.equal(await preview.locator('body').evaluate(element => getComputedStyle(element).backgroundColor), 'rgba(0, 0, 0, 0)');
});

// The article uses a smaller title on narrow screens and sets its lead apart from body copy.
test('the typography article scales its title and lead on narrow screens', async t => {
	const page = await fixture(t, { viewport: { width: 390, height: 844 } });
	await page.evaluate(() => window.mountTypographyPreview());
	const preview = page.frameLocator('iframe[title="Typography preview"]');
	const fontSize = locator => locator.evaluate(element => getComputedStyle(element).fontSize);

	assert.equal(await fontSize(preview.locator('h1')), '36px');
	assert.equal(await fontSize(preview.locator('.fui-lead')), '18px');
	assert.equal(await fontSize(preview.locator('section p').first()), '16px');
});

// The compact table fits more rows by reducing padding while keeping the same text size.
test('the compact table keeps the default text size and reduces cell padding', async t => {
	const page = await fixture(t, { viewport: { width: 390, height: 844 } });
	await page.evaluate(() => window.mountTypographyPreview('tables'));
	const preview = page.frameLocator('iframe[title="Typography preview"]');
	const cellStyle = name => preview.getByRole('table', { name, exact: true }).getByRole('cell').first().evaluate(element => {
		const { fontSize, paddingBlockStart } = getComputedStyle(element);
		return { fontSize, paddingBlockStart };
	});
	const standard = await cellStyle('Default');
	const compact = await cellStyle('Compact');

	assert.equal(standard.paddingBlockStart, '16px');
	assert.equal(compact.paddingBlockStart, '6px');
	assert.equal(compact.fontSize, standard.fontSize);
});
