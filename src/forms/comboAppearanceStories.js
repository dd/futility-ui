import { h } from 'vue';
import { fieldStates, makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { SIZE_CHOICES } from '@/select-kit/constants.js';
import { storyDescription } from '@/sb.stuff.js';

const HEIGHTS = { s: '37px', m: '42px', xl: '52px' };
const OMIT = ['query', 'open', 'style'];
const parameters = (description, controlled) => ({
	...storyDescription(description),
	controls: { exclude: ['modelValue', ...OMIT, ...controlled] },
});

export function makeComboAppearanceStories(Component, empty, sample) {
	return makeAppearanceStories(Component, {
		States: {
			...fieldStates({ empty, filled: sample, wrapLastLabel: true }),
			model: 'modelValue',
			omit: OMIT,
			renderCell: ({ props, row, column }) => h(Component, {
				...props,
				'aria-label': [row.label, row.labelSuffix].filter(Boolean).join(' ') + ', ' + column.label,
			}),
			story: {
				parameters: parameters('Empty and filled field, with and without an error. The bottom two rows show the disabled field.', ['disabled', 'error']),
			},
		},
		Sizes: {
			sizes: SIZE_CHOICES.map(size => ({ size, height: HEIGHTS[size], initial: empty, props: { 'aria-label': 'Size ' + size } })),
			model: 'modelValue',
			omit: OMIT,
			table: { style: 'width: 100%' },
			widths: [undefined, undefined, '100%'],
			story: {
				parameters: parameters('Sizes s, m and xl. The field height is shown on the left.', ['size']),
			},
		},
		Scheme: {
			rows: [
				[{ initial: sample, props: ({ scheme }) => ({
					disabled: false,
					'aria-label': scheme + ' scheme',
					dropdownClass: ['sbfui-select-panel', 'sbfui-select-panel-' + scheme],
				}) }],
				[{ initial: sample, props: ({ scheme }) => ({ disabled: true, 'aria-label': scheme + ' scheme, disabled' }) }],
			],
			model: 'modelValue',
			omit: OMIT,
			story: {
				parameters: parameters('Light theme on the left, dark on the right. Open the list in each column to compare the panel styling.', ['disabled']),
			},
		},
	});
}
