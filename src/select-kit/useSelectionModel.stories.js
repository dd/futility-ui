import { ref } from 'vue';

import FButton from '@/FButton';
import { useSelectionModel } from './useSelectionModel.js';


const OPTIONS = [
	{ value: 'design', label: 'Design' },
	{ value: 'development', label: 'Development' },
	{ value: 'support', label: 'Support' },
];

const renderSelection = (multiple) => () => ({
	components: { FButton },
	setup() {
		const model = ref(multiple ? [] : null);
		const { select, toggle, clear, isSelected, selectedValues, selectedOptions } =
			useSelectionModel(model, { optionList: OPTIONS, multiple });

		return {
			model,
			options: OPTIONS,
			choose: multiple ? toggle : select,
			clear,
			isSelected,
			selectedValues,
			selectedOptions,
		};
	},
	template: `
		<div>
			<div role="group" aria-label="Departments" style="display: flex; flex-wrap: wrap; gap: 8px">
				<FButton
					v-for="option in options"
					:key="option.value"
					size="s"
					:design="isSelected(option) ? 'normal' : 'outline'"
					:aria-pressed="isSelected(option)"
					@click="choose(option)"
				>{{ option.label }}</FButton>
				<FButton size="s" design="transparent" :disabled="!selectedValues.length" @click="clear">
					Clear
				</FButton>
			</div>
			<dl aria-live="polite" style="display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin-top: 16px">
				<dt><code>model</code></dt>
				<dd><code>{{ JSON.stringify(model) }}</code></dd>
				<dt><code>selectedValues</code></dt>
				<dd><code>{{ JSON.stringify(selectedValues) }}</code></dd>
				<dt>Labels from <code>selectedOptions</code></dt>
				<dd>{{ selectedOptions.map(option => option.label).join(', ') || 'Empty' }}</dd>
			</dl>
		</div>
	`,
});

export default {
	title: 'Internal/Select kit/Parts/useSelectionModel',
	parameters: { docs: { toc: true } },
};

export const Single = {
	name: 'Single selection',
	render: renderSelection(false),
};

export const Multiple = {
	name: 'Multiple selection',
	render: renderSelection(true),
};
