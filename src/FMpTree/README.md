# FMpTree

Use `FMpTree` to browse and edit a hierarchy stored as a flat list. A branch moves together with its descendants. The order and `depth` of the nodes define the hierarchy.

Your application owns `items`. The `move` event proposes a new order and depths. Apply the proposal immediately or save the move and reload the tree from the server. If items contain materialized paths, the proposal preserves those values.


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import FMpTree from 'futility-ui/FMpTree';
import 'futility-ui/styles/components.css';

const nodes = ref([
	{ id: 1, depth: 1, label: 'Solar System' },
	{ id: 2, depth: 2, label: 'Earth' },
	{ id: 3, depth: 3, label: 'Moon' },
	{ id: 4, depth: 2, label: 'Mars' },
]);
</script>

<template>
	<FMpTree :items="nodes" aria-label="Solar System editor" @move="nodes = $event.items" />
</template>
```
