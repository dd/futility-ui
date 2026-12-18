# FStack

A layout component for joining related controls, such as buttons, inputs, and selects, in one horizontal row. Place the controls directly in the default slot so their shared edges meet and the outside corners stay rounded.


### Usage

Import the component:

```js
import { FButton, FStack } from 'futility-ui';
import { FInput } from 'futility-ui/forms';
```

Use it in your template:

```html
<FStack aria-label="Search controls">
	<FInput aria-label="Search" placeholder="Search" />
	<FButton>Search</FButton>
</FStack>
```

Press Tab to move between the controls. If the group needs a name, pass `aria-label` or point `aria-labelledby` to an existing label.
