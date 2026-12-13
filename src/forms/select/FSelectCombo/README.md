# FSelectCombo

Single selection from a list with search. `v-model` stores the option value, and `v-model:query` stores the search text while the list is open. For free-form text input, use [FInputAutocomplete](?path=/docs/forms-finputautocomplete--docs).


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import FSelectCombo from 'futility-ui/forms/select/FSelectCombo';
import { createLocalHandlers } from 'futility-ui/forms/select/requestHandlers';

const cityId = ref(null);
const { requestHandler, requestCurrentHandler } = createLocalHandlers({
	options: [
		{ value: 'berlin', label: 'Berlin' },
		{ value: 'oslo', label: 'Oslo' },
	],
});
</script>

<template>
	<FSelectCombo v-model="cityId" name="city" aria-label="City"
		:request-handler="requestHandler" :request-current-handler="requestCurrentHandler"
		placeholder-label="Choose a city" />
</template>
```
