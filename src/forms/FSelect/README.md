# FSelect - native and custom presentation plan

`FSelect` currently wraps a native `<select>`. Preserve that semantic baseline while adding an optional custom desktop presentation.


## Target behavior

- Desktop: custom trigger and `select-kit/FSelectDropdown.vue` for consistent visual styling.
- Touch/mobile: native `<select>` picker by default.
- Consumers keep the existing scalar `v-model`, `optionList`, `name`, `disabled`, `error` and
  `size` API.
- A prop must allow deterministic behavior in applications and tests:

```js
presentation: 'auto' | 'native' | 'custom'
```

`auto` chooses the native presentation for touch-oriented/mobile environments and custom presentation otherwise. Do not rely on viewport width alone; a narrow desktop window is still a desktop input environment.


## Implementation constraints

- Keep one native `<select>` as the form/submission source of truth.
- In custom mode it may be visually hidden, but must not create a second focus target.
- The custom trigger mirrors value, disabled, required, error and label associations.
- Selecting an option immediately closes the popup and returns focus to the trigger.
- Native and custom paths emit the same `update:modelValue`.
- Server-rendered markup must not depend on client-only media detection in a way that causes
  hydration mismatch.


## Rollout

1. Extract `.fui-select-control` shared visual styles.
2. Migrate custom option rendering to `select-kit/FSelectDropdown.vue`.
3. Implement `presentation="custom"` behind an explicit prop.
4. Validate keyboard, screen-reader and form behavior.
5. Add `presentation="auto"` only after the detection strategy is covered by browser tests.

The initial release should keep the current native behavior as the default to avoid an implicit breaking change.
