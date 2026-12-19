import { createApp, h, ref } from 'vue';
import FButton from '@/FButton';
import FDataToolbar from './index.vue';
import '@/styles/components.tailwind.css';

let app;

window.mountToolbar = (initialProps, customActions = false) => {
	app?.unmount();
	const props = ref(initialProps);
	const search = ref(initialProps.search ?? '');
	const action = ref(initialProps.action ?? null);
	const events = [];
	window.toolbarState = () => ({ search: search.value, action: action.value, events });
	window.updateToolbar = next => { props.value = { ...props.value, ...next }; };

	app = createApp({
		render: () => h(FDataToolbar, {
			...props.value,
			search: search.value,
			action: action.value,
			'onUpdate:search': value => { search.value = value; },
			'onUpdate:action': value => { action.value = value; },
			onToggleFilters: () => { events.push(['filter']); },
			onRefresh: () => { events.push(['refresh']); },
			onSave: () => { events.push(['save']); },
			onExecute: value => { events.push(['execute', value]); },
		}, {
			controls: ({ size, disabled }) => h(FButton, { size, disabled }, () => 'Create'),
			menu: ({ close }) => h('button', { type: 'button', onClick: close }, 'Export history'),
			...(customActions ? { actions: ({ size }) => h(FButton, { size }, () => 'Custom action') } : {}),
		}),
	});
	app.mount('#app');
};
