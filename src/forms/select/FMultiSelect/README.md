# FMultiSelect

Множественный выбор из плоского или сгруппированного списка. `v-model` содержит массив значений в порядке выбора.

```vue
<script setup>
import { ref } from 'vue';
import { FMultiSelect } from 'futility-ui';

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
	<label for="departments">Отделы</label>
	<FMultiSelect id="departments" v-model="departments" name="departments"
		:option-list="options" placeholder="Выберите отделы" selected-first />
</template>
```
