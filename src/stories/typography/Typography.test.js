import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readCsf } from 'storybook/internal/csf-tools';

// The typography examples can render inside the docs page without occupying sidebar entries.
test('typography examples are docs-only stories', async () => {
	const path = fileURLToPath(new URL('./Typography.stories.js', import.meta.url));
	const source = await readCsf(path, { makeTitle: title => title });
	const stories = source.parse().indexInputs;
	assert.deepEqual(stories.map(story => story.exportName), ['Article', 'Headings', 'Inline', 'Blocks', 'Tables', 'Scheme']);
	assert.ok(stories.every(story => story.tags.includes('!dev')));
});
