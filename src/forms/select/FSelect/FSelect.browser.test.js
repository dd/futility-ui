import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';

// Run with Node's test runner and Google Chrome installed. No external services.
let server;
let browser;
let origin;
before(async () => {
	server = await createServer({
		configFile: false,
		logLevel: 'error',
		resolve: { extensions: [ '.js', '.vue', '.json' ], alias: { '@': fileURLToPath(new URL('../../../', import.meta.url)) } },
		plugins: [ vue(), {
			name: 'select-test-fixture',
			resolveId: (id) => {
				if (id === './__spritemap') return '\0select-test-sprite';
				if (id === '/select-test.js') return '\0select-test';
			},
			load: (id) => id === '\0select-test-sprite' ? 'export default "";' : id === '\0select-test' ? `
				import { createApp, h, ref, nextTick } from 'vue';
				import { createVfm } from 'vue-final-modal';
				import 'vue-final-modal/style.css';
				import FModal from '/src/FModal/index.vue';
				import FSelect from '/src/forms/select/FSelect/index.vue';
				import FGenericForm from '/src/forms/FGenericForm/index.vue';
				import { DEFAULT_WIDGETS } from '/src/forms/FGenericForm/constants.js';
				import { getFormDefaults } from '/src/forms/FGenericForm/utils.js';
				import FSelectCombo from '/src/forms/select/FSelectCombo/index.vue';
				import FMultiSelectCombo from '/src/forms/select/FMultiSelectCombo/index.vue';
				import FInputAutocomplete from '/src/forms/FInputAutocomplete/index.vue';
				import FTagInput from '/src/forms/FTagInput/index.vue';
				import { createLocalHandlers } from '/src/forms/select/requestHandlers/index.js';
				import FMultiSelect from '/src/forms/select/FMultiSelect/index.vue';
				import FSelectDropdown from '/src/select-kit/FSelectDropdown.vue';
				import { useListboxNavigation } from '/src/select-kit/useListboxNavigation.js';
				import '/src/forms/select/FSelect/style.tailwind.css';
				import '/src/forms/FTagInput/style.tailwind.css';
				import '/src/forms/select/FMultiSelect/style.tailwind.css';
				let app;
				window.mountGenericForm = async (meta) => {
					app?.unmount();
					const formData = ref(getFormDefaults(meta, DEFAULT_WIDGETS));
					window.getValue = () => formData.value;
					app = createApp({
						render: () => h('form', [
							h(FGenericForm, {
								meta,
								modelValue: formData.value,
								'onUpdate:modelValue': next => { formData.value = next; },
							}),
						]),
					});
					app.mount('#app');
					await nextTick();
				};
				window.mountSelectWidget = (required, emptyOptionValue) => window.mountGenericForm([{
					type: 'select',
					label: 'Plan',
					choices: [{ value: 'pro', label: 'Pro' }],
					emptyOptionLabel: 'Choose a plan',
					emptyOptionValue,
					fields: [{ fieldName: 'choice', required }],
				}]);
				window.mountSearchWidget = (type, initialValue) => {
					const options = [{ value: 0, label: 'Berlin' }, { value: 1, label: 'Lisbon' }];
					const handlers = createLocalHandlers({ options, multiple: type === 'multiselect_combo' });
					window.getChosenOption = () => null;
					return window.mountGenericForm([{
						type,
						label: 'City',
						...handlers,
						optionLabel: ({ option }) => h('span', option.label + ' city'),
						fields: [{
							fieldName: 'city',
							default: initialValue,
							attrs: {
								'data-widget': type,
								'onUpdate:option': option => { window.getChosenOption = () => option; },
							},
						}],
					}]);
				};
				window.mountDropdown = async () => {
					app?.unmount();
					app = createApp({
						setup() {
							const options = [
								{ value: 'b', label: 'Beta', locked: true },
								{ value: 'a', label: 'Alpha' },
							];
							const isOptionDisabled = option => Boolean(option.locked);
							const { highlightedIndex, handleKeydown } = useListboxNavigation(options, { isOptionDisabled });
							const selected = ref(null);
							const select = (option) => { selected.value = option.value; };
							window.getValue = () => selected.value;
							return () => h(FSelectDropdown, {
								open: true,
								optionList: [{ label: 'Departments', options: [options[0]] }, options[1]],
								isOptionDisabled,
								highlightedIndex: highlightedIndex.value,
								onSelect: select,
								onKeydown: event => handleKeydown(event, { onSelect: select }),
							}, { trigger: () => h('button', { type: 'button' }, 'Departments') });
						},
					});
					app.mount('#app');
					await nextTick();
				};
				window.mountTags = async (props = {}, slots = {}) => {
					app?.unmount();
					const tags = ref(props.modelValue ?? []);
					let updateCount = 0;
					const invalid = [];
					window.getValue = () => tags.value;
					window.getTagUpdates = () => updateCount;
					window.getInvalidTags = () => invalid;
					app = createApp({
						render: () => h('form', { onSubmit: event => event.preventDefault() }, [
							h('label', { for: 'tags' }, 'Tags'),
							h(FTagInput, {
								id: 'tags',
								name: 'tags',
								...props,
								modelValue: tags.value,
								'onUpdate:modelValue': next => { tags.value = next; updateCount++; },
								onInvalid: detail => { invalid.push(detail); },
							}, slots),
							h('button', { type: 'reset' }, 'Reset tags'),
						]),
					});
					app.mount('#app');
					await nextTick();
				};
				window.mountSelect = async (props = {}, modal = false, multiple = false) => {
					app?.unmount();
					const multiCombo = multiple === 'multi-combo';
					const autocomplete = multiple === 'input_autocomplete';
					const value = ref(props.modelValue ?? (multiple === true || multiCombo ? [] : autocomplete ? '' : null));
					const { localOptions, ...widgetProps } = props;
					const config = ref(widgetProps);
					const sourceProps = multiple === 'combo' || multiCombo || autocomplete
						? (localOptions ? createLocalHandlers({ options: localOptions, multiple: multiCombo }) : { requestHandler: () => ({ options: [], hasNext: false }) })
						: { optionList: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }] };
					const widget = ref();
					let submitCount = 0;
					let selectedSuggestion;
					window.setProps = async (patch) => { Object.assign(config.value, patch); await nextTick(); };
					window.setOptionDisabled = async (index, disabled) => {
						config.value.optionList[index].disabled = disabled;
						await nextTick();
					};
					window.setValue = async (next) => { value.value = next; await nextTick(); };
					window.getValue = () => value.value;
					window.getSelectedSuggestion = () => selectedSuggestion;
					window.getSubmitCount = () => submitCount;
					window.focusSelect = () => widget.value.focus();
					const modalOpen = ref(true);
					window.isModalOpen = () => modalOpen.value;
					const renderControl = ref(!modal);
					const onSubmit = (event) => {
						event.preventDefault();
						submitCount += 1;
					};
					const Component = autocomplete ? FInputAutocomplete : multiCombo ? FMultiSelectCombo : multiple === 'combo' ? FSelectCombo : multiple ? FMultiSelect : FSelect;
					const renderForm = () => h('form', { id: 'test-form', onSubmit }, [
						renderControl.value && h(Component, {
							...sourceProps,
							name: 'choice', ...(!autocomplete && { nativeOnMobile: false }), ...config.value, ref: widget,
							...(autocomplete && { onSelect: option => { selectedSuggestion = option; } }),
							modelValue: value.value, 'onUpdate:modelValue': next => value.value = next }),
						h('button', { type: 'submit' }, 'Submit'),
						h('button', { type: 'reset' }, 'Reset'),
					]);
					app = createApp({ render: () => modal
						? h(FModal, {
							modelValue: modalOpen.value,
							'onUpdate:modelValue': value => modalOpen.value = value,
							onOpened: () => { renderControl.value = true; },
						}, { default: renderForm })
						: renderForm()
					});
					app.use(createVfm());
					app.mount('#app');
					await nextTick();
				};
			` : undefined,
			configureServer(server) {
				server.middlewares.use((req, res, next) => {
					if (req.url !== '/') return next();
					res.setHeader('Content-Type', 'text/html');
					res.end('<div id="app"></div><script type="module" src="/select-test.js"></script>');
				});
			},
		} ],
		server: { host: '127.0.0.1', port: 0 },
	});
	await server.listen();
	origin = server.resolvedUrls.local[0];
	browser = await chromium.launch({ channel: 'chrome', headless: true });
});
after(async () => {
	await browser?.close();
	await server?.close();
});

async function fixture(t, props = {}, touch = false, modal = false, multiple = false) {
	const context = await browser.newContext({ hasTouch: touch, isMobile: touch });
	t.after(() => context.close());
	const page = await context.newPage();
	await page.goto(origin);
	await page.waitForFunction(() => window.mountSelect, null, { timeout: 5000 });
	await page.evaluate(({ props, modal, multiple }) => window.mountSelect(props, modal, multiple), { props, modal, multiple });
	return page;
}

// The built-in select widget preserves a legacy empty option and its model value.
test('generic form select supports an explicit empty option', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSelectWidget(false, 'none'));
	const trigger = page.getByRole('button', { name: 'Plan' });
	assert.match(await trigger.textContent(), /Choose a plan/);

	await trigger.click();
	await page.getByRole('option', { name: 'Pro', exact: true }).click();
	assert.equal(await page.evaluate(() => window.getValue().choice), 'pro');

	await trigger.click();
	await page.getByRole('option', { name: 'Choose a plan', exact: true }).click();
	assert.equal(await page.evaluate(() => window.getValue().choice), 'none');
});


// A required field with the legacy null placeholder must require a real choice.
test('generic form select keeps its required placeholder invalid', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSelectWidget(true, null));
	const trigger = page.getByLabel('Plan');
	await trigger.waitFor();
	assert.equal(await page.locator('select').evaluate(select => select.checkValidity()), false);
	await trigger.click();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Pro']);
	await page.getByRole('option', { name: 'Pro', exact: true }).click();
	assert.equal(await page.locator('select').evaluate(select => select.checkValidity()), true);
});


// Empty required fields block submission and direct focus to the visible trigger.
test('required validates the custom control and selection clears the error', async (t) => {
	const page = await fixture(t, { required: true });
	assert.equal(await page.locator('select').evaluate(el => el.checkValidity()), false);
	await page.getByText('Submit', { exact: true }).click();
	await page.waitForFunction(() => document.activeElement?.classList.contains('fui-select-custom-trigger'));
	assert.ok(await page.getByRole('alert').textContent());
	await page.locator('.fui-select-custom-trigger').press('ArrowDown');
	await page.getByRole('listbox').press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 'a');
	assert.equal(await page.locator('select').evaluate(el => el.checkValidity()), true);
	assert.equal(await page.getByRole('alert').count(), 0);
	assert.equal(await page.getByRole('button', { name: 'Clear selection' }).count(), 0);
});

// Form validation leaves focus on the first invalid control in either field order.
for (const selectFirst of [ true, false ]) {
	test(`submission focuses the first invalid field (selectFirst=${selectFirst})`, async (t) => {
		const page = await fixture(t, { required: true, id: 'required-select' });
		await page.locator('form').evaluate((form, selectFirst) => {
			const input = document.createElement('input');
			input.id = 'required-input';
			input.required = true;
			if (selectFirst) form.querySelector('button[type="submit"]').before(input);
			else form.prepend(input);
		}, selectFirst);

		await page.getByRole('button', { name: 'Submit' }).click();
		const expectedId = selectFirst ? 'required-select' : 'required-input';
		await page.waitForFunction(id => document.activeElement?.id === id, expectedId, { timeout: 1500 });
		await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 0)));
		assert.equal(await page.evaluate(() => document.activeElement?.id), expectedId);
		assert.equal(await page.getByRole('alert').count(), 1);
		assert.equal(await page.evaluate(() => window.getSubmitCount()), 0);
	});
}

// A disabled option keeps its current value, while the user can select an available replacement.
for (const native of [ false, true ]) {
	test(`submits the current value after its option becomes disabled (native=${native})`, async (t) => {
		const page = await fixture(t, {
			modelValue: 'a',
			optionList: [ { value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' } ],
			required: true,
			allowEmpty: true,
			nativeOnMobile: native,
		}, native);
		const select = page.locator('select');
		const submit = page.getByRole('button', { name: 'Submit' });

		await page.evaluate(() => window.setOptionDisabled(0, true));
		assert.equal(await select.evaluate(el => el.validity.valid), true);
		assert.equal(await page.evaluate(() => window.getValue()), 'a');
		assert.equal(await select.locator('option:checked').textContent(), 'Alpha');
		assert.equal(await select.locator('option:checked').evaluate(option => option.hidden), true);
		assert.deepEqual(await select.evaluate(el => new FormData(el.form).getAll('choice')), [ 'a' ]);
		await submit.click();
		assert.equal(await page.evaluate(() => window.getSubmitCount()), 1);

		await page.evaluate(() => window.setOptionDisabled(0, false));
		assert.equal(await select.locator('option:checked').getAttribute('hidden'), null);

		await page.evaluate(() => window.setOptionDisabled(0, true));
		if (native) {
			assert.equal(await select.locator('option:not([hidden])').filter({ hasText: 'Alpha' }).isDisabled(), true);
			await select.selectOption('b');
		} else {
			await page.getByRole('button', { name: 'Alpha', exact: true }).click();
			const listbox = page.getByRole('listbox');
			const current = listbox.getByRole('option', { name: 'Alpha', exact: true });
			assert.equal(await current.isDisabled(), true);
			assert.equal(await current.getAttribute('aria-selected'), 'true');
			await listbox.getByRole('option', { name: 'Beta', exact: true }).click();
		}
		assert.equal(await page.evaluate(() => window.getValue()), 'b');
		assert.deepEqual(await select.evaluate(el => new FormData(el.form).getAll('choice')), [ 'b' ]);
	});
}

// Null is a valid explicit option after the placeholder, including native mode.
for (const native of [ false, true ]) {
	test(`explicit empty option satisfies required (native=${native})`, async (t) => {
		const page = await fixture(t, { required: true, allowEmpty: true, nativeOnMobile: native }, native);
		assert.equal(await page.locator('select').evaluate(el => el.selectedIndex), 1);
		assert.equal(await page.locator('select').evaluate(el => el.selectedOptions[0].textContent), '---');
		if (!native) assert.equal(await page.locator('.fui-select-label').textContent(), '---');
		assert.equal(await page.locator('select').evaluate(el => el.checkValidity()), true);
		assert.deepEqual(await page.evaluate(() => Array.from(new FormData(document.querySelector('form')))), [ [ 'choice', '' ] ]);
		await page.evaluate(() => window.focusSelect());
		assert.equal(await page.evaluate(() => document.activeElement.tagName), native ? 'SELECT' : 'BUTTON');
	});
}

// Native placeholder styling applies only while the field has no selected value.
test('native select distinguishes the placeholder from the explicit empty option', async (t) => {
	const page = await fixture(t, { nativeOnMobile: true }, true);
	const select = page.locator('select');
	const isPlaceholder = () => select.evaluate(element => element.classList.contains('is-placeholder'));

	assert.equal(await isPlaceholder(), true);
	await select.selectOption('a');
	assert.equal(await isPlaceholder(), false);

	await page.evaluate(async () => {
		await window.setProps({ allowEmpty: true });
		await window.setValue(null);
	});
	assert.equal(await select.locator('option:checked').textContent(), '---');
	assert.equal(await isPlaceholder(), false);
});

// Removing the null option should preserve the DOM row whose option value is zero.
test('the empty option and the numeric zero option have distinct row keys', async (t) => {
	const one = { value: 1, label: 'One' };
	const zero = { value: 0, label: 'Zero' };
	const two = { value: 2, label: 'Two' };
	const page = await fixture(t, { modelValue: 1, allowEmpty: true, optionList: [ one, zero, two ] });
	await page.getByRole('button', { name: 'One', exact: true }).click();
	const list = page.getByRole('listbox');
	const zeroRow = list.getByRole('option', { name: 'Zero', exact: true });
	await zeroRow.evaluate(row => { row.dataset.original = 'zero'; });

	await page.evaluate(optionList => window.setProps({ allowEmpty: false, optionList }), [ zero, two, one ]);

	assert.equal(await zeroRow.getAttribute('data-original'), 'zero');
	assert.equal(await list.getByRole('option').count(), 3);
});

// Clearing writes the configured value; reset restores the model supplied by the form at mount.
test('clear, serialization and reset stay synchronized', async (t) => {
	const page = await fixture(t, { modelValue: 'a', emptyOptionValue: 'none' });
	await page.getByRole('button', { name: 'Clear selection' }).click();
	assert.equal(await page.evaluate(() => window.getValue()), 'none');
	assert.equal(await page.locator('.fui-select-label').textContent(), 'Select…');
	assert.deepEqual(await page.evaluate(() => Array.from(new FormData(document.querySelector('form')))), [ [ 'choice', 'none' ] ]);
	await page.getByText('Reset', { exact: true }).click();
	await page.waitForFunction(() => document.querySelector('select').value === 'a');
	assert.equal(await page.evaluate(() => window.getValue()), 'a');
	assert.equal(await page.locator('select').inputValue(), 'a');
	await page.evaluate(() => window.setProps({ disabled: true }));
	assert.deepEqual(await page.evaluate(() => Array.from(new FormData(document.querySelector('form')))), []);
});

// Object values match across fresh instances, while native changes use indices, not serialized values.
test('object equality and duplicate serialization preserve option identity', async (t) => {
	const page = await fixture(t, {
		modelValue: { id: 1 }, nativeOnMobile: true,
		optionList: [ { value: { id: 1 }, label: 'One' }, { value: { id: 2 }, label: 'Two' } ],
	}, true);
	assert.equal(await page.locator('select').evaluate(el => el.selectedIndex), 1);
	await page.evaluate(() => window.setProps({ serializeValue: () => 'same' }));
	await page.locator('select').selectOption({ index: 2 });
	assert.deepEqual(await page.evaluate(() => window.getValue()), { id: 2 });
	assert.equal(await page.locator('select').evaluate(el => el.selectedIndex), 2);
	await page.evaluate(() => window.setProps({ isValueEqual: Object.is }));
	await page.evaluate(() => window.setValue({ id: 1 }));
	const select = page.locator('select');
	assert.equal(await select.locator('option:checked').evaluate(option => option.hidden), true);
	assert.deepEqual(JSON.parse(await select.locator('option:checked').textContent()), { id: 1 });
	assert.deepEqual(await select.evaluate(el => new FormData(el.form).getAll('choice')), [ 'same' ]);
});

// External form ownership and canceled resets behave like native form controls.
test('honors form association and canceled reset', async (t) => {
	const page = await fixture(t, { modelValue: 'a', form: 'external' });
	await page.evaluate(() => {
		const form = document.createElement('form');
		form.id = 'external'; document.body.append(form);
	});
	await page.evaluate(() => window.setProps({ form: 'test-form' }));
	await page.evaluate(() => window.setProps({ form: 'external' }));
	await page.evaluate(() => window.setValue('b'));
	assert.deepEqual(await page.evaluate(() => Array.from(new FormData(document.querySelector('#external')))), [ [ 'choice', 'b' ] ]);
	await page.evaluate(() => {
		const form = document.querySelector('#external');
		form.addEventListener('reset', e => e.preventDefault(), { once: true });
		form.reset();
	});
	assert.equal(await page.evaluate(() => window.getValue()), 'b');
	await page.evaluate(() => document.querySelector('#external').reset());
	await page.waitForFunction(() => window.getValue() === 'a');
	assert.equal(await page.evaluate(() => window.getValue()), 'a');
});

// Allowed empty choices display their label after clearing in either rendering mode.
for (const native of [ false, true ]) {
	test(`clearing selects the allowed empty option (native=${native})`, async (t) => {
		const page = await fixture(t, { modelValue: 'a', allowEmpty: true, emptyOptionLabel: 'None', nativeOnMobile: native }, native);
		await page.getByRole('button', { name: 'Clear selection' }).click();
		assert.equal(await page.evaluate(() => window.getValue()), null);
		assert.equal(await page.locator('select').evaluate(el => el.selectedOptions[0].textContent), 'None');
		assert.equal(await page.getByRole('button', { name: 'Clear selection' }).count(), 0);
		if (!native) assert.equal(await page.locator('.fui-select-label').textContent(), 'None');
	});
}

// Keyboard navigation skips disabled grouped entries and restores trigger focus.
test('grouped options retain keyboard navigation and focus', async (t) => {
	const page = await fixture(t, { optionList: [ { label: 'Group', options: [
		{ value: 'a', label: 'Alpha', disabled: true }, { value: 'b', label: 'Beta' },
	] } ] });
	await page.locator('.fui-select-custom-trigger').press('ArrowDown');
	await page.getByRole('listbox').press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 'b');
	assert.equal(await page.locator('.fui-select-custom-trigger').evaluate(el => el === document.activeElement), true);
	assert.deepEqual(await page.evaluate(() => Array.from(new FormData(document.querySelector('form')))), [ [ 'choice', 'b' ] ]);
});

// Form-associated controls can live outside their owner form and still receive invalid focus.
test('invalid external form focuses its associated trigger', async (t) => {
	const page = await fixture(t, { required: true, form: 'external' });
	await page.evaluate(() => {
		const form = document.createElement('form');
		form.id = 'external'; document.body.append(form);
		form.reportValidity();
	});
	await page.waitForFunction(() => document.activeElement?.classList.contains('fui-select-custom-trigger'));
});

// A model can be submitted before its option arrives and after that option is removed.
for (const native of [ false, true ]) {
	test(`shows and submits the value while its option is missing (native=${native})`, async (t) => {
		const page = await fixture(t, { modelValue: 42, optionList: [], required: true, nativeOnMobile: native }, native);
		const label = page.locator(native ? 'select option:checked' : '.fui-select-label');
		const select = page.locator('select');
		assert.equal(await label.textContent(), '42');
		assert.equal(await select.evaluate(el => el.validity.valid), true);
		assert.deepEqual(await select.evaluate(el => new FormData(el.form).getAll('choice')), [ '42' ]);
		await page.evaluate(() => window.setProps({ optionList: [ { value: 42 } ] }));
		assert.equal(await label.textContent(), '42');
		await page.evaluate(() => window.setProps({ optionList: [ { value: 42, label: 'Design' } ] }));
		assert.equal(await label.textContent(), 'Design');

		await page.evaluate(() => window.setProps({ optionList: [] }));
		assert.equal(await label.textContent(), '42');
		assert.deepEqual(await select.evaluate(el => new FormData(el.form).getAll('choice')), [ '42' ]);
		assert.equal(await page.evaluate(() => window.getValue()), 42);
	});
}

// Pending object values remain visible until the loaded option supplies its label.
for (const native of [ false, true ]) {
	test(`shows a pending object before its label arrives (native=${native})`, async (t) => {
		const page = await fixture(t, { modelValue: { id: 42 }, optionList: [], nativeOnMobile: native }, native);
		const label = page.locator(native ? 'select option:checked' : '.fui-select-label');
		assert.deepEqual(JSON.parse(await label.textContent()), { id: 42 });
		assert.deepEqual(await page.locator('select').evaluate(el => new FormData(el.form).getAll('choice')), [ '{"id":42}' ]);
		if (!native) assert.equal(await label.evaluate(el => el.classList.contains('is-placeholder')), false);
		await page.evaluate(() => window.setProps({ optionList: [ { value: { id: 42 }, label: 'Design' } ] }));
		assert.equal(await label.textContent(), 'Design');
		assert.deepEqual(await page.evaluate(() => window.getValue()), { id: 42 });
	});
}

// A serializer can return an empty string for a value present in the model.
test('a missing option remains valid when its model value serializes to an empty string', async (t) => {
	const page = await fixture(t, { modelValue: 42, optionList: [], required: true });
	await page.evaluate(() => window.setProps({ serializeValue: () => '' }));
	const select = page.locator('select');

	assert.equal(await select.evaluate(el => el.validity.valid), true);
	assert.deepEqual(await select.evaluate(el => new FormData(el.form).getAll('choice')), [ '' ]);
});

// Keyboard activation clears through the reusable icon button without submitting the form.
test('clear icon supports keyboard activation and restores focus', async (t) => {
	const page = await fixture(t, { modelValue: 'a' });
	const clear = page.getByRole('button', { name: 'Clear selection' });
	assert.equal(await clear.locator('svg.fui-icon-close').count(), 1);
	await page.locator('form').evaluate(form => {
		window.submitCount = 0;
		form.addEventListener('submit', () => window.submitCount++);
	});
	await clear.focus();
	await clear.press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), null);
	assert.equal(await page.evaluate(() => window.submitCount), 0);
	assert.equal(await page.locator('.fui-select-custom-trigger').evaluate(el => el === document.activeElement), true);
	assert.equal(await clear.count(), 0);
});

// Arrow navigation keeps a middle option centered in a constrained scrollable panel.
test('keyboard navigation centers highlighted options', async (t) => {
	const page = await fixture(t, {
		optionList: Array.from({ length: 20 }, (_, value) => ({ value, label: `Option ${value}` })),
	});
	await page.addStyleTag({ content: `
		.fui-select-dropdown { max-height: 160px; overflow: auto; }
		.fui-select-option { display: block; height: 40px; width: 100%; }
	` });
	await page.locator('.fui-select-custom-trigger').press('ArrowDown');
	const list = page.getByRole('listbox');
	for (let index = 0; index < 8; index++) await list.press('ArrowDown');
	await page.waitForFunction(() => {
		const panel = document.querySelector('.fui-select-dropdown');
		const option = panel?.querySelector('.is-active');
		if (!option) return false;
		const bounds = panel.getBoundingClientRect();
		const row = option.getBoundingClientRect();
		return panel.scrollTop > 0 && Math.abs(row.top + row.height / 2 - bounds.top - panel.clientTop - panel.clientHeight / 2) < 1;
	});
	assert.equal(await list.locator('.is-active').textContent(), 'Option 8');
	assert.equal(await page.evaluate(() => window.getValue()), null);
});

// Clicking the trigger reveals the selection without creating a keyboard highlight.
test('opening by mouse scrolls to the selected option without highlighting it', async (t) => {
	const page = await fixture(t, {
		modelValue: 40,
		optionList: Array.from({ length: 50 }, (_, index) => ({ value: index + 1, label: `Option ${index + 1}` })),
	});
	await page.addStyleTag({ content: `
		.fui-select-dropdown { max-height: 160px; overflow: auto; }
		.fui-select-option { display: block; height: 40px; width: 100%; }
	` });
	await page.getByRole('button', { name: 'Option 40', exact: true }).click();
	const list = page.getByRole('listbox');
	await page.waitForFunction(() => {
		const panel = document.querySelector('.fui-select-dropdown');
		const selected = panel?.querySelector('[role="option"][aria-selected="true"]');
		if (!selected || panel.scrollTop <= 0) return false;
		const row = selected.getBoundingClientRect();
		const bounds = panel.getBoundingClientRect();
		return row.top >= bounds.top && row.bottom <= bounds.bottom;
	}, null, { timeout: 1500 });
	assert.equal(await list.getAttribute('aria-activedescendant'), null);
	assert.equal(await list.locator('.is-active').count(), 0);
	assert.equal(await page.evaluate(() => window.getValue()), 40);
});

// Activation without a highlight dismisses the list and keeps the current value.
for (const key of [ 'Enter', 'Space' ]) {
	test(`${key} closes the list and restores focus when no option is highlighted`, async (t) => {
		const page = await fixture(t, { modelValue: 'a' });
		const trigger = page.getByRole('button', { name: 'Alpha', exact: true });
		const listbox = page.getByRole('listbox');
		await trigger.click();
		assert.equal(await listbox.getAttribute('aria-activedescendant'), null);

		await listbox.press(key);

		await listbox.waitFor({ state: 'hidden', timeout: 1500 });
		assert.equal(await trigger.evaluate(element => element === document.activeElement), true);
		assert.equal(await page.evaluate(() => window.getValue()), 'a');
		assert.equal(await page.evaluate(() => window.getSubmitCount()), 0);
	});
}

// Space confirms a highlighted row and returns focus to the trigger with the new label.
test('Space selects the highlighted option before closing the list', async (t) => {
	const page = await fixture(t);
	const trigger = page.locator('.fui-select-custom-trigger');
	const listbox = page.getByRole('listbox');
	await trigger.press('ArrowUp');
	await listbox.press('Space');

	await listbox.waitFor({ state: 'hidden' });
	assert.equal(await trigger.evaluate(element => element === document.activeElement), true);
	assert.equal(await page.evaluate(() => window.getValue()), 'b');
});

// Enter selects the same option after asynchronous data changes its position.
test('Enter keeps the highlighted option when the list is reordered', async (t) => {
	const page = await fixture(t);
	await page.locator('.fui-select-custom-trigger').press('ArrowDown');
	const listbox = page.getByRole('listbox');
	await page.evaluate(() => window.setProps({
		optionList: [ { value: 'b', label: 'Beta' }, { value: 'a', label: 'Alpha' } ],
	}));
	const activeId = await listbox.getAttribute('aria-activedescendant');
	assert.equal(activeId, await listbox.getByRole('option', { name: 'Alpha' }).getAttribute('id'));
	await listbox.press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 'a');
});

// A custom rule disables the row for pointer selection, type-ahead and arrow navigation.
test('the dropdown uses the same custom availability rule as navigation', async (t) => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountDropdown());
	const listbox = page.getByRole('listbox');
	const blocked = listbox.getByRole('option', { name: 'Beta' });
	const available = listbox.getByRole('option', { name: 'Alpha' });
	assert.equal(await blocked.isDisabled(), true);
	assert.equal(await blocked.getAttribute('aria-disabled'), 'true');
	await blocked.dispatchEvent('click');
	assert.equal(await page.evaluate(() => window.getValue()), null);

	await listbox.press('b');
	assert.equal(await listbox.getAttribute('aria-activedescendant'), null);
	await listbox.press('ArrowDown');
	assert.equal(await listbox.getAttribute('aria-activedescendant'), await available.getAttribute('id'));
	await listbox.press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 'a');
});

// The list inherits the field name and announces the empty state through a sibling status.
test('the listbox has an accessible name and a separate status', async (t) => {
	const page = await fixture(t, { optionList: [], 'aria-label': 'Department' });
	await page.getByRole('button', { name: 'Department' }).click();
	const listbox = page.getByRole('listbox', { name: 'Department' });
	await listbox.waitFor({ state: 'attached' });
	await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'listbox');
	assert.equal(await listbox.getByRole('status').count(), 0);
	assert.equal(await page.getByRole('status').innerText(), 'No options');
});

// An HTML label associated with the trigger also names the open list.
test('the listbox gets its name from a label associated with the trigger', async (t) => {
	const page = await fixture(t, { id: 'department', modelValue: 'a' });
	await page.evaluate(() => {
		const label = document.createElement('label');
		label.htmlFor = 'department';
		label.textContent = 'Department';
		document.querySelector('#test-form').prepend(label);
	});
	await page.getByRole('button', { name: 'Department' }).click();
	await page.getByRole('listbox', { name: 'Department' }).waitFor({ timeout: 5000 });
});

// The in-dialog portal exercises the modal handler. The body portal checks default behavior.
for (const teleportTo of [ '#test-form', 'body' ]) {
	test(`Escape closes the list before the enclosing modal (teleportTo=${teleportTo})`, async (t) => {
		const page = await fixture(t, { teleportTo, 'aria-label': 'Department' }, false, true);
		const dialog = page.getByRole('dialog');
		const trigger = dialog.getByRole('button', { name: 'Department' });
		await trigger.click();
		const listbox = page.getByRole('listbox', { name: 'Department' });
		await listbox.waitFor();
		await listbox.focus();
		await page.keyboard.press('Escape');
		await listbox.waitFor({ state: 'hidden' });
		assert.equal(await page.evaluate(() => window.isModalOpen()), true);
		assert.equal(await trigger.evaluate(el => el === document.activeElement), true);

		await page.keyboard.press('Escape');
		assert.equal(await page.evaluate(() => window.isModalOpen()), false);
		await dialog.waitFor({ state: 'hidden' });
	});
}

// The same dismissal order applies when focus is on the open dropdown's trigger.
test('Escape on the trigger closes the list before the modal', async (t) => {
	const page = await fixture(t, { 'aria-label': 'Department' }, false, true);
	const dialog = page.getByRole('dialog');
	const trigger = dialog.getByRole('button', { name: 'Department' });
	await trigger.click();
	const listbox = page.getByRole('listbox', { name: 'Department' });
	await listbox.waitFor();

	await trigger.press('Escape');
	await listbox.waitFor({ state: 'hidden' });
	assert.equal(await page.evaluate(() => window.isModalOpen()), true);

	await trigger.press('Escape');
	await dialog.waitFor({ state: 'hidden' });
});

// Toggling a grouped option must leave the current list and keyboard highlight in place.
test('multiple selection pins the opening selection until the next open', async t => {
	const page = await fixture(t, {
		selectedFirst: true, modelValue: ['b'],
		optionList: [{ label: 'Group', options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }] }],
	}, false, false, true);
	const trigger = page.locator('.fui-multi-select-trigger');
	await trigger.press('ArrowDown');
	const list = page.getByRole('listbox');
	assert.equal(await list.getAttribute('aria-multiselectable'), 'true');
	const options = list.getByRole('option');
	assert.deepEqual(await options.allTextContents().then(texts => texts.map(s => s.replace('✓', '').trim())), ['Beta', 'Alpha']);
	await list.press('Space');
	await list.press('ArrowDown');
	await list.press('Enter');
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['a']);
	assert.equal(await options.nth(1).getAttribute('aria-selected'), 'true');
	await list.press('Escape');
	await trigger.click();
	assert.match(await options.first().textContent(), /Alpha/);
});

// FormData keeps all external values, including unavailable ones, and reset restores them.
test('multiple selection validates, serializes and resets the array', async t => {
	const page = await fixture(t, { modelValue: ['missing', 'a'] }, false, false, true);
	const entries = () => page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice'));
	assert.deepEqual(await entries(), ['missing', 'a']);
	await page.getByRole('button', { name: 'Clear selection' }).click();
	assert.deepEqual(await entries(), []);
	await page.evaluate(() => window.setProps({ required: true }));
	await page.getByText('Submit', { exact: true }).click();
	await page.getByRole('alert').waitFor();
	await page.getByText('Reset', { exact: true }).click();
	await page.waitForFunction(() => window.getValue().length === 2);
	assert.deepEqual(await entries(), ['missing', 'a']);
});

// A native selection change must retain externally selected disabled or unloaded values.
test('native multiple picker updates the model and submits repeated entries', async t => {
	const page = await fixture(t, { nativeOnMobile: true, modelValue: ['missing', 'a'],
		optionList: [{ value: 'a', label: 'Alpha', disabled: true }, { value: 'b', label: 'Beta' }],
	}, true, false, true);
	await page.locator('.fui-multi-select-picker').selectOption({ label: 'Beta' });
	assert.deepEqual(await page.evaluate(() => window.getValue()), ['missing', 'a', 'b']);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), ['missing', 'a', 'b']);
});


// The combobox keeps DOM focus in the input and submits the selected value, including zero.
test('combo filters locally, selects with the keyboard and submits the option value', async t => {
	const page = await fixture(t, {
		required: true,
		localOptions: [{ label: 'Numbers', options: [{ value: 0, label: 'Zero' }, { value: 1, label: 'One' }] }],
	}, false, false, 'combo');
	await page.getByText('Submit', { exact: true }).click();
	await page.getByRole('alert').waitFor();
	const input = page.getByRole('combobox');
	await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'combobox');
	await input.fill('zer');
	await page.getByRole('group', { name: 'Numbers' }).getByRole('option', { name: 'Zero' }).waitFor();
	assert.equal(await page.getByRole('option').count(), 1);
	await input.press('ArrowDown');
	const activeId = await input.getAttribute('aria-activedescendant');
	assert.equal(await page.getByRole('option', { name: 'Zero' }).getAttribute('id'), activeId);
	assert.ok(await input.evaluate(el => el === document.activeElement));
	await input.press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 0);
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('choice')), '0');
	await page.getByText('Reset', { exact: true }).click();
	await page.waitForFunction(() => window.getValue() === null);
});

// A handler that ignores abort must still be prevented from replacing the current results.
test('combo discards stale pages and resolves the current label independently', async t => {
	const page = await fixture(t, { modelValue: 7 }, false, false, 'combo');
	await page.evaluate(() => {
		window.requests = [];
		window.setProps({
			requestHandler: (query, page, { signal }) => new Promise(resolve => {
				window.requests.push({ query, page, signal, resolve });
			}),
			requestCurrentHandler: async value => ({ value, label: 'Selected city' }),
		});
	});
	await page.getByText('Selected city', { exact: true }).waitFor();
	const input = page.getByRole('combobox');
	await input.fill('old');
	await input.fill('new');
	await page.evaluate(() => {
		const old = window.requests.find(request => request.query === 'old');
		if (!old.signal.aborted) throw new Error('Previous request was not aborted');
		window.requests.find(request => request.query === 'new').resolve({
			options: [{ value: 1, label: 'First' }], hasNext: true,
		});
		old.resolve({ options: [{ value: 2, label: 'Stale' }], hasNext: false });
	});
	await page.getByRole('option', { name: 'First' }).waitFor();
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.evaluate(() => window.requests.find(request => request.page === 2).resolve({
		options: [{ value: 1, label: 'Duplicate' }, { value: 3, label: 'Second' }], hasNext: false,
	}));
	await page.getByRole('option', { name: 'Second' }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents().then(labels => labels.map(text => text.trim())), ['First', 'Second']);
});


// Empty searches promote the current row without changing keyboard identity or filtered order.
test('combo selectedFirst keeps the handler order while searching', async t => {
	const page = await fixture(t, {
		modelValue: 1,
		selectedFirst: true,
		localOptions: [
			{ value: 0, label: 'Berlin' },
			{ label: 'Other capitals', options: [{ value: 1, label: 'Bern' }, { value: 2, label: 'Paris' }] },
		],
	}, false, false, 'combo');
	const input = page.getByRole('combobox');
	const rows = page.getByRole('option');
	await input.click();
	await page.getByRole('option', { name: 'Bern' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Bern', 'Berlin', 'Paris']);
	await input.press('ArrowDown');
	assert.equal(await input.getAttribute('aria-activedescendant'), await rows.first().getAttribute('id'));
	await input.fill('ber');
	await page.getByRole('group', { name: 'Other capitals' }).getByRole('option', { name: 'Bern' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Berlin', 'Bern']);
	await input.fill('par');
	await page.getByRole('option', { name: 'Paris' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Paris']);
	await input.fill('');
	await page.getByRole('option', { name: 'Bern' }).waitFor();
	assert.equal(await rows.first().textContent(), 'Bern');
});


// Failed requests have their own status. A retry can still return a genuinely empty result.
test('combo replaces the empty state with a first-page error until retry succeeds', async t => {
	const page = await fixture(t, {}, false, false, 'combo');
	await page.evaluate(() => {
		let attempts = 0;
		return window.setProps({
			requestHandler: () => {
				if (++attempts === 1) throw new Error('Offline');
				return { options: [], hasNext: false };
			},
		});
	});
	await page.getByRole('combobox').click();
	await page.getByText('Could not load options', { exact: true }).waitFor();
	assert.equal(await page.getByText('No options', { exact: true }).count(), 0);
	await page.getByRole('button', { name: 'Retry' }).click();
	await page.getByText('No options', { exact: true }).waitFor();
	assert.equal(await page.getByRole('button', { name: 'Retry' }).count(), 0);
});

// A failed next page leaves the existing options available and retries that same page.
test('combo keeps the options already loaded when the next page fails', async t => {
	const page = await fixture(t, {}, false, false, 'combo');
	await page.evaluate(() => {
		let failed = false;
		return window.setProps({
			requestHandler: (_query, page) => {
				if (page === 1) return { options: [{ value: 'a', label: 'Alpha' }], hasNext: true };
				if (!failed) {
					failed = true;
					throw new Error('Offline');
				}
				return { options: [{ value: 'b', label: 'Beta' }], hasNext: false };
			},
		});
	});
	await page.getByRole('combobox').click();
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByText('Could not load more options', { exact: true }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Alpha']);
	await page.getByRole('button', { name: 'Retry' }).click();
	await page.getByRole('option', { name: 'Beta' }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Alpha', 'Beta']);
});


// A known selection is visible before its results page, then takes the fresh row's data.
test('combo pins the resolved selection and merges it with the later page', async t => {
	const page = await fixture(t, { modelValue: 9, selectedFirst: true }, false, false, 'combo');
	await page.evaluate(() => window.setProps({
		requestCurrentHandler: () => ({ value: 9, label: 'Selected' }),
		requestHandler: (_query, page) => page === 1
			? { options: [{ value: 1, label: 'First' }], hasNext: true }
			: { options: [{ value: 9, label: 'Selected now unavailable', disabled: true }, { value: 2, label: 'Second' }], hasNext: false },
	}));
	await page.getByText('Selected', { exact: true }).waitFor();
	await page.getByRole('combobox').click();
	await page.getByRole('option', { name: 'First' }).waitFor();
	const rows = page.getByRole('option');
	assert.deepEqual(await rows.allTextContents(), ['Selected', 'First']);
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByRole('option', { name: 'Second' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Selected now unavailable', 'First', 'Second']);
	assert.equal(await rows.first().getAttribute('aria-disabled'), 'true');
});

// An unknown selection discovered while paging keeps its position until reopening.
test('combo leaves a selection discovered on a later page in place', async t => {
	const page = await fixture(t, { modelValue: 9, selectedFirst: true }, false, false, 'combo');
	await page.evaluate(() => window.setProps({
		requestHandler: (_query, page) => page === 1
			? { options: [{ value: 1, label: 'First' }], hasNext: true }
			: { options: [{ value: 9, label: 'Selected' }], hasNext: false },
	}));
	const input = page.getByRole('combobox');
	const rows = page.getByRole('option');
	await input.click();
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByRole('option', { name: 'Selected' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['First', 'Selected']);
	await input.press('Escape');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
	await input.click();
	await page.getByRole('option', { name: 'First' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Selected', 'First']);
});

// ArrowDown can load and retry a page without losing the active row or consuming Tab.
test('combo pages and retries with ArrowDown at the last enabled option', async t => {
	const page = await fixture(t, {}, false, false, 'combo');
	await page.evaluate(() => {
		let failed = false;
		return window.setProps({
			requestHandler: (_query, page) => {
				if (page === 1) return {
					options: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Unavailable', disabled: true }],
					hasNext: true,
				};
				if (!failed) {
					failed = true;
					throw new Error('Offline');
				}
				return { options: [{ value: 'c', label: 'Gamma' }], hasNext: false };
			},
		});
	});
	const input = page.getByRole('combobox');
	const alpha = page.getByRole('option', { name: 'Alpha' });
	await input.click();
	await alpha.waitFor();
	await input.press('ArrowDown');
	await input.press('ArrowDown');
	await page.getByText('Could not load more options', { exact: true }).waitFor();
	assert.equal(await input.getAttribute('aria-activedescendant'), await alpha.getAttribute('id'));
	await input.press('ArrowDown');
	const gamma = page.getByRole('option', { name: 'Gamma' });
	await gamma.waitFor();
	assert.equal(await input.getAttribute('aria-activedescendant'), await alpha.getAttribute('id'));
	await input.press('ArrowDown');
	assert.equal(await input.getAttribute('aria-activedescendant'), await gamma.getAttribute('id'));
	await input.press('Tab');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
	assert.ok(await page.getByRole('button', { name: 'Submit' }).evaluate(el => el === document.activeElement));
});


// Selected values are resolved in one batch and their labels survive filtering and toggling.
test('multi-combo retains selected labels, query and focus across choices', async t => {
	const page = await fixture(t, { modelValue: [5, 6] }, false, false, 'multi-combo');
	await page.evaluate(() => {
		window.resolutionCalls = [];
		return window.setProps({
			requestCurrentHandler: (values) => {
				window.resolutionCalls.push(values);
				return [{ value: 6, label: 'Vienna' }, { value: 5, label: 'Paris' }];
			},
			requestHandler: (query) => ({
				options: [{ value: 0, label: 'Berlin' }, { value: 5, label: 'Paris' }].filter(option => option.label.toLowerCase().includes(query)),
				hasNext: false,
			}),
		});
	});
	const input = page.getByRole('combobox');
	const summary = page.locator('.fui-select-combo-label');
	await summary.filter({ hasText: 'Paris, Vienna' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.resolutionCalls), [[5, 6]]);
	await input.fill('ber');
	const listbox = page.getByRole('listbox');
	assert.equal(await listbox.getAttribute('aria-multiselectable'), 'true');
	const berlin = listbox.getByRole('option', { name: 'Berlin' });
	await berlin.waitFor();
	await input.press('ArrowDown');
	await input.press('Enter');
	assert.equal(await berlin.getAttribute('aria-selected'), 'true');
	assert.equal(await input.inputValue(), 'ber');
	assert.ok(await input.evaluate(el => el === document.activeElement));
	assert.equal(await summary.textContent(), 'Paris, Vienna, Berlin');
	await input.fill('par');
	const paris = listbox.getByRole('option', { name: 'Paris' });
	await paris.waitFor();
	assert.equal(await paris.getAttribute('aria-selected'), 'true');
	await paris.click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), [6, 0]);
	await input.press('Escape');
	await listbox.waitFor({ state: 'hidden' });
	assert.equal(await input.inputValue(), '');
	assert.equal(await summary.textContent(), 'Vienna, Berlin');
	assert.deepEqual(await page.evaluate(() => window.resolutionCalls), [[5, 6]]);
});

// Native form validation, repeated fields and resets work with a multiple model.
test('multi-combo validates and submits repeated entries, then restores the initial array', async t => {
	const page = await fixture(t, {
		required: true,
		localOptions: [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }],
	}, false, false, 'multi-combo');
	await page.getByRole('button', { name: 'Submit' }).click();
	await page.getByRole('alert').waitFor();
	const input = page.getByRole('combobox');
	await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'combobox');
	await input.click();
	for (const label of ['Beta', 'Alpha']) await page.getByRole('option', { name: label }).click();
	await input.press('Escape');
	await page.getByRole('button', { name: 'Submit' }).click();
	assert.equal(await page.evaluate(() => window.getSubmitCount()), 1);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), ['b', 'a']);
	await page.getByRole('button', { name: 'Reset' }).click();
	await page.waitForFunction(() => window.getValue().length === 0);
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('choice')), []);
});

// The stale resolver cannot restore labels for a selection that has since changed.
test('multi-combo ignores a stale batch resolver result', async t => {
	const page = await fixture(t, { modelValue: [8, 9] }, false, false, 'multi-combo');
	await page.evaluate(() => {
		window.resolutions = [];
		return window.setProps({
			requestCurrentHandler: (values, { signal }) => new Promise(resolve => {
				window.resolutions.push({ values, signal, resolve });
			}),
		});
	});
	await page.waitForFunction(() => window.resolutions.length === 1);
	await page.evaluate(() => window.setValue([9, 10]));
	await page.waitForFunction(() => window.resolutions.length === 2);
	await page.evaluate(() => {
		const [old, current] = window.resolutions;
		if (!old.signal.aborted) throw new Error('Old resolution was not cancelled');
		current.resolve([{ value: 9, label: 'Fresh' }, { value: 10, label: 'New' }]);
		old.resolve([{ value: 8, label: 'Removed' }, { value: 9, label: 'Stale' }]);
	});
	await page.locator('.fui-select-combo-label').filter({ hasText: 'Fresh, New' }).waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), [9, 10]);
});


// The opening selection stays pinned across toggles, filtered searches and duplicate result rows.
test('multi-combo selectedFirst only reorders changed selections on reopening', async t => {
	const page = await fixture(t, { modelValue: [9, 8], selectedFirst: true }, false, false, 'multi-combo');
	await page.evaluate(() => window.setProps({
		requestCurrentHandler: values => values.map(value => ({ value, label: value === 9 ? 'Sydney' : 'Bern' })),
		requestHandler: (query, page) => {
			if (query) return { options: [{ value: 1, label: 'Berlin' }, { value: 8, label: 'Bern' }], hasNext: false };
			if (page === 1) return { options: [{ value: 1, label: 'Berlin' }], hasNext: true };
			return {
				options: [
					{ value: 9, label: 'Sydney updated' },
					{ value: 8, label: 'Bern updated', disabled: true },
					{ value: 4, label: 'Rome' },
				],
				hasNext: false,
			};
		},
	}));
	const input = page.getByRole('combobox');
	await page.locator('.fui-select-combo-label').filter({ hasText: 'Sydney, Bern' }).waitFor();
	await input.click();
	const rows = page.getByRole('option');
	await page.getByRole('option', { name: 'Berlin' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['✓Sydney', '✓Bern', 'Berlin']);
	await page.getByRole('option', { name: 'Sydney' }).click();
	await page.getByRole('option', { name: 'Berlin' }).click();
	assert.deepEqual(await rows.allTextContents(), ['Sydney', '✓Bern', '✓Berlin']);
	await page.getByRole('button', { name: 'Load more' }).click();
	await page.getByRole('option', { name: 'Rome' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Sydney updated', '✓Bern updated', '✓Berlin', 'Rome']);
	assert.equal(await rows.nth(1).getAttribute('aria-disabled'), 'true');
	await input.fill('ber');
	await page.getByRole('option', { name: 'Bern', exact: true }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['✓Berlin', '✓Bern']);
	await input.fill('');
	await page.getByRole('option', { name: 'Sydney updated' }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['Sydney updated', '✓Bern', '✓Berlin']);
	await input.press('Escape');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
	await input.click();
	await page.getByRole('option', { name: 'Berlin', exact: true }).waitFor();
	assert.deepEqual(await rows.allTextContents(), ['✓Bern', '✓Berlin']);
});


// A nonempty text value submits without selecting a suggestion and resets to the initial string.
test('text autocomplete submits arbitrary text through the visible input', async t => {
	const page = await fixture(t, { required: true }, false, false, 'input_autocomplete');
	const input = page.getByRole('combobox');
	await page.getByRole('button', { name: 'Submit' }).click();
	assert.equal(await page.evaluate(() => window.getSubmitCount()), 0);
	assert.equal(await page.locator('select, input[type="hidden"]').count(), 0);
	await input.fill('A city outside the catalog');
	assert.equal(await page.evaluate(() => window.getValue()), 'A city outside the catalog');
	await input.press('Enter');
	assert.equal(await page.evaluate(() => window.getSubmitCount()), 1);
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('choice')), 'A city outside the catalog');
	await page.getByRole('button', { name: 'Reset' }).click();
	await page.waitForFunction(() => window.getValue() === '');
	assert.equal(await input.inputValue(), '');
});

// Selecting a suggestion inserts its label, emits the option and retains DOM focus.
test('text autocomplete inserts a string instead of the suggestion ID', async t => {
	const page = await fixture(t, {
		localOptions: [{ value: 0, label: 'Berlin' }, { value: 1, label: 'Bern', disabled: true }],
	}, false, false, 'input_autocomplete');
	const input = page.getByRole('combobox');
	await input.fill('ber');
	await page.getByRole('option', { name: 'Berlin' }).waitFor();
	await input.press('ArrowDown');
	await input.press('Enter');
	assert.equal(await input.inputValue(), 'Berlin');
	assert.equal(await page.evaluate(() => window.getValue()), 'Berlin');
	assert.deepEqual(await page.evaluate(() => window.getSelectedSuggestion()), { value: 0, label: 'Berlin' });
	assert.ok(await input.evaluate(el => el === document.activeElement));
	await input.fill('Free text');
	await input.press('Escape');
	assert.equal(await input.inputValue(), 'Free text');
	await page.getByRole('listbox').waitFor({ state: 'hidden' });
});

// Editing while a request is pending invalidates that response even if the handler ignores abort.
test('text autocomplete drops stale suggestions and allows keyboard pagination', async t => {
	const page = await fixture(t, {}, false, false, 'input_autocomplete');
	await page.evaluate(() => {
		window.requests = [];
		return window.setProps({
			requestHandler: (text, page, { signal }) => new Promise(resolve => window.requests.push({ text, page, signal, resolve })),
		});
	});
	const input = page.getByRole('combobox');
	await input.fill('old');
	await input.fill('recent');
	await page.evaluate(() => {
		const old = window.requests.find(request => request.text === 'old');
		if (!old.signal.aborted) throw new Error('Expected old query to be cancelled');
		window.requests.find(request => request.text === 'recent').resolve({ options: [{ value: 1, label: 'Recent' }], hasNext: true });
		old.resolve({ options: [{ value: 2, label: 'Stale' }], hasNext: false });
	});
	await page.getByRole('option', { name: 'Recent' }).waitFor();
	await input.press('ArrowDown');
	await input.press('ArrowDown');
	await page.waitForFunction(() => window.requests.some(request => request.page === 2));
	await page.evaluate(() => window.requests.find(request => request.page === 2).resolve({
		options: [{ value: 3, label: 'Also recent' }], hasNext: false,
	}));
	await page.getByRole('option', { name: 'Also recent' }).waitFor();
	assert.deepEqual(await page.getByRole('option').allTextContents(), ['Recent', 'Also recent']);
});


// Static multiselect writes an array to the form and submits repeated entries.
test('generic form multiselect saves multiple choices', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'multiselect',
		label: 'Regions',
		choices: [{ value: 'eu', label: 'Europe' }, { value: 'as', label: 'Asia' }],
		fields: [{ fieldName: 'regions', required: true }],
	}]));
	await page.getByLabel('Regions').click();
	await page.getByRole('option', { name: 'Europe', exact: true }).click();
	await page.getByRole('option', { name: 'Asia', exact: true }).click();

	assert.deepEqual(await page.evaluate(() => window.getValue()), { regions: ['eu', 'as'] });
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('regions')), ['eu', 'as']);
});


// A searchable select resolves an initial label and saves a numeric ID.
test('generic form select combo stores the selected ID', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSearchWidget('select_combo', 1));
	await page.getByText('Lisbon', { exact: true }).waitFor();
	const input = page.getByLabel('City');
	assert.equal(await input.getAttribute('data-widget'), 'select_combo');
	await input.fill('Ber');
	await page.getByRole('option', { name: 'Berlin city', exact: true }).click();

	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: 0 });
	assert.deepEqual(await page.evaluate(() => window.getChosenOption()), { value: 0, label: 'Berlin' });
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('city')), '0');
});


// Batch resolution keeps the initial label visible before another value is selected.
test('generic form multiselect combo resolves preselected IDs and appends the next ID', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountSearchWidget('multiselect_combo', [1]));
	await page.getByText('Lisbon', { exact: true }).waitFor();
	await page.getByLabel('City').fill('Ber');
	await page.getByRole('option', { name: 'Berlin city', exact: false }).click();

	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: [1, 0] });
	assert.deepEqual(await page.evaluate(() => new FormData(document.querySelector('form')).getAll('city')), ['1', '0']);
});


// Text autocomplete writes typed text and the configured suggestion text to the form.
test('generic form input autocomplete stores text without selecting an ID', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'input_autocomplete',
		label: 'City',
		requestHandler: text => ({
			options: 'Berlin'.toLowerCase().includes(text.toLowerCase()) ? [{ value: 0, label: 'Berlin' }] : [],
			hasNext: false,
		}),
		getSuggestionText: option => option.label.toUpperCase(),
		fields: [{ fieldName: 'city', required: true }],
	}]));
	const input = page.getByLabel('City');
	await input.fill('Custom city');
	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: 'Custom city' });
	assert.equal(await page.evaluate(() => new FormData(document.querySelector('form')).get('city')), 'Custom city');

	await input.fill('Ber');
	await page.getByRole('option', { name: 'Berlin', exact: true }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { city: 'BERLIN' });
});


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


// The generic form uses local choices and stores values in its array field.
test('generic form tags accepts local suggestions', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tags',
		label: 'Labels',
		choices: [{ value: 'vue', label: 'Vue' }],
		allowCreate: false,
		fields: [{ fieldName: 'labels' }],
	}]));
	await page.getByLabel('Labels').fill('vue');
	await page.getByRole('option', { name: 'Vue', exact: true }).click();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { labels: ['vue'] });
});


// Form widget metadata controls whether Enter accepts a differently cased label.
test('generic form tags forwards case-sensitive matching', async t => {
	const page = await fixture(t);
	await page.evaluate(() => window.mountGenericForm([{
		type: 'tags',
		label: 'Labels',
		choices: [{ value: 'vue', label: 'Vue' }],
		allowCreate: false,
		caseSensitive: true,
		fields: [{ fieldName: 'labels' }],
	}]));
	const input = page.getByRole('combobox', { name: 'Labels' });
	await input.fill('vue');
	await page.getByRole('option', { name: 'Vue', exact: true }).waitFor();
	await input.press('Enter');
	await page.getByRole('alert').getByText('Choose an option from the list.').waitFor();
	assert.deepEqual(await page.evaluate(() => window.getValue()), { labels: [] });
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
	assert.equal(single.top, 11);
	assert.equal(single.bottom, 11);
	assert.equal(single.left, 11);
	assert.equal(single.right, 11);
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
