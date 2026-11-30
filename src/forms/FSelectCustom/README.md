# FSelectCustom

Одиночный выбор из списка опций. Список кастомный: в нём работают группы, свой рендер опций и единые стили. На устройствах с сенсорным экраном по умолчанию открывается системный (нативный) список.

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
import FSelectCustom from 'futility-ui/forms/FSelectCustom';
```


## Options

```js
const options = [
	{ value: 'design', label: 'Design' },
	{ value: 'support', label: 'Support', disabled: true },
	// группа - элемент с массивом `options`
	{ key: 'business', label: 'Business', options: [
		{ value: 'marketing', label: 'Marketing' },
	] },
];
```


## TypeScript

Из `futility-ui` можно импортировать типы `SelectOption<TValue>`, `SelectOptionGroup<TValue>` и `SelectOptionList<TValue>`. Параметр `TValue` задаёт тип значения опции, в том числе внутри группы. Проверка через `satisfies` сохраняет типы дополнительных полей для своего рендера строки.

```ts
import type { SelectOptionList } from 'futility-ui';

const departments = [
	{ value: 1, label: 'Design', icon: 'brush' },
	{ label: 'Engineering', options: [{ value: 2, label: 'Frontend' }] },
] satisfies SelectOptionList<number>;
```


## Mobile devices

При `nativeOnMobile: true` (по умолчанию) на устройстве, где основной ввод - палец (`(pointer: coarse)`: телефоны, планшеты), вместо кнопки и кастомного списка рисуется нативный `<select>`. Тап открывает системный список - колесо на iOS, диалог на Android.

Нативный список показывает только текст `label`, группы (`<optgroup>`) и недоступные опции. Если опции рисуются через `#option` или `optionComponent` (например, пользователь с аватаркой), выключите нативный режим: `:native-on-mobile="false"`.


## API

- `v-model` - выбранное значение; по умолчанию `null`.
- `v-model:open` - состояние списка, необязательно.
- `optionList` - опции и группы.
- `placeholder` - текст, пока ничего не выбрано.
- `nativeOnMobile` - нативный `<select>` на сенсорных устройствах.
- `name`, `form` - имя поля и id связанной формы; в обоих режимах значение отправляет нативный `<select>`.
- `id` - id кнопки (или нативного `<select>`), для `<label for>`.
- `size`: `s`, `m`, `xl`.
- `disabled`, `required`, `error`.
- `allowEmpty` (по умолчанию `false`) - добавить допустимую пустую опцию.
- `emptyOptionValue` (по умолчанию `null`), `emptyOptionLabel` (по умолчанию `---`) - значение и подпись пустой опции.
- `clearLabel` (по умолчанию `Clear selection`) - доступное название кнопки очистки.
- `density`: `default` или `compact` - плотность строк списка.
- `emptyText` - текст пустого списка.
- `optionComponent` - компонент для содержимого опции.
- `isValueEqual`, `getOptionKey`, `getGroupKey`, `serializeValue`.
- `dropdownClass`, `placement`, `offset`, `teleportTo`.

Слоты: `value({ value, option })`, `option({ option, selected, active, disabled, group })`, `group-label({ group, index })`, `empty`.

Методы (через `ref`): `open()`, `close()`, `focus()`.


## Empty selection and required

| Настройки | Поведение |
| --- | --- |
| `required=false` | Можно оставить поле пустым. После выбора доступна кнопка очистки. |
| `required=true`, `allowEmpty=false` | Для отправки формы нужно выбрать обычную опцию. Кнопки очистки нет. |
| `required=true`, `allowEmpty=true` | Можно выбрать обычную опцию или отдельный пункт с `emptyOptionLabel`. Оба варианта допустимы. |

Очистка записывает `emptyOptionValue`. При `allowEmpty=true` это значение отображается как пустая опция; иначе показывается placeholder. `allowEmpty` работает и для необязательного поля.

Значение `emptyOptionValue` зарезервировано: совпадающие с ним опции из `optionList` заменяются созданной виджетом пустой опцией либо исключаются, если `allowEmpty=false`. Опции с `null` / `undefined` также исключаются из обычного списка. Начальное значение задаёт форма через `v-model`; отдельного состояния "ещё не выбирали" у виджета нет. Если начальное значение совпадает с разрешённой пустой опцией, она сразу выбрана и поле валидно.


## Forms

В обоих режимах в DOM остаётся один `<select>` с `name`, `form`, `disabled` и `required`. В кастомном режиме он визуально скрыт и исключён из клавиатурной навигации. При невалидном поле браузер останавливает отправку, виджет показывает сообщение и переводит фокус на триггер. В нативном режиме сообщение показывает браузер.

Если выбранная опция становится недоступной, обязательное поле блокирует отправку формы. Значение и подпись сохраняются, поэтому поле снова проходит проверку, если опция становится доступной.

`serializeValue` преобразует значение для отправки: `null` / `undefined` в пустую строку, объекты в JSON, остальное в строку. Необязательное поле без выбора отправляет сериализованный `emptyOptionValue`. Недоступное поле не отправляется. Пока опция загружается, поле показывает текстовое представление значения модели, включая содержимое объекта. Проверка обязательности проходит, когда опция появляется в списке.

`form.reset()` восстанавливает значение, переданное при монтировании, и закрывает список. Форма может отменить стандартный reset и самостоятельно присвоить модели нужное значение.


## Value comparison

По умолчанию сравнение соответствует `v-model` нативного `<select>` во Vue: `1` и `'1'` совпадают, массивы и обычные объекты сравниваются по содержимому, даты по времени. Циклические объекты не поддерживаются. Для строгого сравнения передайте `:is-value-equal="Object.is"`, для сравнения объектов по id - свою функцию.

Одна функция используется для поиска выбранной опции, её выделения и навигации. `serializeValue` отвечает только за отправку формы и не участвует в сравнении.
