# FTagInput - implementation brief

Status: planned, not exported.


## Purpose

Edit a visible collection of tags/chips. Unlike `FMultiSelectCombo`, the selected collection is the primary surface and may allow creation of values that do not exist in the suggestion source.

Do not implement this component merely to display selected autocomplete values as chips; a presentation slot on `FMultiSelectCombo` is enough for that.


## Proposed behavior

- Tags are always visible as removable chips.
- The input follows the last chip and searches suggestions.
- `Enter` selects an exact suggestion or creates a tag when creation is enabled.
- `Backspace` on an empty input focuses/removes the last tag in two steps.
- Duplicate tags are rejected using the configured equality/normalization rule.
- Optional validation can reject empty, too long or malformed tags.
- Suggestions reuse `select-kit/FSelectDropdown.vue`.


## Proposed API

```js
modelValue: Array
allowCreate: Boolean
requestHandler: Function
normalizeValue: Function
validateValue: Function
max: Number
disabled: Boolean
readonly: Boolean
```

The value contract must be decided from a real product use case before implementation:

- strings for free-form tags; or
- `{ value, label }` objects when created and existing tags can coexist.


## Acceptance criteria

- Chip removal is keyboard accessible and has an accessible label.
- Focus order stays predictable while chips are added and removed.
- Creation and selection are visually distinguishable.
- Duplicate and invalid values produce an explicit validation message.
- Pasting a delimited list is either deliberately supported or deliberately ignored and
  documented.
