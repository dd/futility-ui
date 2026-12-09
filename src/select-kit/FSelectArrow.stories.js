import FSelectArrow from './FSelectArrow.vue';

export default {
	title: 'Internal/Select kit/Parts/FSelectArrow',
	component: FSelectArrow,
	args: { open: false },
	argTypes: { open: { control: 'boolean' } },
	decorators: [() => ({
		template: '<div class="fui-select fui-select-size-m" style="width: 4rem; height: 2.5rem"><story /></div>',
	})],
};

export const Default = {};
