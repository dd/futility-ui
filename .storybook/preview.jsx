import React from 'react';
import { setup } from '@storybook/vue3-vite';
import { createVfm, ModalsContainer } from 'vue-final-modal';
import { Title, Primary, Controls, Stories, Description, Subtitle } from '@storybook/addon-docs/blocks';

import { installStorybookToast } from './internals/toast.js';
import './styles.css';


let storyAppCount = 0;

setup((app) => {
	// Docs can mount several story apps in the same document.
	app.config.idPrefix = `sb-${++storyAppCount}`;
	app.use(createVfm());
	app.use(installStorybookToast);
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

				// Order sections and keep related pages together inside each component.
				let order = [
					'Getting Started',
					['Introduction', 'Usage', 'Contributing'],
					'Foundations',
					['Typography', 'FIcon'],
					'Basics',
					['FButton', 'FButtonText', 'FCopyButton', 'FLoader'],
					'Layout & Navigation',
					[
						'FStack',
						'FHeader',
						['FHeaderNav', 'Mobile menu'],
						'FTabs',
						['FTabsContainer', 'FTab'],
					],
					'Overlays',
					[
						'FDropdown',
						'FModal',
						['Layouts', ['FMLayoutDefault', 'FMLayoutForm', 'FMLayoutDialog']],
						'FTooltip',
					],
					'Data',
					[
						'Lists & Tables',
						['Table', 'FDataToolbar', 'FPaginationRow', 'FPaginationNumbered', 'FPaginationPrevNext', 'FPaginationMore', 'FPaginationMoreContainer'],
						'FBooleanFlag',
						'FMpTree',
					],
					'Forms',
					[
						'*',
						'FRadioButton',
						'FCheckbox',
						'FSwitch',
						'FFileSelect',
						'FFileSelectArea',
						'Select',
						[
							'FSelect',
							'FMultiSelect',
							'FSelectCombo',
							'FMultiSelectCombo',
							'Request Handlers',
							['Overview', 'Local', 'REST'],
						],
						'Tag Widgets',
						[
							'FChip',
							'FTagInput',
							['*', 'Chip'],
							'FTagPanel',
							['*', 'Chip'],
							'FTagFilter',
						],
						'Form Composition',
						[
							'FControlLabel',
							'FFormRow',
							'FGenericForm',
							['*', 'Widgets', ['*', 'Built-in', ['*', 'FNumberRangeWidget', 'FDateRangeWidget', 'FTagInputWidget', 'FTagPanelWidget', 'FTagFilterWidget']]],
						],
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
