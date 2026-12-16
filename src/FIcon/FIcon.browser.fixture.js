import { createApp } from 'vue/dist/vue.esm-bundler.js';
import { installStorybookToast } from '@storybook-internals/toast.js';

import FIcon from './index.vue';
import '../styles/components.tailwind.css';
import { Default, Diversity, Scheme, Sizes } from './FIcon.stories.js';


window.mountIconStory = (name, target = '#app', overrides = {}) => {
	const story = { Default, Diversity, Scheme, Sizes }[name];
	const args = { ...story.args, ...overrides };
	const app = createApp(story.render?.(args, { argTypes: story.argTypes }) ?? FIcon, args);
	app.use(installStorybookToast);
	app.mount(target);
};
