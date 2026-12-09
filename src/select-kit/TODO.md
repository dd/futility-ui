# Select kit TODO


## Widget family

| Widgets | Purpose |
| --- | --- |
| `FSelect`, `FMultiSelect` | Choosing from a ready list. A button opens the list, which receives focus for keyboard navigation. |
| `FSelectCombo`, `FMultiSelectCombo` | Choosing from search results. Focus stays in the input, and the options are loaded by the passed handler. |
| `FInputAutocomplete` | Free text input with suggestions. The model stores the field text. |
| `FTagInput` | Edits tags and can create values from free text. The model stores the tag values in insertion order. |


## Review (2026-12-01)

Findings from the review of the Combo widgets and `FInputAutocomplete`. Items 1 and 2 were found by reading the code and were not reproduced in a browser.

### Should fix

- [ ] **A new function passed as `requestHandler` resets the open list.** `useOptionSource` watches the identity of the handler, so `:request-handler="(q, p) => load(q, p)"` in a template creates a new function on every re-render of the parent. In `FMultiSelectCombo` the list is cleared and requested again after each mark, and scroll position and highlight are lost. Take the current handler at request time and reload only when `query` and `enabled` change. Add a test for a parent re-render with an inline function.
- [ ] **`createRestHandlers` does not support multiple selection.** In `FMultiSelectCombo`, `requestCurrentHandler` receives an array of values, and the factory puts it into `detailUrl` through `encodeURIComponent`. The request finds no record, the error is swallowed, and the user sees raw values instead of labels. Add `multiple: true` (for example, `Promise.all` over `detailUrl`) and an example in `requestHandlers.stories.jsx`.

### Medium

- [ ] **The kit depends on a widget.** [FSelectComboControl.vue](FSelectComboControl.vue) imports `DEFAULT_TEXTS` from `../forms/FInputAutocomplete/constants.js`. Move the texts to `select-kit/constants.js` and let `FInputAutocomplete` import them from there.
- [ ] **No debounce for remote search.** Every character starts a request immediately; the previous one is cancelled through `signal`, but the server has already received it. Debounce can be done inside the handler, but the public docs do not mention it. Describe the approach in `requestHandlers/Overview.mdx` or add a `withDebounce(handler, ms)` helper.

### Minor

- [ ] In the root `README.md`, section Extended, the item "Custom MultiSelect with filters" is outdated: `FMultiSelectCombo` replaced it. Remove it.
- [ ] Add JSDoc to the `FInputAutocomplete` props (`comboProps` has it) so that Storybook shows descriptions. Move the texts `'Loading…'` and `'No suggestions'` from the template to `DEFAULT_TEXTS`.
- [ ] In `forms/select/requestHandlers/index.js`, replace the relative import `../../../select-kit/optionList.js` with `@/select-kit/optionList.js`.
- [ ] `FSelect` and `FMultiSelect` are ~400 lines each with repeated parts (the hidden native select, validation, the `FSelectDropdown` wiring). Not urgent; extract the shared part into a composable if a third such widget appears.


## Pending

- [ ] Add `chipComponent` to `FTagInput`, following `FSelect`'s `optionComponent` pattern. Keep the current chip as the default and add a `click-to-remove` preset with a keyboard-accessible whole-chip button and no cross icon. Allow a custom Vue component to receive the tag data and state and emit `remove`. Keep model updates and focus restoration in `FTagInput`, prevent removal in `readonly` and `disabled`, and document both presets and a custom component in Storybook.
- [ ] Add the `readonly` prop to `FSelect`, `FMultiSelect`, `FSelectCombo` and `FMultiSelectCombo`. Preserve focus and form submission while blocking changes to the value, including clearing. Add `Read only` examples to their `States` stories.
- [ ] Show in the `FMultiSelect` stories actions above and below the list through `before-options` and `after-options`, a custom label through `valueFormatter`, a custom counter text through `formatCount` and a replacement mark through `indicator`.
- [ ] Make scrolling of the option list separate from the panel so that the actions in `before-options` and `after-options` stay visible.
- [ ] Check whether a separate way to turn on the standard option indicator in a single select is needed.
- [ ] Simplify resetting the highlight on pointer interaction. Currently `FSelectOptions` emits both `pointerInteraction` and `update:highlightedIndex(-1)`.
