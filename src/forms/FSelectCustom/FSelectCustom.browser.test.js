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
		resolve: { extensions: [ '.js', '.vue', '.json' ], alias: { '@': fileURLToPath(new URL('../../', import.meta.url)) } },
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
				import FSelectCustom from '/src/forms/FSelectCustom/index.vue';
				import FSelectDropdown from '/src/forms/select-kit/FSelectDropdown.vue';
				import { useListboxNavigation } from '/src/forms/select-kit/useListboxNavigation.js';
				import '/src/forms/FSelectCustom/style.tailwind.css';
				let app;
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
				window.mountSelect = async (props = {}, modal = false) => {
					app?.unmount();
					const value = ref(props.modelValue ?? null);
					const config = ref(props);
					const widget = ref();
					let submitCount = 0;
					window.setProps = async (patch) => { Object.assign(config.value, patch); await nextTick(); };
					window.setOptionDisabled = async (index, disabled) => {
						config.value.optionList[index].disabled = disabled;
						await nextTick();
					};
					window.setValue = async (next) => { value.value = next; await nextTick(); };
					window.getValue = () => value.value;
					window.getSubmitCount = () => submitCount;
					window.focusSelect = () => widget.value.focus();
					const modalOpen = ref(true);
					window.isModalOpen = () => modalOpen.value;
					const renderControl = ref(!modal);
					const onSubmit = (event) => {
						event.preventDefault();
						submitCount += 1;
					};
					const renderForm = () => h('form', { id: 'test-form', onSubmit }, [
						renderControl.value && h(FSelectCustom, { optionList: [ { value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' } ],
							name: 'choice', nativeOnMobile: false, ...config.value, ref: widget,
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

async function fixture(t, props = {}, touch = false, modal = false) {
	const context = await browser.newContext({ hasTouch: touch, isMobile: touch });
	t.after(() => context.close());
	const page = await context.newPage();
	await page.goto(origin);
	await page.waitForFunction(() => window.mountSelect, null, { timeout: 5000 });
	await page.evaluate(({ props, modal }) => window.mountSelect(props, modal), { props, modal });
	return page;
}

// Empty required fields block submission and direct focus to the visible trigger.
test('required validates the custom control and selection clears the error', async (t) => {
	const page = await fixture(t, { required: true });
	assert.equal(await page.locator('select').evaluate(el => el.checkValidity()), false);
	await page.getByText('Submit', { exact: true }).click();
	assert.equal(await page.locator('.fui-select-custom-trigger').evaluate(el => el === document.activeElement), true);
	assert.ok(await page.getByRole('alert').textContent());
	await page.locator('.fui-select-custom-trigger').press('ArrowDown');
	await page.getByRole('listbox').press('Enter');
	assert.equal(await page.evaluate(() => window.getValue()), 'a');
	assert.equal(await page.locator('select').evaluate(el => el.checkValidity()), true);
	assert.equal(await page.getByRole('alert').count(), 0);
	assert.equal(await page.getByRole('button', { name: 'Clear selection' }).count(), 0);
});

// Disabling the selected option invalidates the field and re-enabling it restores submission.
for (const native of [ false, true ]) {
	test(`required blocks submission when the selected option becomes disabled (native=${native})`, async (t) => {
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
		assert.equal(await select.evaluate(el => el.validity.valueMissing), true);
		assert.equal(await page.evaluate(() => window.getValue()), 'a');
		assert.equal(await select.evaluate(el => el.selectedOptions[0].textContent), 'Alpha');
		assert.equal(await select.evaluate(el => new FormData(el.form).has('choice')), false);
		await submit.click();
		assert.equal(await page.evaluate(() => window.getSubmitCount()), 0);

		await page.evaluate(() => window.setOptionDisabled(0, false));
		assert.equal(await select.evaluate(el => el.validity.valid), true);
		assert.equal(await select.evaluate(el => new FormData(el.form).get('choice')), 'a');
		if (!native) assert.equal(await page.getByRole('alert').count(), 0);
		await submit.click();
		assert.equal(await page.evaluate(() => window.getSubmitCount()), 1);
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
	assert.equal(await page.locator('select').evaluate(el => el.selectedIndex), 0);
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
	assert.equal(await page.locator('.fui-select-custom-trigger').evaluate(el => el === document.activeElement), true);
});

// A model may arrive before its row. Resolving the row updates the visible text in both modes.
for (const native of [ false, true ]) {
	test(`shows the pending value until its option loads (native=${native})`, async (t) => {
		const page = await fixture(t, { modelValue: 42, optionList: [], required: true, nativeOnMobile: native }, native);
		const label = page.locator(native ? 'select option:checked' : '.fui-select-label');
		assert.equal(await label.textContent(), '42');
		assert.equal(await page.locator('select').evaluate(el => el.validity.valueMissing), true);
		await page.evaluate(() => window.setProps({ optionList: [ { value: 42 } ] }));
		assert.equal(await label.textContent(), '42');
		assert.equal(await page.locator('select').evaluate(el => el.validity.valid), true);
		await page.evaluate(() => window.setProps({ optionList: [ { value: 42, label: 'Design' } ] }));
		assert.equal(await label.textContent(), 'Design');
		assert.equal(await page.evaluate(() => window.getValue()), 42);
	});
}

// Pending object values remain visible until the loaded option supplies its label.
for (const native of [ false, true ]) {
	test(`shows a pending object before its label arrives (native=${native})`, async (t) => {
		const page = await fixture(t, { modelValue: { id: 42 }, optionList: [], nativeOnMobile: native }, native);
		const label = page.locator(native ? 'select option:checked' : '.fui-select-label');
		assert.deepEqual(JSON.parse(await label.textContent()), { id: 42 });
		if (!native) assert.equal(await label.evaluate(el => el.classList.contains('is-placeholder')), false);
		await page.evaluate(() => window.setProps({ optionList: [ { value: { id: 42 }, label: 'Design' } ] }));
		assert.equal(await label.textContent(), 'Design');
		assert.deepEqual(await page.evaluate(() => window.getValue()), { id: 42 });
	});
}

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
