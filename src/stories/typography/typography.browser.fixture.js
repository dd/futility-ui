import { createApp, h, ref } from 'vue';
import TypographyPreview from './TypographyPreview.vue';
import article from './article.html?raw';
import blocks from './blocks.html?raw';
import tables from './tables.html?raw';
import './typography.browser.fixture.css';

const scheme = ref('light');
const samples = { article, blocks, tables };

window.setTypographyScheme = value => {
	document.documentElement.style.colorScheme = value;
	scheme.value = value;
};

window.mountTypographyPreview = (sample = 'article') => {
	const markup = samples[sample];
	createApp({
		render: () => h(TypographyPreview, { scheme: scheme.value, title: 'Typography preview', markup }),
	}).mount('#typography-preview');
};
