# Select kit TODO


## Widget family

| Виджеты | Назначение |
| --- | --- |
| `FSelect`, `FMultiSelect` | Выбор из готового списка. Кнопка открывает список, который получает фокус для клавиатурной навигации. |
| `FSelectCombo`, `FMultiSelectCombo` | Выбор из результатов поиска. Фокус остаётся в поле ввода, а опции загружает переданный хендлер. |
| `FInputAutocomplete` | Свободный ввод текста с подсказками. Модель хранит текст поля. |
| `FTagInput` | Планируемое поле для редактирования тегов и создания новых значений. |


## Completed

- [x] Заменить нативную реализацию `FSelect` новой и перевести на неё виджет `select` в `FGenericForm`.
- [x] Реализовать одиночный и множественный поиск с выбором из списка. Оба Combo используют `FSelectComboControl` и общие пропсы из `comboProps.js`. Для загрузки списка они принимают `requestHandler`, для восстановления подписей выбранных значений - `requestCurrentHandler`.
- [x] Переделать [FInputAutocomplete](../forms/FInputAutocomplete/README.md) в текстовое поле с подсказками. Переиспользовать с Combo постраничную загрузку с отменой запросов, клавиатурную навигацию с `aria-activedescendant` и статусы загрузки и ошибки.
- [x] Подготовить [фабрики хендлеров](../forms/select/requestHandlers/Overview.mdx) для локального списка и REST API, включая постраничные ответы Django REST Framework.
- [x] Пересобрать документацию и сторисы пяти селектов. Показать загрузку первой и следующих страниц, ошибку и повтор запроса в `FSelectCombo`. Добавить в документацию обоих Combo ссылки на `FInputAutocomplete` для свободного ввода.
- [x] Пометить `searchable` как устаревший в черновиках [02-select](./docs/_drafts/02-select.mdx), [03-multiselect](./docs/_drafts/03-multiselect.mdx) и [Architecture](./docs/_drafts/Architecture.mdx).


## Pending

- [ ] Перевести встроенный виджет `autocomplete` в `FGenericForm` на `FSelectCombo`. Проверить сохранение ID в модели, восстановление начальной подписи, связь с меткой поля и передачу настроек из meta. [План миграции](../forms/FInputAutocomplete/SELECT_DROPDOWN_MIGRATION.md)
- [ ] Добавить сторисы `FMultiSelect` для действий в слотах `before-options` и `after-options`, а также для `valueFormatter`, `formatCount` и слота `indicator`.
- [ ] Сделать прокрутку списка опций отдельной от панели, чтобы действия в `before-options` и `after-options` оставались видимыми.
- [ ] Проверить, нужен ли отдельный способ включать стандартный индикатор опции в одиночном селекте.
- [ ] Упростить сброс подсветки при работе указателем. Сейчас `FSelectOptions` отправляет и `pointerInteraction`, и `update:highlightedIndex(-1)`.
- [ ] Реализовать [FTagInput](../forms/FTagInput/README.md). Определить формат значения при создании тега и переиспользовать загрузку и клавиатурную навигацию подсказок.
