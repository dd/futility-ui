import { createApp, h, nextTick, ref } from 'vue';
import FTooltip from '/src/FTooltip/index.vue';
const open = ref(true);
const replacement = ref(false);
const app = createApp({
	render: () => h(FTooltip, { open: open.value, openOn: 'manual', text: 'Tooltip' }, {
		default: () => h('button', {
			key: replacement.value,
			'aria-describedby': replacement.value ? 'details' : 'help  details',
		}, replacement.value ? 'Replacement' : 'Trigger'),
	}),
});
window.mountTooltip = () => app.mount('#app');
window.replaceTrigger = () => { replacement.value = true; return nextTick(); };
window.closeTooltip = () => { open.value = false; return nextTick(); };
window.unmountTooltip = () => app.unmount();
