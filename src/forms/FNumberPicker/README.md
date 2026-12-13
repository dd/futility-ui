# FNumberPicker

`FNumberPicker` is a numeric input with increment and decrement buttons.


### Usage

Import the component:

```js
import { ref } from 'vue';
import { FNumberPicker } from 'futility-ui';

const quantity = ref(1);
```

Use it in your template:

```html
<FNumberPicker v-model="quantity" aria-label="Quantity" :min="0" :max="99" />
```

The browser validates direct input against `min` and `max`. The step buttons move by one and stop at the configured bounds, including fractional bounds.

With `disableInput`, Tab reaches the step buttons instead of the input. Press Enter or Space to change the value. With `readonly`, the input remains focusable and the step buttons are disabled.
