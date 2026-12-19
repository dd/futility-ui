import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBrowserFixture } from '../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/entries/entries.browser.fixture.js', 'entryFixture', {
	plugins: [{ name: 'test-version', config: () => ({ define: { __VERSION__: '"test"' } }) }],
});

const components = [
	'FBooleanFlag', 'FButton', 'FButtonText', 'FCheckbox', 'FControlLabel', 'FCopyButton',
	'FDataToolbar', 'FDropdown', 'FFileSelect', 'FFileSelectArea', 'FFormRow', 'FGenericForm', 'FHeader',
	'FHeaderBurger', 'FHeaderNav', 'FIcon', 'FInput', 'FInputAutocomplete', 'FLoader',
	'FMultiSelect', 'FMultiSelectCombo', 'FNumberPicker', 'FPaginationMore',
	'FPaginationMoreContainer', 'FPaginationNumbered', 'FPaginationPrevNext', 'FPaginationRow',
	'FRadioButton', 'FSelect', 'FSelectCombo', 'FStack', 'FSwitch', 'FTab',
	'FTagFilter', 'FTagInput', 'FTagPanel', 'FTabsContainer', 'FTextarea', 'FTooltip',
].sort();

// The root entry provides core components; the plugin registers components from all standard groups.
test('the root entry and global plugin expose their intended components', async t => {
	const page = await fixture(t);
	const result = await page.evaluate(() => window.entryFixture());
	const grouped = [...components, 'usePaginationQuery', 'useTranslatedNavigation', 'vTooltip'].sort();
	assert.deepEqual(result.groupNames, grouped);
	assert.deepEqual(result.rootNames, ['FBooleanFlag', 'FButton', 'FButtonText', 'FCopyButton', 'FIcon', 'FLoader', 'FStack', 'version'].sort());
	assert.deepEqual(result.registeredNames, components);
	assert.equal(result.sameComponents, true);
	assert.equal(result.tooltip, true);
});

// The optional modal group and generic form helpers are accessible through their own entries.
test('optional feature entries provide their components and helpers', async t => {
	const page = await fixture(t);
	const result = await page.evaluate(() => window.entryFixture());
	assert.deepEqual(result.modalNames, ['FModal', 'FMLayoutDefault', 'FMLayoutDialog', 'FMLayoutForm', 'useFModal', 'useFModalDialog'].sort());
	assert.deepEqual(result.genericNames, ['DEFAULT_WIDGETS', 'FGenericForm', 'INPUT_WIDGET_TYPES', 'LAYOUT_CHOICES', 'SIZE_CHOICES', 'WIDGET_EMITS', 'WIDGET_PROPS', 'getDataForQuery', 'getDiff', 'getFormDefaults', 'useWidget', 'useWidgetField'].sort());
	assert.deepEqual(result.genericDefaults, { name: '' });
});
