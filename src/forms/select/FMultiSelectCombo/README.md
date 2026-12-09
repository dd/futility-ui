# FMultiSelectCombo

Multiple selection from a list with search. `v-model` stores an array of values in selection order. While the field is open, the labels of the selected options, or their count, stay visible above the search row. For free-form text input, use [FInputAutocomplete](?path=/docs/forms-finputautocomplete--docs).

```vue
<FMultiSelectCombo
	v-model="cityIds"
	name="cities"
	:request-handler="searchCities"
	:request-current-handler="resolveCities"
	placeholder-label="Choose cities"
	placeholder-filter="Find a city"
/>
```
