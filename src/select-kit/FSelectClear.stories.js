import { ref } from 'vue';
import FSelectClear from './FSelectClear.vue';
import FSelectArrow from './FSelectArrow.vue';

export default {
	title: 'Internal/Select kit/Parts/FSelectClear',
	component: FSelectClear,
	argTypes: {
		clear: {
			description: 'Emits the original click event when the button is pressed.',
			control: false,
			table: { category: 'events', type: { summary: '(event: MouseEvent)' } },
		},
	},
	args: { label: 'Clear selection', disabled: false },
	decorators: [() => ({ template: '<div style="position: relative; width: 40px; height: 40px"><story /></div>' })],
};

export const Default = {};
export const Disabled = { args: { disabled: true } };

export const WithArrow = {
	render: (args) => ({
		components: { FSelectClear, FSelectArrow },
		setup() { return { args, selected: ref(true) }; },
		template: `
			<div class="fui-select fui-select-size-m" style="width: 240px">
				<button class="fui-select-select" type="button" @click="selected = true">
					{{ selected ? 'Design' : 'Select Design' }}
				</button>
				<FSelectArrow />
				<FSelectClear v-if="selected" v-bind="args" @clear="selected = false" />
			</div>
		`,
	}),
};
