import { createApp, h, nextTick, ref } from 'vue';
import FSelectDropdown from './FSelectDropdown.vue';
import { useListboxNavigation } from './useListboxNavigation.js';

window.mountDropdown = async () => {
	const app = createApp({
		setup() {
			const options = [
				{ value: 'b', label: 'Beta', locked: true },
				{ value: 'a', label: 'Alpha' },
			];
			const isOptionDisabled = option => Boolean(option.locked);
			const { highlightedIndex, handleKeydown } = useListboxNavigation(options, { isOptionDisabled });
			const selected = ref(null);
			const select = (option) => { selected.value = option.value; };
			window.getValue = () => selected.value;
			return () => h(FSelectDropdown, {
				open: true,
				optionList: [{ label: 'Departments', options: [options[0]] }, options[1]],
				isOptionDisabled,
				highlightedIndex: highlightedIndex.value,
				onSelect: select,
				onKeydown: event => handleKeydown(event, { onSelect: select }),
			}, { trigger: () => h('button', { type: 'button' }, 'Departments') });
		},
	});
	app.mount('#app');
	await nextTick();
};
