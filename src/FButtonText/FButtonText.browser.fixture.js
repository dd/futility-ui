import { createApp, h, nextTick, ref } from 'vue';
import FIcon from '../FIcon/index.vue';
import FButtonText from './index.vue';
import '../styles/components.tailwind.css';

const mount = render => createApp({ render }).mount('#app');

window.mountButtonTextLink = () => {
	const active = ref(false);
	window.enableLink = () => { active.value = true; return nextTick(); };
	window.linkClicks = 0;
	mount(() => h(FButtonText, {
		disabled: !active.value,
		type: 'a',
		href: '#destination',
		onClick: () => { window.linkClicks++; },
	}, () => 'Disabled text'));
};

window.mountButtonTextInParagraph = ({ type = 'button', withIcon = false, width = '240px' } = {}) => {
	mount(() => h('p', { style: { width, font: '16px/26px monospace' } }, [
		h('span', 'A sentence prefix '),
		h(FButtonText, { type, ...(type === 'a' ? { href: '#destination' } : {}) }, () => [
			withIcon ? 'Open order ' : 'Open order details',
			withIcon ? h(FIcon, { name: 'copy_outline' }) : null,
		]),
		' suffix',
	]));
};
