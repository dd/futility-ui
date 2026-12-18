# FMultiSelect

Multiple selection from a flat or grouped list. `v-model` holds an array of values in selection order.


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import { FMultiSelect } from 'futility-ui/forms';

const departments = ref(['design']);
const options = [
	{ value: 'design', label: 'Design' },
	{ key: 'engineering', label: 'Engineering', options: [
		{ value: 'frontend', label: 'Frontend' },
		{ value: 'backend', label: 'Backend', disabled: true },
	] },
];
</script>

<template>
	<label for="departments">Departments</label>
	<FMultiSelect id="departments" v-model="departments" name="departments"
		:option-list="options" placeholder="Choose departments" selected-first />
</template>
```
