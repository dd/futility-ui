import assert from 'node:assert/strict';
import { test } from 'node:test';

// Public documentation excludes the internal kit while retaining public widget stories.
test('public Storybook excludes select-kit stories and documentation', async () => {
	const previous = process.env.STORYBOOK_PUBLIC;
	process.env.STORYBOOK_PUBLIC = 'true';
	try {
		const { default: config } = await import('./main.js?test=public');
		assert.ok(config.stories.length > 0);
		assert.ok(config.stories.includes('../src/forms/select/FMultiSelect/FMultiSelect.stories.js'));
		assert.ok(config.stories.every((story) => !story.includes('/select-kit/')));
	} finally {
		if (previous === undefined) delete process.env.STORYBOOK_PUBLIC;
		else process.env.STORYBOOK_PUBLIC = previous;
	}
});

// Local Storybook keeps recursive discovery so the internal kit remains available.
// Folders and files placed directly in `_`-prefixed folders (drafts) are skipped.
test('local Storybook includes internal stories and MDX through recursive patterns', async () => {
	const previous = process.env.STORYBOOK_PUBLIC;
	delete process.env.STORYBOOK_PUBLIC;
	try {
		const { default: config } = await import('./main.js?test=local');
		assert.deepEqual(config.stories, [
			'../src/**/!(_*)/*.mdx',
			'../src/**/!(_*)/*.stories.@(js|jsx|mjs|ts|tsx)',
		]);
	} finally {
		if (previous === undefined) delete process.env.STORYBOOK_PUBLIC;
		else process.env.STORYBOOK_PUBLIC = previous;
	}
});
