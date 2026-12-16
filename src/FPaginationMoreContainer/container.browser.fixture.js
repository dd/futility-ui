import { createApp, h, ref } from 'vue';
import FPaginationMore from '../FPaginationMore/index.vue';
import FPaginationMoreContainer from './index.vue';
import '../styles/components.tailwind.css';

const loadedPages = ref([3, 6, 7]);
const loadingPages = ref([]);
const disabled = ref(false);
const size = ref(undefined);
const requests = [];
const inTable = ref(false);

createApp({
	render() {
		const containerProps = {
			pageCount: 8,
			loadedPages: loadedPages.value,
			loadingPages: loadingPages.value,
			disabled: disabled.value,
			size: size.value,
			onLoadPage: payload => {
				requests.push(payload);
				loadingPages.value = [...loadingPages.value, payload.page];
			},
		};
		if (inTable.value) {
			return h('table', { 'aria-label': 'Results' }, [
				h('tbody', [h(FPaginationMoreContainer, containerProps, {
					page: ({ page }) => h('tr', [h('td', `Page ${page}`)]),
					control: ({ label, buttonProps }) => h('tr', [h('td', [
						h(FPaginationMore, buttonProps, () => label),
					])]),
				})]),
			]);
		}
		return h(FPaginationMoreContainer, containerProps, {
			page: ({ page }) => h('p', `Page ${page}`),
		});
	},
}).mount('#app');

window.incrementalFixture = options => {
	if (options.inTable) inTable.value = true;
	if (Object.hasOwn(options, 'disabled')) disabled.value = options.disabled;
	if (Object.hasOwn(options, 'size')) size.value = options.size;
	if (options.completed) {
		loadedPages.value = [...loadedPages.value, options.completed];
		loadingPages.value = loadingPages.value.filter(page => page !== options.completed);
	}
	return requests;
};
