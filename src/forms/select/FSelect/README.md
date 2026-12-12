# FSelect

Single selection from a list of options. Supports groups, keyboard navigation and custom row rendering. For single selection with a search field, use [FSelectCombo](?path=/docs/forms-select-fselectcombo--docs).


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import FSelect from 'futility-ui/forms/select/FSelect';

const department = ref(null);
const options = [
	{ value: 'design', label: 'Design' },
	{ value: 'engineering', label: 'Engineering' },
];
</script>

<template>
	<FSelect v-model="department" name="department" aria-label="Department"
		:option-list="options" placeholder="Choose a department" />
</template>
```
