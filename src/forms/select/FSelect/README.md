# FSelect

Одиночный выбор из плоского списка. Компонент оформляет нативный `<select>`, а меню и клавиатурное управление предоставляет браузер. Для групп и своего оформления строк используйте [FSelectCustom](?path=/docs/forms-select-fselectcustom--docs).

```vue
<FSelect
	v-model="department"
	name="department"
	:option-list="options"
	empty-option-label="Выберите отдел"
/>
```

```js
import { FSelect } from 'futility-ui';
// или
import FSelect from 'futility-ui/forms/select/FSelect';
```
