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

That's it!
