<script setup>
import { useId } from 'vue';

const id = useId();
</script>

<template>
	<div class="sbpst-scheme_preview sbpst-row">
		<div v-for="scheme in ['light', 'dark']" :key="scheme" :class="'sbpst-' + scheme">
			<Teleport to="body">
				<div :id="id + '-' + scheme" :style="{ colorScheme: 'only ' + scheme }" />
			</Teleport>
			<slot :teleport-to="'#' + id + '-' + scheme" />
		</div>
	</div>
</template>
