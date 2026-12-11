import { createApp } from 'vue/dist/vue.esm-bundler.js';
import Toast from 'vue-toastification';

import { Diversity, Scheme } from './FIcon.stories.js';


window.mountIconStory = name => {
	const story = { Diversity, Scheme }[name];
	const app = createApp(story.render(story.args, { argTypes: story.argTypes }), story.args);
	app.use(Toast);
	app.mount('#app');
};
