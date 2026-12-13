<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import previewStyles from './typography-preview.css?inline';

const props = defineProps({
	title: { type: String, required: true },
	markup: { type: String, required: true },
	scheme: { type: String, default: 'light' },
});

// The iframe keeps the article's element styles independent of the Storybook canvas.
// The transparent canvas lets Storybook supply its standard background.
const documentHtml = computed(() => `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>Typography preview</title>
	<style>${previewStyles}</style>
</head>
<body>
	<main>
		${props.markup}
	</main>
</body>
</html>`);

const frame = ref(null);
let observer;

function applyScheme() {
	const root = frame.value?.contentDocument?.documentElement;
	if (root) root.style.colorScheme = props.scheme === 'dark' ? 'only dark' : 'only light';
}

function onFrameLoad() {
	applyScheme();
	observer?.disconnect();
	const body = frame.value?.contentDocument?.body;
	if (!body) return;
	observer = new ResizeObserver(() => {
		frame.value.style.height = `${body.offsetHeight}px`;
	});
	observer.observe(body);
}

watch(() => props.scheme, applyScheme);
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
	<iframe
		ref="frame"
		class="sbfui-typography-frame"
		:title="title"
		:srcdoc="documentHtml"
		:style="{ colorScheme: scheme }"
		sandbox="allow-same-origin allow-top-navigation-by-user-activation"
		@load="onFrameLoad"
	/>
</template>

<style scoped>
.sbfui-typography-frame {
	display: block;
	width: 100%;
	border: 0;
}
</style>

<style>
@media (max-width: 48rem) {
	.sbfui-typography-comparison.sbpst-row {
		flex-direction: column;
	}

	.sbfui-typography-comparison.sbpst-row > :is(.sbpst-light, .sbpst-dark) {
		width: 100%;
		max-width: 100%;
	}
}
</style>
