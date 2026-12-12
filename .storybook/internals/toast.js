import { createToastInterface, toastInjectionKey, TYPE } from 'vue-toastification';


const toast = createToastInterface({
	position: 'bottom-left',
	newestOnTop: false,
	maxToasts: 10,
	toastClassName: 'dashboard-toast',
	toastDefaults: {
		[TYPE.ERROR]: {
			timeout: 15000,
		},
	},
});

/** Share one toast container across the Vue apps on a Storybook preview page. */
export function installStorybookToast(app) {
	app.provide(toastInjectionKey, toast);
}
