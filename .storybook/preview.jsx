import React from 'react';
import { setup } from '@storybook/vue3-vite';
import Toast, { TYPE } from 'vue-toastification';
import { createVfm, ModalsContainer } from 'vue-final-modal';
import { Title, Primary, Controls, Stories, Description, Subtitle } from '@storybook/addon-docs/blocks';

import './styles.css';


setup((app) => {
	app.use(createVfm());
	app.use(Toast, {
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
});


/** @type { import('@storybook/vue3-vite').Preview } */
const preview = {
	decorators: [
		(story) => ({
			components: { story, ModalsContainer },
			template: '<story /><ModalsContainer />',
		}),
	],
	parameters: {
		backgrounds: { disabled: true },
		previewSchemeToggler: {
			darkColor: 'var(--pst-dark-color)',
			lightColor: 'var(--pst-light-color)',
			darkBackground: 'var(--pst-dark-bg)',
			lightBackground: 'var(--pst-light-bg)',
		},
		options: {
			storySort: (a, b) => {
				if (a.title === b.title) {
					const appearanceStories = ['States', 'Sizes', 'Scheme (Light/Dark)'];
					const rank = entry => entry.type === 'docs' ? -2 : appearanceStories.indexOf(entry.name);
					return rank(a) - rank(b);
				}

				// Keep the existing navigation order when comparing different component titles.
				let order = [
					'Introduction',
					'Contributing',
					'*',
					'FHeader',
					[
						'FHeaderNav',
						'Mobile Menu',
					],
					'FModal',
					[
						'Docs',
						'Default',
						'useFModal',
						'Layouts',
						[
							'FMLayoutDefault',
							'FMLayoutForm',
							'FMLayoutDialog',
						],
					],
					'FTabs',
					[
						'FTabContainer',
						'FTab',
					],
					'Forms',
					[
						'*',
						'FRadioButton',
						'FCheckbox',
						'FSwitch',
						'Select',
						[
							'FSelect',
							'FMultiSelect',
							'FSelectCombo',
							'FMultiSelectCombo',
							'Request Handlers',
							['Overview', 'Local', 'REST'],
						],
						'FTagInput',
						[
							'*',
							'Chip',
						],
						'FControlLabel',
						'FFormRow',
						'FGenericForm',
					],
					'Internal',
					[
						'Select kit',
						[
							'Overview',
							'Contracts',
							'Parts',
							[
								'Reference',
								'FSelectLabel',
								'FSelectArrow',
								'FSelectClear',
								'FSelectOption',
								'FSelectOptions',
								'FSelectDropdown',
								'*',
							],
							'FSelect',
							'*',
						],
						'*',
					],
				];
				const titles = [a.title, b.title].map(title => title.trim().split(/\s*\/\s*/));
				for (let depth = 0; depth < Math.max(titles[0].length, titles[1].length); depth++) {
					const [left, right] = titles.map(title => title[depth]);
					if (left === undefined || right === undefined) return left === undefined ? -1 : 1;

					const wildcard = order.indexOf('*');
					const position = name => {
						const index = order.indexOf(name);
						return index >= 0 ? index : wildcard >= 0 ? wildcard : order.length;
					};
					if (left !== right) return position(left) - position(right);

					const children = order[position(left) + 1];
					order = Array.isArray(children) ? children : [];
				}
				return 0;
			},
		},
		docs: {
			toc: { headingSelector: 'h2, h3' },
			page: () => (
				<>
					<Title />
					<Subtitle />
					<Description />
					<Primary />
					<Controls />
					<Stories includePrimary={false} title={null} />
				</>
			),
		},
	},
};

export default preview;
