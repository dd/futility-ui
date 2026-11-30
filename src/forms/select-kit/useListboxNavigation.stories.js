import { useId } from 'vue';

import FSelectOptions from './FSelectOptions.vue';
import { useListboxNavigation } from './useListboxNavigation.js';

export default { title: 'Internal/Select kit/Parts/useListboxNavigation' };

export const Keyboard = {
	render: () => ({
		components: { FSelectOptions },
		setup() {
			const options = [
				{ value: 'design', label: 'Design' },
				{ value: 'development', label: 'Development', disabled: true },
				{ value: 'support', label: 'Support' },
			];
			const { highlightedIndex, highlightedOption, handleKeydown, reset } = useListboxNavigation(options);
			return { options, highlightedIndex, highlightedOption, handleKeydown, reset, id: useId() };
		},
		template: `
			<div style="max-width: 22rem">
				<p>Перейдите в список клавишей Tab. Попробуйте стрелки, Home, End и поиск по первым буквам.</p>
				<FSelectOptions :id="id" aria-label="Отдел" tabindex="0" :option-list="options"
					:highlighted-index="highlightedIndex" @keydown="handleKeydown" @pointer-interaction="reset" />
				<output>highlightedIndex: {{ highlightedIndex }} · {{ highlightedOption?.label ?? 'Без подсветки' }}</output>
			</div>
		`,
	}),
};
