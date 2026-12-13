# FMpTree

Use `FMpTree` to edit a hierarchy stored as a flat list of nodes with materialized paths. Move a branch with all its descendants, customize rows or drop objects from an external list onto existing nodes.

Your application owns `items`. The `move` event proposes a new order and depths. Apply the proposal immediately or save the move and reload the tree from the server. The component preserves the original `path` values.


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import FMpTree from 'futility-ui/FMpTree';
import 'futility-ui/styles/components.css';

const nodes = ref([
	{ id: 1, path: '0001', depth: 1, label: 'Solar System' },
	{ id: 2, path: '00010001', depth: 2, label: 'Earth' },
	{ id: 3, path: '000100010001', depth: 3, label: 'Moon' },
	{ id: 4, path: '00010002', depth: 2, label: 'Mars' },
	{ id: 5, path: '000100020001', depth: 3, label: 'Phobos' },
	{ id: 6, path: '000100020002', depth: 3, label: 'Deimos' },
]);
</script>

<template>
	<FMpTree :items="nodes" @move="nodes = $event.items" />
</template>
```
