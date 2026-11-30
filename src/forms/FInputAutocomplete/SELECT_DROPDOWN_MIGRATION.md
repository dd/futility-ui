# FInputAutocomplete shared dropdown migration

> **Plan changed (2026-11-30).** The current `FInputAutocomplete` behaves as a select with search: the value comes only from the list. That behavior moves to the new `FSelectCombo` (single) and `FMultiSelectCombo` (multiple), built on the kit. `FInputAutocomplete` then becomes a plain text field with suggestions (string value, no `requestCurrentHandler`, no hidden input). Phases 1-2 below therefore apply to `FSelectCombo`, not to `FInputAutocomplete`. Phase 3 stays first: extract the request lifecycle without changing behavior. Order and decisions: [select-kit TODO](../../select-kit/TODO.md).

The current component already combines `FDropdown`, listbox markup, request state and keyboard navigation. Migrate it incrementally; do not rewrite request and presentation behavior in one change.


## Phase 1: option rendering

- Replace the inline option loop with `select-kit/FSelectOptions.vue`.
- Keep the current request, pagination, blur and selection logic unchanged.
- Pass current scalar selection as `selectedValues: [modelValue]`.
- Use `.is-active`/`highlightedIndex` for visual focus.
- Use `aria-selected` only for the actual selected value.


## Phase 2: popup composition

- Replace the direct `FDropdown` usage with `select-kit/FSelectDropdown.vue`.
- Preserve `triggerRef`, dropdown width, scroll handler and option slots.
- Add a supported way for manual triggers to retain outside-click closing.


## Phase 3: state extraction

Extract an internal request composable that owns:

- query watch;
- `AbortController`;
- loading/error state;
- page reset and append;
- pagination;
- current-value resolution.

Only after this phase should `FMultiSelectCombo` reuse the request lifecycle.


## Regression checklist

- Initial value resolution.
- Query cancellation.
- Disabled and required options.
- Arrow navigation and scroll-to-option.
- Enter, Escape, blur and clear button.
- Infinite scroll.
- `option-label` slot and `dropdownClass`.
- Hidden input attributes and form submission.
