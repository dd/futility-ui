# FSelectCustom

Одиночный выбор из списка опций. Поддерживает группы, навигацию с клавиатуры и своё оформление строк. Для одиночного выбора с полем поиска используйте [FSelectCombo](?path=/docs/forms-select-fselectcombo--docs).

```vue
<FSelectCustom
	v-model="department"
	name="department"
	:option-list="options"
	placeholder="Выберите отдел"
/>
```

```js
import { FSelectCustom } from 'futility-ui';
// или
import FSelectCustom from 'futility-ui/forms/select/FSelectCustom';
```
