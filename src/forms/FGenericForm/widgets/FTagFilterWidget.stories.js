import { computed, ref } from 'vue';
import PreviewData from '@storybook-internals/PreviewData.vue';
import FGenericForm from '../index.vue';
import FTagFilterWidget from './FTagFilterWidget.vue';

const meta = [{
	type: 'tag_filter',
	label: 'Order status',
	choices: [
		{ value: 'draft', label: 'Draft' },
		{ value: 'processing', label: 'Processing', color: 'blue' },
		{
			key: 'issues',
			label: 'Needs attention',
			color: 'red',
			options: [
				{ value: 'blocked', label: 'Blocked' },
				{ value: 'review', label: 'Awaiting review', color: 'yellow' },
			],
		},
	],
	fields: [
		{ fieldName: 'status_choice', default: [] },
		{ fieldName: 'status_action', default: false },
	],
}];

export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FTagFilterWidget',
	component: FTagFilterWidget,
};

export const OrderStatuses = {
	render: () => ({
		components: { FGenericForm, PreviewData },
		setup() {
			const model = ref({ status_choice: ['draft'], status_action: true });
			const query = computed(() => {
				const { status_choice, status_action } = model.value;
				return status_choice.length ? { status_choice, status_action } : {};
			});
			return { meta, model, query };
		},
		template: `
			<div class="sbfui-preview-columns">
				<div><FGenericForm v-model="model" :meta="meta" layout="one_column" /></div>
				<div>
					<p class="sbfui-label">API query parameters</p>
					<PreviewData :value="query" />
				</div>
			</div>
		`,
	}),
	parameters: {
		docs: { description: { story: 'The initial filter excludes Draft. Clear the selection, choose Blocked and Awaiting review, then switch to Only selected. Clearing all tags omits both query parameters.' } },
	},
};

export const Error = {
	render: () => ({
		components: { FGenericForm },
		setup() {
			const model = ref({ status_choice: ['draft'], status_action: true });
			const errors = { status_choice: 'Choose a different status.' };
			return { meta, model, errors };
		},
		template: '<FGenericForm v-model="model" :meta="meta" :errors="errors" layout="one_column" />',
	}),
	parameters: {
		docs: { description: { story: 'An error on either the selection or the filter mode highlights the entire panel and displays the error on the form row.' } },
	},
};
