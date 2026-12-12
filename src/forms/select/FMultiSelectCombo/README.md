# FMultiSelectCombo

Multiple selection from a list with search. `v-model` stores an array of values in selection order. While the field is open, the labels of the selected options, or their count, stay visible above the search row. For free-form text input, use [FInputAutocomplete](?path=/docs/forms-finputautocomplete--docs).


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import FMultiSelectCombo from 'futility-ui/forms/select/FMultiSelectCombo';
import { createLocalHandlers } from 'futility-ui/forms/select/requestHandlers';

const cityIds = ref([]);
const { requestHandler, requestCurrentHandler } = createLocalHandlers({
	multiple: true,
	options: [
		{ value: 'berlin', label: 'Berlin' },
		{ value: 'oslo', label: 'Oslo' },
	],
});
</script>

<template>
	<FMultiSelectCombo v-model="cityIds" name="cities" aria-label="Cities"
		:request-handler="requestHandler" :request-current-handler="requestCurrentHandler"
		placeholder-label="Choose cities" />
</template>
```
