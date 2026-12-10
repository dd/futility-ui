import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { compileScript, parse } from 'vue/compiler-sfc';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

// Compile the actual SFCs for isolated rendering without a browser or a bundler.
const loadComponent = async (filename) => {
	const source = await readFile(new URL(filename, import.meta.url), 'utf8');
	const { descriptor } = parse(source);
	const { content } = compileScript(descriptor, { id: filename, inlineTemplate: true });
	const moduleSource = content
		.replace("'./optionList.js'", JSON.stringify(new URL('./optionList.js', import.meta.url).href))
		.replaceAll(/from ['"]vue['"]/g, `from ${JSON.stringify(import.meta.resolve('vue'))}`);
	return (await import(`data:text/javascript;base64,${Buffer.from(moduleSource).toString('base64')}`)).default;
};
const FSelectLabel = await loadComponent('./FSelectLabel.vue');
const FSelectArrow = await loadComponent('./FSelectArrow.vue');

// An empty selection displays placeholder text and its visual state.
test('label displays the placeholder when no options are selected', async () => {
	const html = await renderToString(createSSRApp(FSelectLabel, { options: [], placeholder: 'Choose' }));
	assert.match(html, /class="fui-select-label is-placeholder"/);
	assert.match(html, />Choose</);
});

// A single selected option displays its label, including a numeric zero value.
test('label displays a single selected option', async () => {
	const html = await renderToString(createSSRApp(FSelectLabel, {
		options: [ { value: 0, label: 'Zero' } ], placeholder: 'Choose',
	}));
	assert.match(html, />Zero</);
	assert.doesNotMatch(html, /is-placeholder|Choose/);
});

// Multiple selections preserve the supplied order without mutating the options.
test('label displays multiple selected options in order', async () => {
	const options = Object.freeze([
		Object.freeze({ value: 2, label: 'Development' }),
		Object.freeze({ value: 1, label: 'Design' }),
	]);
	const html = await renderToString(createSSRApp(FSelectLabel, { options }));
	assert.match(html, />Development, Design</);
});

// The fourth selection switches the trigger from individual labels to a count.
test('label switches to a count above three selections', async () => {
	const options = ['A', 'B', 'C', 'D'].map((label) => ({ label }));
	const render = (options) => renderToString(createSSRApp(FSelectLabel, { options }));
	assert.match(await render(options.slice(0, 3)), /A, B, C/);
	const html = await render(options);
	assert.match(html, /Selected: 4/);
	assert.doesNotMatch(html, /A, B/);
});

// The caller can translate the entire summary using the number of selected options.
test('label formats the summary with the supplied formatter', async () => {
	const options = Array.from({ length: 10 }, (_, value) => ({ value }));
	const html = await renderToString(createSSRApp(FSelectLabel, {
		options,
		formatCount: (count) => `${count} selected`,
	}));
	assert.match(html, /10 selected/);
});

// A consumer can replace the text while retaining the label wrapper.
test('label slot overrides the default text', async () => {
	const html = await renderToString(createSSRApp({
		render: () => h(FSelectLabel, { options: [ { label: 'Design' } ] }, {
			default: () => h('strong', 'Custom value'),
		}),
	}));
	assert.match(html, /<strong>Custom value<\/strong>/);
	assert.doesNotMatch(html, /Design/);
});

// The decorative arrow reflects open state without becoming an interactive control.
test('arrow reflects both popup states and is hidden from accessibility APIs', async () => {
	for (const open of [ false, true ]) {
		const html = await renderToString(createSSRApp(FSelectArrow, { open }));
		assert.equal(html.includes('is-open'), open);
		assert.match(html, /aria-hidden="true"/);
		assert.doesNotMatch(html, /tabindex|<button/);
	}
});

// A missing or empty label falls back to the value, including zero and false.
test('label shows readable values until labels arrive', async () => {
	const options = [ { value: 0 }, { value: false, label: '' }, { value: 'design' } ];
	const html = await renderToString(createSSRApp(FSelectLabel, { options }));
	assert.match(html, /0, false, design/);
});

// An object selection without a label still displays its value and selected styling.
test('label renders object values instead of the placeholder', async () => {
	const html = await renderToString(createSSRApp(FSelectLabel, {
		options: [ { value: { id: 42 } } ], placeholder: 'Choose',
	}));
	assert.match(html, /&quot;id&quot;: 42/);
	assert.doesNotMatch(html, /Choose|is-placeholder/);
});

// An explicitly selected empty-string option is still a selection.
test('label uses selection presence even when its text is empty', async () => {
	const html = await renderToString(createSSRApp(FSelectLabel, {
		options: [ { value: '' } ], placeholder: 'Choose',
	}));
	assert.doesNotMatch(html, /Choose|is-placeholder/);
});
