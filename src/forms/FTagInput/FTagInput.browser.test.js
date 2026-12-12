import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBrowserFixture } from '../../../scripts/browserFixture.js';

const fixture = createBrowserFixture('/src/forms/FTagInput/FTagInput.browser.fixture.js', 'mountTags');

// An empty tag input displays a placeholder only when the caller supplies one.
test('tag input displays only an explicit placeholder', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags());
	const input = page.getByRole('combobox', { name: 'Tags' });
	assert.equal(await input.getAttribute('placeholder'), null);

	await page.evaluate(() => window.mountTags({ placeholder: 'Add topics' }));
	assert.equal(await input.getAttribute('placeholder'), 'Add topics');
});


// Free text and a clipboard batch add tags atomically and report duplicate candidates.
test('tag input adds free text and deduplicates a pasted batch', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags());
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.fill('  vue  ');
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['vue']);

	await input.evaluate(element => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', 'css, js, css');
		element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));
	});
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['vue', 'css', 'js']);
	assert.equal(await page.evaluate(() => window.getTagUpdates()), 2);
	assert.deepEqual(await page.evaluate(() => window.getInvalidTags()), [{ text: 'css', reason: 'duplicate' }]);
	const alert = page.getByRole('alert').getByText('This tag is already selected.');
	await alert.waitFor();
	assert.equal(await input.getAttribute('aria-invalid'), 'true');
	assert.equal(await input.getAttribute('aria-describedby'), await alert.getAttribute('id'));
});


// A clipboard batch can mix commas and line endings without leaking carriage returns into tag values.
test('tag input pastes mixed comma and newline delimiters in one update', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({ normalizeText: text => text }));
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.evaluate(element => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', 'vue\r\ncss,js\n\nsvelte\rreact,css');
		element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));
	});

	assert.deepEqual(await page.evaluate(() => window.getValue()), ['vue', 'css', 'js', 'svelte', 'react']);
	assert.equal(await page.evaluate(() => window.getTagUpdates()), 1);
	assert.deepEqual(await page.evaluate(() => window.getInvalidTags()), [{ text: 'css', reason: 'duplicate' }]);
});


// Each clipboard fragment passes through the caller's normalizer once, including blanks.
test('tag input normalizes each pasted fragment once', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		window.normalizedFragments = [];
		return window.mountTags({ normalizeText: text => {
			if (text) window.normalizedFragments.push(text);
			return text.trim();
		} });
	});
	await page.getByRole('combobox').evaluate(element => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', ' Cicada , ,Firefly');
		element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));
	});
	assert.deepEqual(await page.evaluate(() => window.normalizedFragments), [' Cicada ', ' ', 'Firefly']);
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['Cicada', 'Firefly']);
});


// Exact suggestions ignore case by default and share the tag limit with newly created tags.
test('tag input stores suggestion IDs and enforces the limit', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		max: 1,
		requestHandler: query => ({
			options: 'Berlin'.toLowerCase().includes(query.toLowerCase()) ? [{ value: 0, label: 'Berlin' }] : [],
			hasNext: false,
		}),
	}));
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.fill('berlin');
	await page.getByRole('option', { name: 'Berlin', exact: true }).waitFor();
	assert.equal(await page.getByRole('option', { name: /Create/ }).count(), 0);
	await input.press('Enter');
	await page.getByRole('button', { name: 'Remove Berlin' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), [0]);

	await input.fill('Lisbon');
	await page.getByRole('option', { name: 'Create "Lisbon"', exact: true }).waitFor();
	await input.press('ArrowDown');
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), [0]);
	assert.deepEqual(await page.evaluate(() => window.getInvalidTags()), [{ text: 'Lisbon', reason: 'max' }]);
});


// Case-sensitive matching can distinguish a new tag from an existing label that differs only by case.
test('tag input can require matching letter case', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		caseSensitive: true,
		requestHandler: () => ({ options: [{ value: 1, label: 'Ladybug' }], hasNext: false }),
	}));
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.fill('ladybug');
	await page.getByRole('option', { name: 'Create "ladybug"', exact: true }).waitFor();
	await page.getByRole('option', { name: 'Ladybug', exact: true }).waitFor();
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['ladybug']);

	await input.fill('Ladybug');
	await page.getByRole('option', { name: 'Ladybug', exact: true }).waitFor();
	assert.equal(await page.getByRole('option', { name: /Create/ }).count(), 0);
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['ladybug', 1]);
});


// The hint follows the keyboard action as focus moves between creation and an existing option.
test('tag input shows the Enter hint only when the key creates a tag', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		requestHandler: () => ({ options: [{ value: 1, label: 'Research' }], hasNext: false }),
	}));
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.fill('Res');
	const create = page.getByRole('option', { name: 'Create "Res"', exact: true });
	const hint = create.locator('kbd');
	await hint.waitFor();
	assert.equal(await hint.textContent(), 'Enter');

	await input.press('ArrowDown');
	assert.equal(await hint.isVisible(), true);
	await input.press('ArrowDown');
	assert.equal(await hint.count(), 0);
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), [1]);

	await input.fill('Notes');
	await page.getByRole('option', { name: 'Create "Notes"', exact: true }).locator('kbd').waitFor();
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), [1, 'Notes']);
});


// Tab skips both chip buttons and reaches the input and the clear-all button.
test('tag input skips chip removal buttons in Tab order', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({ modelValue: ['A', 'Topics'], clearLabel: 'Clear topics' }));
	const input = page.getByRole('combobox', { name: 'Tags' });
	const clear = page.getByRole('button', { name: 'Clear topics' });

	await page.keyboard.press('Tab');
	assert.equal(await input.evaluate(element => element === document.activeElement), true);
	await page.keyboard.press('Tab');
	assert.equal(await clear.evaluate(element => element === document.activeElement), true);
});


// Keyboard removal and native form reset keep the selection and serialized form values in sync.
test('tag input removes a chip with the keyboard and resets the form', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({ modelValue: ['vue', 'css'], required: true }));
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.press('Backspace');
	assert.match(await page.getByRole('status').textContent(), /css/);
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['vue', 'css']);
	await input.press('ArrowLeft');
	assert.match(await page.getByRole('status').textContent(), /vue/);
	await input.press('ArrowRight');
	assert.match(await page.getByRole('status').textContent(), /css/);
	await input.press('Backspace');
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('tags')), ['vue']);
	await page.getByRole('button', { name: 'Remove vue' }).click();
	assert.equal(await page.locator('select').evaluate(element => element.checkValidity()), false);

	await page.getByRole('button', { name: 'Reset tags' }).click();
	await page.waitForFunction(() => window.getValue().length === 2);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('tags')), ['vue', 'css']);
});


// Custom object tags retain their labels and serialize the value in the form.
test('tag input creates object values and uses custom equality', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		createValue: text => ({ key: text.toLowerCase() }),
		createOption: (_value, text) => ({ label: text.toUpperCase() }),
		isValueEqual: (a, b) => a.key === b.key,
	}));
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.fill('Vue');
	await input.press(',');
	await page.getByRole('button', { name: 'Remove VUE' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), [{ key: 'vue' }]);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('tags')), ['{"key":"vue"}']);

	await input.fill('vue');
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getInvalidTags()), [{ text: 'vue', reason: 'duplicate' }]);
});


// Tags in read-only fields are submitted and disabled fields are excluded.
test('tag input applies read-only and disabled states to form values', async t => {
	const page = await fixture(t);
	for (const state of ['readonly', 'disabled']) {
		await page.evaluate(state => window.mountTags({ modelValue: ['vue'], [state]: true }), state);
		assert.equal(await page.getByRole('button', { name: 'Remove vue' }).count(), 0);
		const submitted = await page.evaluate(() => new FormData(document.querySelector('form')).getAll('tags'));
		assert.deepEqual(submitted, state === 'readonly' ? ['vue'] : []);
	}
});


// Clearing the field resets the entered query and all submitted tags in one update.
test('tag input clears all chips and restores focus to the input', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({ modelValue: ['vue', 'css'], clearLabel: 'Clear topics' }));
	const input = page.getByRole('combobox', { name: 'Tags' });
	const clear = page.getByRole('button', { name: 'Clear topics' });
	await input.fill('unfinished');
	await clear.press('Enter');

	assert.equal(await input.inputValue(), '');
	assert.equal(await input.evaluate(element => document.activeElement === element), true);
	assert.deepEqual(await page.evaluate(() => window.getValue()), []);
	assert.equal(await page.evaluate(() => window.getTagUpdates()), 1);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('tags')), []);
	assert.equal(await clear.isDisabled(), true);
});


// Clicking the field padding focuses the input and opens the available options.
test('tag input focuses and opens from the field padding', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		modelValue: ['cicada'],
		requestHandler: () => ({ options: [{ value: 'firefly', label: 'Firefly' }], hasNext: false }),
	}));
	const control = page.locator('.fui-tag-input-control');
	const input = page.getByRole('combobox', { name: 'Tags' });
	await control.click({ position: { x: 20, y: 5 } });
	assert.equal(await input.evaluate(element => element === document.activeElement), true);
	await page.getByRole('option', { name: 'Firefly' }).waitFor();
});


// Wrapping chips keeps the same space between them and the top and bottom of the field.
test('tag input keeps its vertical spacing when chips wrap', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		modelValue: ['Cicada', 'Firefly', 'Ladybug', 'Beetle'],
		clearable: false,
	}));
	const control = page.locator('.fui-tag-input-control');
	const measure = width => control.evaluate((element, width) => {
		element.style.width = width;
		const field = element.getBoundingClientRect();
		const content = element.querySelector('.fui-tag-input-content').getBoundingClientRect();
		return {
			height: field.height,
			top: content.top - field.top,
			bottom: field.bottom - content.bottom,
			left: content.left - field.left,
			right: field.right - content.right,
		};
	}, width);
	const single = await measure('500px');
	const wrapped = await measure('180px');
	assert.ok(wrapped.height > single.height);
	// The default size m has 9px padding and a 1px border on each side.
	assert.equal(single.top, 10);
	assert.equal(single.bottom, 10);
	assert.equal(single.left, 10);
	assert.equal(single.right, 10);
	assert.equal(wrapped.top, single.top);
	assert.equal(wrapped.bottom, single.bottom);
	assert.equal(wrapped.left, single.left);
	assert.equal(wrapped.right, single.right);
});


// A long chip label truncates inside a narrow field and keeps its full accessible name.
test('tag input truncates long chip labels on one line', async t => {
	const page = await fixture(t);
	const labelText = 'A very long name for an insect';
	await page.evaluate(label => window.mountTags({
		modelValue: [label],
		style: { width: '120px' },
	}), labelText);

	const label = page.locator('.fui-tag-input-chip-label');
	const layout = await label.evaluate(element => {
		const style = getComputedStyle(element);
		return {
			isTruncated: element.scrollWidth > element.clientWidth,
			textOverflow: style.textOverflow,
			singleLine: element.offsetHeight === Number.parseFloat(style.lineHeight),
		};
	});
	assert.deepEqual(layout, { isTruncated: true, textOverflow: 'ellipsis', singleLine: true });
	await page.getByRole('button', { name: 'Remove ' + labelText }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), []);
});


// Option color overrides the default surface color for individual chips.
test('tag input uses surface by default and allows gray chips', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		modelValue: ['cicada', 'firefly'],
		requestCurrentHandler: () => [
			{ value: 'cicada', label: 'Cicada' },
			{ value: 'firefly', label: 'Firefly', color: 'gray' },
		],
	}));
	const chips = page.locator('.fui-tag-input-chip');
	await chips.filter({ hasText: 'Firefly' }).waitFor();
	assert.deepEqual(await chips.evaluateAll(elements => elements.map(chip => chip.dataset.color)), ['surface', 'gray']);
});


// A resolved option can supply a decorative avatar without changing its accessible name.
test('tag input uses avatars from resolved options', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		modelValue: [1],
		requestCurrentHandler: () => [{
			value: 1,
			label: 'Roberta',
			avatar: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
		}],
	}));
	await page.getByRole('button', { name: 'Remove Roberta' }).waitFor();
	assert.equal(await page.locator('.fui-tag-input-chip-avatar').getAttribute('alt'), '');
});


// An icon-only chip keeps an accessible removal action and updates the selection.
test('tag input removes an icon-only chip with the keyboard', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		modelValue: ['reference', 'design'],
		requestCurrentHandler: () => [
			{ value: 'reference', label: 'Reference', icon: 'bookmark_outline', iconOnly: true, color: 'purple' },
			{ value: 'design', label: 'Design', iconOnly: true },
		],
	}));
	const chip = page.getByRole('button', { name: 'Remove Reference' });
	await chip.waitFor();
	assert.equal(await chip.getAttribute('data-color'), 'purple');
	assert.equal(await chip.locator('.fui-icon-bookmark_outline').count(), 1);
	assert.equal(await chip.locator('.fui-tag-input-chip-label').textContent(), 'Reference');
	assert.equal(await page.locator('.fui-tag-input-chip:not(.is-icon-only)').getByText('Design').count(), 1);

	await chip.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['design']);
	const input = page.getByRole('combobox', { name: 'Tags' });
	assert.ok(await input.evaluate(element => element === document.activeElement));
});


// A single visible character renders as a round chip that can be removed with the keyboard.
test('tag input uses a round chip for one visible character', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({ modelValue: ['e\u0301', 'Long tag'] }));
	const chip = page.getByRole('button', { name: 'Remove e\u0301' });
	assert.ok((await chip.getAttribute('class')).split(' ').includes('is-round'));
	assert.equal(await chip.textContent(), 'e\u0301');
	assert.equal(await page.locator('.fui-tag-input-chip.is-round').count(), 1);

	await chip.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['Long tag']);
	assert.equal(await page.getByRole('combobox', { name: 'Tags' }).evaluate(el => el === document.activeElement), true);
});


// Option metadata can override the field-wide shape, and large fields use the large chip size.
test('tag input lets an option override the chip shape', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		modelValue: ['default', 'compact', 'pill'],
		size: 'xl',
		chipShape: 'pill',
		requestCurrentHandler: () => [
			{ value: 'default', label: '1', shape: 'default' },
			{ value: 'compact', label: 'Compact tag', shape: 'compact' },
			{ value: 'pill', label: 'Pill tag' },
		],
	}));
	await page.getByRole('button', { name: 'Remove Pill tag' }).waitFor();
	assert.deepEqual(await page.locator('.fui-tag-input-chip-size-l').allTextContents(), ['1', 'Compact tag', 'Pill tag']);
	assert.deepEqual(await page.locator('.fui-tag-input-chip.is-compact').allTextContents(), ['Compact tag']);
	assert.deepEqual(await page.locator('.fui-tag-input-chip.is-pill').allTextContents(), ['Pill tag']);
	assert.equal(await page.locator('.fui-tag-input-chip.is-round').count(), 0);
});

// A custom icon slot can supply the entire visible content of an icon-only chip.
test('tag input renders an icon-only chip from the slot', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		modelValue: ['reference'],
		requestCurrentHandler: () => [{ value: 'reference', label: 'Reference', iconOnly: true }],
	}, { 'chip-icon': () => '★' }));
	const chip = page.locator('button.is-icon-only');
	await chip.waitFor();
	assert.equal(await chip.getAttribute('aria-label'), 'Remove Reference');
	assert.ok((await chip.textContent()).includes('★'));
});


// Reordering the bound array while a chip is active must not delete its new neighbor.
test('tag input resets chip navigation after an in-place reorder', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({ modelValue: ['A', 'B'] }));
	const input = page.getByRole('combobox', { name: 'Tags' });
	await input.press('Backspace');
	await page.evaluate(() => window.getValue().reverse());
	await input.press('Delete');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['B', 'A']);
});


// A creation handler commits its returned ID and displays its label after it resolves.
test('tag input adds an option returned by an asynchronous creation handler', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		window.creationCalls = [];
		return window.mountTags({
			createTagHandler: text => new Promise(resolve => {
				window.creationCalls.push(text);
				window.finishCreation = resolve;
			}),
		});
	});
	const input = page.getByRole('combobox');
	await input.fill('  Blue Morpho  ');
	await input.press('Enter');
	assert.equal(await input.getAttribute('aria-busy'), 'true');
	await input.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.creationCalls), ['Blue Morpho']);
	assert.deepEqual(await page.evaluate(() => window.getValue()), []);
	await page.evaluate(() => window.finishCreation({ value: 42, label: 'Morpho butterfly' }));
	await page.getByRole('button', { name: 'Remove Morpho butterfly' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), [42]);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('tags')), ['42']);
});


// Cancelling leaves the query editable, while a rejected handler reports a creation error.
test('tag input keeps the query when a creation form is cancelled or fails', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		window.failCreation = false;
		return window.mountTags({
			createTagHandler: async () => {
				if (window.failCreation) throw new Error('Could not save');
				return null;
			},
		});
	});
	const input = page.getByRole('combobox');
	await input.fill('Cicada');
	await page.getByRole('option', { name: 'Create "Cicada"' }).click();
	assert.equal(await input.inputValue(), 'Cicada');
	assert.deepEqual(await page.evaluate(() => window.getInvalidTags()), []);
	await page.evaluate(() => { window.failCreation = true; });
	await input.press('Enter');
	await page.getByRole('alert').getByText('Could not create the tag.').waitFor();
	assert.equal(await input.inputValue(), 'Cicada');
	assert.deepEqual(await page.evaluate(() => window.getValue()), []);
	assert.deepEqual(await page.evaluate(() => window.getInvalidTags()), [{ text: 'Cicada', reason: 'create' }]);
});


// Form reset aborts a pending creation and discards a late result.
test('tag input ignores a creation result after form reset', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountTags({
		createTagHandler: (text, { signal }) => new Promise(resolve => {
			window.creationSignal = signal;
			window.finishCreation = () => resolve({ value: 42, label: text });
		}),
	}));
	const input = page.getByRole('combobox');
	await input.fill('Cicada');
	await input.press('Enter');
	await page.getByRole('button', { name: 'Reset tags' }).click();
	await page.waitForFunction(() => window.creationSignal.aborted);
	await page.evaluate(async () => {
		window.finishCreation();
		await new Promise(resolve => requestAnimationFrame(resolve));
	});
	assert.deepEqual(await page.evaluate(() => window.getValue()), []);
	assert.equal(await input.inputValue(), '');
});


// Pasted tags invoke the creation handler in order and respect the available slots.
test('tag input resolves pasted tags in order without exceeding the limit', async t => {
	const page = await fixture(t);
	await page.evaluate(() => {
		window.creationCalls = [];
		return window.mountTags({
			max: 2,
			createTagHandler: async text => {
				window.creationCalls.push(text);
				return { value: window.creationCalls.length };
			},
		});
	});
	await page.getByRole('combobox').evaluate(element => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', 'Cicada, Firefly, Ladybug');
		element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData }));
	});
	await page.getByRole('button', { name: 'Remove Firefly' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.creationCalls), ['Cicada', 'Firefly']);
	assert.deepEqual(await page.evaluate(() => window.getValue()), [1, 2]);
	assert.equal(await page.evaluate(() => window.getTagUpdates()), 1);
	assert.deepEqual(await page.evaluate(() => window.getInvalidTags()), [{ text: 'Ladybug', reason: 'max' }]);
});
