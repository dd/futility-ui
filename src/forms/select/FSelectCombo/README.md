# FSelectCombo

Single selection from a list with search. `v-model` stores the option value, and `v-model:query` stores the search text while the list is open. For free-form text input, use [FInputAutocomplete](?path=/docs/forms-finputautocomplete--docs).

```vue
<FSelectCombo
	v-model="cityId"
	name="city"
	:request-handler="searchCities"
	:request-current-handler="resolveCity"
	placeholder-label="Choose a city"
	placeholder-filter="Find a city"
	required
/>
```
