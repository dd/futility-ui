# Select kit TODO


## Семейство виджетов (решение от 2026-11-30)

Решили, что поиск не добавляем в `FSelectCustom` и `FMultiSelect`. У кнопочного селекта и у поля с поиском разные схемы фокуса (в списке и в `<input>` с `aria-activedescendant`), а нативный `<select>` на телефоне поиска не умеет.

| Виджет | Что это |
| --- | --- |
| `FSelect` (сейчас `FSelectCustom`), `FMultiSelect` | кнопка, список целиком |
| `FSelectCombo`, `FMultiSelectCombo` | поле поиска над списком; опции из массива (фильтр на клиенте) или из запросов; значение только из списка; без привязки к API |
| `FInputAutocomplete` | текстовое поле с подсказками; значение — свободная строка |
| `FTagInput` | теги, можно создавать новые значения |

- [ ] Вынести из `FInputAutocomplete` запросы (отмена, страницы, `hasNext`, подпись текущего значения) в общую композицию без смены поведения. Это фаза 3 из [заметки о миграции](../forms/FInputAutocomplete/SELECT_DROPDOWN_MIGRATION.md), она идёт первой.
- [ ] Собрать `FSelectCombo` на ките с теми же пропсами, что у нынешнего `FInputAutocomplete` (`requestHandler`, `requestCurrentHandler`, `placeholder-label`, `placeholder-filter`, `createLocalHandlers`): миграция должна сводиться к переименованию. Заодно уходят проблемы старого виджета: `key` и `id` строк по `option.value`, `has-value` для `0` и `false`, `role="searchbox"` вместо `combobox`, `required` на `<input type="hidden">` (браузер его не проверяет), только примитивные значения.
- [ ] Только после этого превратить `FInputAutocomplete` в текстовое поле с подсказками: значение — строка, без `requestCurrentHandler` и скрытого поля. Это ломающее изменение (версия 0.x): записать в changelog, что прежнее поведение теперь у `FSelectCombo`.
- [ ] `FMultiSelectCombo` строить на той же композиции запросов. Заготовка ТЗ: [FMultiSelectCombo/README.md](../forms/FMultiSelectCombo/README.md) (бывший `FMultiAutocomplete`).
- [ ] Решить, как назвать деталь кита с полем ввода. В черновиках она `FSelectCombobox`, рядом с `FSelectCombo` имена легко перепутать. Предложение: `FSelectInput`.
- [x] Пометить в черновиках [02-select](./docs/_drafts/02-select.mdx), [03-multiselect](./docs/_drafts/03-multiselect.mdx) и [Architecture](./docs/_drafts/Architecture.mdx): проп `searchable` устарел. Сделано (пометки в начале файлов), сами тексты не переписаны.
- [ ] В README обоих `Combo`-виджетов первой строкой написать: значение выбирается только из списка, для свободного ввода есть `FInputAutocomplete`. Так же коротко пояснить, что `Combo` здесь не обычный выпадающий список, как в Qt или WinForms.

Для самого `FSelectCombo` в кит нужно добавить то, что уже есть в «Next widgets»: схему фокуса в `<input>`, отдельную прокрутку списка, статусы загрузки.


## Сторисы FMultiSelect

- [ ] Нет сторисов для `before-options` / `after-options` («Выбрать все», «Сбросить»), `valueFormatter`, `formatCount` и слота `indicator`. Первое важнее остальных: на нём же проявится пункт про отдельную прокрутку списка.


## Next widgets

- [ ] На сценариях множественного выбора проверить, нужен ли отдельный индикатор опции и как включать его независимо от режима выбора.
- [ ] При сборке второго виджета проверить, какие пропсы кита стоит описать в одном месте. Упростить сброс подсветки, который сейчас может идти через `pointerInteraction` и `update:highlightedIndex(-1)`.
- [ ] Для поиска оставить фокус в поле ввода и связать его с подсвеченной опцией через `aria-activedescendant`.
- [ ] Для панелей с поиском и действиями прокручивать список отдельно, чтобы `before-options` и `after-options` оставались видимыми.
- [ ] При добавлении загрузки опций описать статусы следующей страницы, ошибку и повтор запроса. [Черновики следующих сценариев](./docs/_drafts/)
