import { createApp, h } from 'vue';
import FMLayoutForm from './FMLayoutForm.vue';
import './style.tailwind.css';

let app;

window.mountModalForm = (size, title) => {
	app?.unmount();
	app = createApp({ render: () => h(FMLayoutForm, { size, title }) });
	app.mount('#app');
};
