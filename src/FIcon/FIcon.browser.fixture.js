import { createApp } from 'vue/dist/vue.esm-bundler.js';
import { installStorybookToast } from '@storybook-internals/toast.js';

import { Diversity, Scheme } from './FIcon.stories.js';


window.mountIconStory = (name, target = '#app') => {
	const story = { Diversity, Scheme }[name];
	const app = createApp(story.render(story.args, { argTypes: story.argTypes }), story.args);
	app.use(installStorybookToast);
	app.mount(target);
};
