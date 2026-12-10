<template>
	<FTernarySwitch v-if="nullable" :readonly="readonly" />
	<FBinarySwitch v-else :readonly="readonly" />
</template>

<script setup >
import { defineAsyncComponent } from 'vue';
import FBinarySwitch from './FBinarySwitch';
import FTernarySwitch from './FTernarySwitch';

defineOptions({ name: 'FSwitch' });

defineProps({
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
	/** Flag of whether the switch has a null state */
	nullable: Boolean,
});
</script>
