# FMultiSelectCombo

Множественный выбор из списка с поиском. `v-model` хранит массив значений в порядке выбора. Пока поле открыто, подписи выбранных опций или их количество видны над строкой поиска. Для свободного ввода строки используйте [FInputAutocomplete](?path=/docs/forms-finputautocomplete--docs).

```vue
<FMultiSelectCombo
	v-model="cityIds"
	name="cities"
	:request-handler="searchCities"
	:request-current-handler="resolveCities"
	placeholder-label="Выберите города"
	placeholder-filter="Найти город"
/>
```
