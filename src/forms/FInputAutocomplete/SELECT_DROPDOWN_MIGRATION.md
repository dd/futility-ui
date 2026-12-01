# FInputAutocomplete shared dropdown migration

`FInputAutocomplete` теперь редактирует свободную строку и предлагает подсказки. Формы, где модель хранит ID выбранной опции, переходят на `FSelectCombo`. Встроенный виджет `autocomplete` в `FGenericForm` переносится отдельной задачей.

При переносе сохраните `requestHandler`, `requestCurrentHandler` и подписи поля и поиска, проверьте слот `option-label`, событие `update:option`, связь формы с полем и отправляемое значение. Порядок работ описан в [плане select-kit](../../select-kit/TODO.md).
