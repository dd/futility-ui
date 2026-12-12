import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { build, loadConfigFromFile } from 'vite';

// A package subpath must point to a generated entry in both module formats.
test('builds an entry for every published JavaScript import', async () => {
	const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
	const configPath = fileURLToPath(new URL('../vite.config.js', import.meta.url));
	const { config: { build: { lib } } } = await loadConfigFromFile({ command: 'build', mode: 'production' }, configPath);

	for (const [condition, format] of [['import', 'es'], ['require', 'cjs']]) {
		const entries = new Set(Object.keys(lib.entry).map(name => `./dist/${lib.fileName(format, name)}`));
		for (const [path, conditions] of Object.entries(manifest.exports)) {
			const target = conditions[condition]?.default ?? conditions[condition];
			if (target) assert.ok(entries.has(target), `${path} (${condition}) points to an unbuilt entry: ${target}`);
		}
	}
});

// The core entry supports global registration without loading the optional components.
test('keeps the tree editor and modals outside the core module graph', async () => {
	const source = new URL('./', import.meta.url);
	const result = await build({
		configFile: false,
		logLevel: 'silent',
		plugins: [vue(), {
			name: 'core-entry-test',
			resolveId: id => id === './__spritemap' ? '\0test-sprite' : undefined,
			load: id => id === '\0test-sprite' ? 'export default "";' : undefined,
		}],
		resolve: {
			alias: { '@': fileURLToPath(source) },
			extensions: ['.js', '.vue', '.json'],
		},
		build: {
			write: false,
			lib: { entry: fileURLToPath(new URL('index.js', source)), formats: ['es'] },
			rollupOptions: { external: ['vue', 'vue-final-modal'] },
		},
	});
	const chunks = [result].flat().flatMap(bundle => bundle.output).filter(entry => entry.type === 'chunk');
	const entry = chunks.find(chunk => chunk.isEntry);
	assert.ok(entry.exports.includes('install'));
	assert.ok(entry.exports.includes('FButton'));
	assert.deepEqual(entry.exports.filter(name => /^(FMpTree|FModal|FMLayout|useFModal)/.test(name)), []);
	assert.deepEqual(chunks.flatMap(chunk => chunk.imports).filter(id => id === 'vue-final-modal'), []);
	assert.deepEqual(chunks.flatMap(chunk => chunk.moduleIds).filter(id => /\/(FMpTree|FModal)\//.test(id)), []);
});
