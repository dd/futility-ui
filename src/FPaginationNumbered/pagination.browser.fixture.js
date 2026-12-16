import { createApp, h, reactive } from 'vue';
import FButton from '../FButton/index.vue';
import FPaginationNumbered from './index.vue';
import '../styles/components.tailwind.css';

const state = reactive({ page: 1, pageCount: 10, disabled: false, size: undefined });
const updates = [];

createApp({
	render: () => [
		h(FPaginationNumbered, {
			modelValue: state.page,
			pageCount: state.pageCount,
			disabled: state.disabled,
			size: state.size,
			'onUpdate:modelValue': page => {
				updates.push(page);
				state.page = page;
			},
		}),
		h(FButton, {}, () => 'Primary action'),
	],
}).mount('#app');

window.paginationFixture = options => {
	Object.assign(state, options);
	return updates;
};
