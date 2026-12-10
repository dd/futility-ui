# Form controls TODO


## Read-only states

- [x] Add the `readonly` prop to `FNumberPicker` and forward it from `FNumberPickerWidget`. It should preserve focus and form submission while blocking direct input and the step buttons. Add a separate `Read only` example to `States` alongside the existing `Input disabled` example for `disableInput`.
- [x] Add the `readonly` prop to `FCheckbox`, `FSwitch` and `FRadioButton`. Preserve focus and the current value while blocking pointer and keyboard changes. Add `Read only` examples to their `States` stories.
