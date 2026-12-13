import { createApp, h, nextTick, ref } from 'vue';
import FTooltip from '/src/FTooltip/index.vue';
const open = ref(true);
const mode = ref('manual');
const delay = ref(0);
let shows = 0;
const replacement = ref(false);
const app = createApp({
	render: () => h(FTooltip, {
		open: open.value,
		openOn: mode.value,
		delay: delay.value,
		text: 'Tooltip',
		onShow: () => { shows++; },
		'onUpdate:open': value => { open.value = value; },
	}, {
		default: () => h('button', {
			key: replacement.value,
			'aria-describedby': replacement.value ? 'details' : 'help  details',
		}, replacement.value ? 'Replacement' : 'Trigger'),
	}),
});
window.mountTooltip = (options = {}) => {
	open.value = options.open ?? true;
	mode.value = options.mode ?? 'manual';
	delay.value = options.delay ?? 0;
	app.mount('#app');
};
window.setTooltipMode = value => { mode.value = value; return nextTick(); };
window.tooltipShows = () => shows;
window.replaceTrigger = () => { replacement.value = true; return nextTick(); };
window.closeTooltip = () => { open.value = false; return nextTick(); };
window.unmountTooltip = () => app.unmount();
