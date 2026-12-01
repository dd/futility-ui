# FSelect

Single selection from a list of options. Supports groups, keyboard navigation and custom row rendering. For single selection with a search field, use [FSelectCombo](?path=/docs/forms-select-fselectcombo--docs).

```vue
<FSelect
	v-model="department"
	name="department"
	:option-list="options"
	placeholder="Choose a department"
/>
```

```js
import { FSelect } from 'futility-ui';
// or
import FSelect from 'futility-ui/forms/select/FSelect';
```
