# FTagInput

A field for editing tags. Selected tags appear as chips, and `v-model` stores an array of values in the order they were added. New tags are stored as strings by default. When you choose an option from the list, the model stores its `value`, such as an ID.


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import { FTagInput } from 'futility-ui/forms';

const tags = ref(['Cicada']);
</script>

<template>
	<label for="insects">Insects</label>
	<FTagInput v-model="tags" id="insects" name="insects" :max="5" />
</template>
```
