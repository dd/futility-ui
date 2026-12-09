import { h } from 'vue';
import { fieldStates, makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { storyDescription } from '@/sb.stuff.js';

export function makeSelectAppearanceStories(Component, { sizes, heights, empty, sample }) {
	const omit = ['open', 'style'];
	const args = { nativeOnMobile: false };
	const parameters = (description, ...controlled) => ({
		...storyDescription(description),
		controls: { exclude: ['modelValue', ...omit, ...controlled] },
	});

	return makeAppearanceStories(Component, {
		States: {
			...fieldStates({ empty, filled: sample }),
			model: 'modelValue',
			omit,
			widths: ['5rem', undefined, undefined],
			renderCell: ({ props, row, column }) => h(Component, { ...props, 'aria-label': row.label + ', ' + column.label }),
			story: { args, parameters: parameters(
				'Regular field and field with an error, with and without a selected value. The bottom two rows show the same variants for the disabled field.',
				'disabled', 'error',
			) },
		},
		Sizes: {
			sizes: sizes.map(size => ({ size, height: heights[size], initial: empty, props: { 'aria-label': 'Size ' + size } })),
			model: 'modelValue',
			omit,
			widths: ['3rem', '2rem', undefined],
			story: { args, parameters: parameters('Comparison of sizes s, m and xl. The field height in pixels is shown on the left.', 'size') },
		},
		Scheme: {
			rows: [false, true].map(disabled => [{ initial: empty, props: ({ args, scheme }) => ({
				disabled,
				'aria-label': scheme + (disabled ? ' scheme, disabled' : ' scheme'),
				dropdownClass: [args.dropdownClass, 'sbfui-select-panel-' + scheme],
			}) }]),
			model: 'modelValue',
			omit,
			story: { args, parameters: parameters(
				'Light theme on the left, dark on the right. In each theme you can open the active select and compare the field and list styling. The bottom field is disabled.',
				'disabled',
			) },
		},
	});
}
