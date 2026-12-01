# FSelect

Одиночный выбор из списка опций. Поддерживает группы, навигацию с клавиатуры и своё оформление строк. Для одиночного выбора с полем поиска используйте [FSelectCombo](?path=/docs/forms-select-fselectcombo--docs).

```vue
<FSelect
	v-model="department"
	name="department"
	:option-list="options"
	placeholder="Выберите отдел"
/>
```

```js
import { FSelect } from 'futility-ui';
// или
import FSelect from 'futility-ui/forms/select/FSelect';
```
