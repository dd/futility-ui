# FSelectCombo

Одиночный выбор из списка с поиском. `v-model` хранит значение опции, а `v-model:query` хранит текст поиска, пока список открыт. Для свободного ввода используйте [FInputAutocomplete](?path=/docs/forms-finputautocomplete--docs).

```vue
<FSelectCombo
	v-model="cityId"
	name="city"
	:request-handler="searchCities"
	:request-current-handler="resolveCity"
	placeholder-label="Выберите город"
	placeholder-filter="Найти город"
	required
/>
```
