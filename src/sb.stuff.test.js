import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { effectScope, nextTick, reactive } from 'vue';

// Stub Storybook's channel: args updates are accepted but not reflected back
// into the inline canvas, reproducing the Docs behavior without a browser.
const source = (await readFile(new URL('./sb.stuff.js', import.meta.url), 'utf8'))
	.replace("from 'vue'", `from ${JSON.stringify(import.meta.resolve('vue'))}`)
	.replace("import { action } from 'storybook/actions';", 'const action = () => () => {};')
	.replace("import { useArgs } from 'storybook/preview-api';", 'const useArgs = () => [ {}, () => {} ];')
	.replace("import throttle from 'lodash/throttle';", '');
const { makeRenderer } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

function renderModels(t, args, viewMode = 'docs', models = [ 'modelValue', 'open' ]) {
	const scope = effectScope();
	t.after(() => scope.stop());
	return scope.run(() => makeRenderer(models)(args, {
		component: { name: 'Example' }, argTypes: {}, viewMode,
	}).setup().args);
}

// Every inline story keeps its own state when the Storybook channel does not rerender it.
test('Docs models update locally and remain independent between canvases', (t) => {
	const first = renderModels(t, reactive({ modelValue: null, open: false }));
	const second = renderModels(t, reactive({ modelValue: null, open: false }));
	second.value['onUpdate:open'](true);
	assert.equal(second.value.open, true);
	assert.equal(first.value.open, false);
	second.value['onUpdate:modelValue']('design');
	assert.equal(second.value.modelValue, 'design');
	assert.equal(first.value.modelValue, null);
	second.value['onUpdate:open'](false);
	assert.equal(second.value.open, false);
});

// Controls remain authoritative when args change after a local interaction.
test('Docs accepts external Controls updates and custom model event names', async (t) => {
	const args = reactive({ value: 'a' });
	const rendered = renderModels(t, args, 'docs', [ [ 'value', 'onChange', 'change' ] ]);
	rendered.value.onChange('b');
	assert.equal(rendered.value.value, 'b');
	args.value = 'c';
	await nextTick();
	assert.equal(rendered.value.value, 'c');
});

// Standalone stories retain their existing channel-controlled behavior.
test('Canvas mode continues to read models from Storybook args', async (t) => {
	const args = reactive({ open: false });
	const rendered = renderModels(t, args, 'story', [ 'open' ]);
	rendered.value['onUpdate:open'](true);
	assert.equal(rendered.value.open, false);
	args.open = true;
	await nextTick();
	assert.equal(rendered.value.open, true);
});
