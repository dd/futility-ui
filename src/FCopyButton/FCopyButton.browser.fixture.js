import { createApp, h } from 'vue';
import FCopyButton from './index.vue';
import '../styles/components.tailwind.css';

window.mountCopyButton = (props, label) => {
	window.copyEvents = [];
	window.formSubmissions = 0;
	createApp({
		render: () => h('form', {
			onSubmit: event => {
				event.preventDefault();
				window.formSubmissions++;
			},
		}, [
			h(FCopyButton, {
				...props,
				onCopied: text => window.copyEvents.push({ text }),
				onError: error => window.copyEvents.push({ error: error.name }),
			}, label ? () => label : undefined),
		]),
	}).mount('#app');
};
