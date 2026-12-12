# FInput

`FInput` is a versatile input component with built-in styling, validation states, and slot support for icons and actions.


### Usage

Import the component:

```js
import { ref } from 'vue';
import { FInput } from 'futility-ui';

const value = ref('');
```

Use it in your template:

```html
<FInput v-model="value" name="displayName" aria-label="Display name" />
```

That's it!
