import { createApp } from 'vue/dist/vue.esm-bundler.js';
import Toast, { useToast } from 'vue-toastification';
import 'vue-toastification/dist/index.css';
import '../../styles/vue-toastification.tailwind.css';


window.mountToastTheme = scheme => {
	document.documentElement.style.colorScheme = scheme;
	createApp({
		setup() {
			window.makeToast = useToast();
		},
		template: '<div></div>',
	})
		.use(Toast, { position: 'bottom-left', toastClassName: 'fui-toast' })
		.mount('#app');
};
