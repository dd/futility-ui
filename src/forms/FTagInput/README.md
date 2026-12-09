# FTagInput

Поле для редактирования тегов. Выбранные теги отображаются чипами, а `v-model` хранит массив значений в порядке добавления. Новый тег по умолчанию сохраняется как строка. При выборе варианта из списка в модель попадает его `value`, например ID.

```vue
<script setup>
import { ref } from 'vue';
import { FTagInput } from 'futility-ui';

const tags = ref(['Cicada']);
</script>

<template>
	<label for="insects">Насекомые</label>
	<FTagInput v-model="tags" id="insects" name="insects" :max="5" />
</template>
```
