# FInputAutocomplete shared dropdown migration

`FInputAutocomplete` теперь редактирует свободную строку и предлагает подсказки. Формы, где модель хранит ID выбранной опции, переходят на `FSelectCombo`. В метаданных `FGenericForm` замените `type: "autocomplete"` на `type: "select_combo"`. Для свободного ввода с подсказками используйте `input_autocomplete`.

При переносе сохраните `requestHandler`, `requestCurrentHandler` и подписи поля и поиска, проверьте слот `option-label`, событие `update:option`, связь формы с полем и отправляемое значение. Типы и параметры метаданных описаны в [документации FGenericForm](../FGenericForm/README.md#selects-and-autocomplete).
