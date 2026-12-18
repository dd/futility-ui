import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { getStorySortParameter, readCsf } from 'storybook/internal/csf-tools';
import loadMdx from '@storybook/addon-docs/mdx-loader';

// Nested Vue fences use Storybook's HTML grammar alongside standard code fences.
test('Storybook MDX highlights Vue fences as HTML', async () => {
	const { default: config } = await import('./main.js');
	const docs = config.addons.find(addon => addon.name === '@storybook/addon-docs');
	const source = '> ```vue\n> <template><FButton /></template>\n> ```\n\n```css\nbutton { color: red; }\n```';
	const compiled = await new Promise((resolve, reject) => loadMdx.call({
		async: () => (error, result) => error ? reject(error) : resolve(result),
		getOptions: () => docs.options.mdxPluginOptions,
		resourcePath: 'example.mdx',
	}, source));
	assert.match(compiled, /className: "language-html"/);
	assert.match(compiled, /<template><FButton \/><\/template>/);
	assert.match(compiled, /className: "language-css"/);
});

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

// Storybook indexes the display name from CSF before running the appearance factory.
test('scheme stories keep their IDs and expose the Light/Dark name in the index', async () => {
	const cases = [
		['../src/FBooleanFlag/FBooleanFlag.stories.js', 'Data/FBooleanFlag', 'fbooleanflag--scheme'],
		['../src/forms/select/FSelect/FSelect.stories.js', 'Forms/Select/FSelect', 'forms-select-fselect--scheme'],
		['../src/table/Table.stories.js', 'Data/Tables & Pagination/Table', 'data-table--scheme'],
		['../src/FPaginationNumbered/FPaginationNumbered.stories.js', 'Data/Tables & Pagination/FPaginationNumbered', 'layout-navigation-fpaginationnumbered--scheme'],
		['../src/FPaginationMore/FPaginationMore.stories.js', 'Data/Tables & Pagination/FPaginationMore', 'layout-navigation-fpaginationmore--scheme'],
		['../src/FPaginationMoreContainer/FPaginationMoreContainer.stories.js', 'Data/Tables & Pagination/FPaginationMoreContainer', 'layout-navigation-fpaginationmorecontainer--scheme'],
	];
	for (const [path, title, id] of cases) {
		const source = await readCsf(fileURLToPath(new URL(path, import.meta.url)), { makeTitle: title => title });
		const scheme = source.parse().indexInputs.find(story => story.exportName === 'Scheme');
		assert.equal(scheme?.name, 'Scheme (Light/Dark)');
		assert.equal(scheme?.title, title);
		assert.equal(scheme?.__id, id);
	}
});

// Category order is shared by docs and stories, with component parts kept together.
test('sorts sidebar categories and component pages', async () => {
	const preview = await readFile(new URL('./preview.jsx', import.meta.url), 'utf8');
	const compare = getStorySortParameter(preview);
	const titles = [
		'Getting Started/Introduction',
		'Getting Started/Usage',
		'Getting Started/Contributing',
		'Foundations/Typography',
		'Basics/FButton',
		'Layout & Navigation/FHeader',
		'Layout & Navigation/FHeader/FHeaderNav',
		'Layout & Navigation/FHeader/Mobile menu',
		'Layout & Navigation/FTabs/FTabsContainer',
		'Layout & Navigation/FTabs/FTab',
		'Overlays/FModal',
		'Overlays/FModal/Layouts/FMLayoutDefault',
		'Data/Tables & Pagination/Table',
		'Data/Tables & Pagination/FPaginationRow',
		'Data/Tables & Pagination/FPaginationNumbered',
		'Data/Tables & Pagination/FPaginationPrevNext',
		'Data/Tables & Pagination/FPaginationMore',
		'Data/Tables & Pagination/FPaginationMoreContainer',
		'Data/FMpTree',
		'Forms/FInput',
		'Forms/Select/FSelect',
		'Forms/Tag Widgets/FChip',
		'Forms/Tag Widgets/FTagInput',
		'Forms/Tag Widgets/FTagInput/Chip',
		'Forms/Tag Widgets/FTagPanel',
		'Forms/Tag Widgets/FTagPanel/Chip',
		'Forms/Tag Widgets/FTagFilter',
		'Forms/Form Composition/FControlLabel',
		'Forms/Form Composition/FFormRow',
		'Forms/Form Composition/FGenericForm',
		'Forms/Form Composition/FGenericForm/Widgets/Built-in/FNumberRangeWidget',
		'Forms/Form Composition/FGenericForm/Widgets/Built-in/FDateRangeWidget',
		'Forms/Form Composition/FGenericForm/Widgets/Built-in/FTagInputWidget',
		'Forms/Form Composition/FGenericForm/Widgets/Built-in/FTagPanelWidget',
		'Forms/Form Composition/FGenericForm/Widgets/Built-in/FTagFilterWidget',
		'Internal/Select kit/Overview',
	];
	const entries = titles.slice().reverse().map(title => ({ title, type: 'docs' }));
	assert.deepEqual(entries.sort(compare).map(entry => entry.title), titles);
});

// Keep the usual examples in declaration order and group the appearance stories at the end.
test('Storybook sorts the standard appearance stories last within each component', async () => {
	const preview = await readFile(new URL('./preview.jsx', import.meta.url), 'utf8');
	const compare = getStorySortParameter(preview);
	const title = 'Forms/Select/FSelect';
	const names = ['Default', 'Scheme (Light/Dark)', 'Sizes', 'States', 'Grouped', 'Docs', 'Placeholder'];
	const entries = names.map(name => ({ name, title, type: name === 'Docs' ? 'docs' : 'story' }));
	assert.deepEqual(entries.sort(compare).map(entry => entry.name), [
		'Docs', 'Default', 'Grouped', 'Placeholder', 'States', 'Sizes', 'Scheme (Light/Dark)',
	]);
	assert.ok(compare({ title }, { title: 'Forms/Select/FMultiSelect' }) < 0);
});

// Components only need to provide the appearance examples relevant to them.
test('Storybook sorts appearance stories when a component has no Sizes story', async () => {
	const preview = await readFile(new URL('./preview.jsx', import.meta.url), 'utf8');
	const compare = getStorySortParameter(preview);
	const names = ['Scheme (Light/Dark)', 'Default', 'States'];
	const entries = names.map(name => ({ name, title: 'Forms/FSwitch', type: 'story' }));
	assert.deepEqual(entries.sort(compare).map(entry => entry.name), ['Default', 'States', 'Scheme (Light/Dark)']);
});
