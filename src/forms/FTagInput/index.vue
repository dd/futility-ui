<template>
	<div
		ref="root"
		:class="[
			'fui-tag-input',
			`fui-tag-input-size-${size}`,
			attrs.class,
			{
				'has-error': error || message,
				'has-success': success && !error && !message,
				'is-disabled': disabled,
			}
		]"
		:style="attrs.style"
	>
		<div class="fui-tag-input-control" @click.self="activateInput">
			<div class="fui-tag-input-content" @click.self="activateInput">
				<FTagInputChip
					v-for="(option, index) in selectedOptions"
					:key="index"
					:label="getOptionText(option)"
					:icon="option.icon"
					:avatar="option.avatar"
					:icon-only="option.iconOnly === true"
					:color="CHIP_COLORS.includes(option.color) ? option.color : chipColor"
					:shape="CHIP_SHAPES.includes(option.shape) ? option.shape : chipShape"
					:size="size === 's' || size === 'm' ? 's' : 'l'"
					:active="index === activeTagIndex"
					:disabled="disabled"
					:removable="editable"
					:remove-tabindex="-1"
					@remove="removeTag(index)"
				>
					<template v-if="$slots['chip-icon']" #icon>
						<slot name="chip-icon" :option="option" :index="index" />
					</template>
				</FTagInputChip>
				<input
					:id="inputId"
					ref="input"
					v-model="query"
					v-bind="inputAttrs"
					class="fui-tag-input-input"
					type="text"
					role="combobox"
					aria-autocomplete="list"
					:autocomplete="attrs.autocomplete ?? 'off'"
					:disabled="disabled"
					:readonly="readonly || creating"
					:aria-busy="creating || undefined"
					:placeholder="values.length ? undefined : placeholder"
					:aria-expanded="panelOpen"
					:aria-controls="panelOpen ? listboxId : undefined"
					:aria-activedescendant="panelOpen && highlightedIndex >= 0 ? optionId(highlightedIndex) : undefined"
					:aria-required="required || undefined"
					:aria-invalid="error || !!message || undefined"
					:aria-describedby="[attrs['aria-describedby'], message && validationId].filter(Boolean).join(' ') || undefined"
					@focus="show"
					@click="show"
					@input="onInput"
					@blur="close"
					@keydown="onKeydown"
					@paste="onPaste"
				>
			</div>
			<FSelectClear
				v-if="clearable"
				class="fui-tag-input-clear"
				:label="clearLabel"
				:disabled="!canClear"
				@mousedown.prevent
				@clear="clear"
			/>
		</div>

		<select ref="formSelect" class="fui-tag-input-form" multiple tabindex="-1" aria-hidden="true"
			:name="name" :form="form" :disabled="disabled" :required="required && !readonly" @invalid="onInvalid">
			<option v-for="(value, index) in values" :key="index" :value="serializeValue(value)" selected />
		</select>
		<p v-if="message" :id="validationId" class="fui-tag-input-error" role="alert">{{ message }}</p>
		<span class="fui-tag-input-announcement" role="status">{{ announcement }}</span>

		<FSelectDropdown
			v-if="root"
			:open="panelOpen"
			:trigger-ref="root"
			:listbox-id="listboxId"
			:get-option-id="(_, index) => optionId(index)"
			:listbox-label="attrs['aria-label']"
			:listbox-labelled-by="attrs['aria-labelledby'] || (attrs['aria-label'] ? undefined : inputId)"
			:class="dropdownClass"
			:teleport-to="teleportTo"
			open-on="manual"
			:option-list="displayOptions"
			:selected-values="values"
			:is-value-equal="equalIncludingCreate"
			:highlighted-index="highlightedIndex"
			:loading="loadingPage === 1"
			:loading-text="texts.loading ?? 'Loading…'"
			:empty-text="texts.noOptions ?? 'No options'"
			:hide-empty="!!requestError"
			@update:open="value => { if (!value) close(); }"
			@select="choose"
			@pointer-interaction="resetHighlight"
			@mousedown.prevent
			@scroll.passive="onScroll"
		>
			<template #option="slotProps">
				<span v-if="slotProps.option.value === CREATE" class="fui-tag-input-create">
					<slot name="create" :text="normalizedQuery">
						<span class="fui-tag-input-create-content">
							<span>{{ slotProps.option.label }}</span>
							<kbd v-if="createHint && (highlightedIndex < 0 || slotProps.active)" aria-hidden="true">{{ createHint }}</kbd>
						</span>
					</slot>
				</span>
				<slot v-else name="option-label" v-bind="slotProps">{{ getOptionText(slotProps.option) }}</slot>
			</template>
			<template #after-options>
				<FOptionLoadStatus :error="!!requestError" :has-options="!!suggestions.length" :has-next="hasNext"
					:loading="loadingPage != null" :texts="texts" @retry="retry" @load-more="loadNext" />
			</template>
		</FSelectDropdown>
	</div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, shallowRef, useAttrs, useId, watch, watchPostEffect } from 'vue';
import FTagInputChip from './FTagInputChip.vue';
import FSelectClear from '@/select-kit/FSelectClear.vue';
import FSelectDropdown from '@/select-kit/FSelectDropdown.vue';
import FOptionLoadStatus from '@/select-kit/FOptionLoadStatus.vue';
import { flattenOptionList, getOptionText, isSelectValueEqual, mergeOptionPages, serializeOptionValue } from '@/select-kit/optionList.js';
import { useOptionSource } from '@/select-kit/useOptionSource.js';
import { useResolvedOptions } from '@/select-kit/useResolvedOptions.js';
import { useSearchListbox } from '@/select-kit/useSearchListbox.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { CHIP_COLORS, CHIP_SHAPES, SIZE_CHOICES } from './constants.js';
import { useTagEditing } from './useTagEditing.js';

defineOptions({ name: 'FTagInput', inheritAttrs: false });

/** Tag values in the order they were added. */
const model = defineModel({ type: Array, default: () => [] });
const props = defineProps({
	/** Allows creating tags from typed text. */
	allowCreate: { type: Boolean, default: true },
	/** Loads a page of options for `(query, page, { signal })`. */
	requestHandler: Function,
	/** Resolves labels for selected values in a single request. */
	requestCurrentHandler: Function,
	/** Normalizes text before matching labels or creating a tag. */
	normalizeText: { type: Function, default: text => text.trim() },
	/** Makes exact comparisons between input text and option labels case-sensitive. */
	caseSensitive: { type: Boolean, default: false },
	/** Return `false` or a message to reject a new tag. */
	validateText: Function,
	/** Converts input text to a tag value. Defaults to storing a string. */
	createValue: { type: Function, default: text => text },
	/** Supplies the label and other chip data for a newly created tag. */
	createOption: { type: Function, default: (_, text) => ({ label: text }) },
	/** Creates a tag from `(text, { signal })`. Return an option with a `value` or `null` to cancel. Supports a promise. */
	createTagHandler: Function,
	/** Compares values when detecting duplicates and resolving labels. */
	isValueEqual: { type: Function, default: isSelectValueEqual },
	/** Characters that finish a tag while typing or split pasted text into tags. */
	delimiters: { type: Array, default: () => [',', '\n'] },
	/** Maximum number of tags. */
	max: { type: Number, validator: value => Number.isInteger(value) && value >= 0 },
	/** Input ID for linking a `<label for>`. */
	id: String,
	/** Form field name used to submit each tag. */
	name: String,
	/** ID of an external HTML form. */
	form: String,
	/** Hint displayed in the empty field when no tags are selected. */
	placeholder: String,
	/** Field size. */
	size: { type: String, default: 'm', validator: size => SIZE_CHOICES.includes(size) },
	/** Default color for chips whose options do not provide a color. */
	chipColor: { type: String, default: 'surface', validator: color => CHIP_COLORS.includes(color) },
	/** Chip shape. `auto` rounds chips with a single visible character or icon. */
	chipShape: { type: String, default: 'auto', validator: shape => CHIP_SHAPES.includes(shape) },
	/** Disables the field and excludes its tags from form submission. */
	disabled: Boolean,
	/** Displays and submits the current tags in read-only mode. */
	readonly: Boolean,
	/** Requires at least one tag for form submission. */
	required: Boolean,
	/** Applies the error styling to the field. */
	error: Boolean,
	/** Applies success styling. Error and disabled states take priority. */
	success: Boolean,
	/** Shows the button that clears the tags and the current input. */
	clearable: { type: Boolean, default: true },
	/** Accessible name and tooltip for the clear button. */
	clearLabel: { type: String, default: 'Clear tags' },
	/** Converts a tag value to a string for HTML form submission. */
	serializeValue: { type: Function, default: serializeOptionValue },
	/** Text overrides for empty results, loading, errors, and buttons. `createHint` labels the shortcut for creating a tag. */
	texts: { type: Object, default: () => ({}) },
	/** CSS classes for the dropdown. */
	dropdownClass: [String, Array, Object],
	/** Selector or DOM element for the dropdown mount target. */
	teleportTo: { type: [String, Object], default: 'body' },
});

const emit = defineEmits(['invalid']);
const CREATE = Symbol('create tag');
const attrs = useAttrs();
const uid = useId();
const root = ref(null);
const input = ref(null);
const formSelect = ref(null);
const query = ref('');
const open = ref(false);
const creation = shallowRef(null);
const creating = computed(() => creation.value !== null);
const values = computed(() => Array.isArray(model.value) ? model.value : []);
const editable = computed(() => !props.disabled && !props.readonly);
const canClear = computed(() => editable.value && (values.value.length > 0 || query.value !== ''));
const inputId = computed(() => props.id ?? `fui-tag-input-${uid}`);
const listboxId = `fui-tag-input-list-${uid}`;
const optionId = index => `${listboxId}-option-${index}`;
const inputAttrs = computed(() => {
	const { class: _class, style: _style, ...rest } = attrs;
	return rest;
});
const normalizedQuery = computed(() => props.normalizeText(query.value));
const createHint = computed(() => props.texts.createHint ?? 'Enter');
const isEqual = (a, b) => props.isValueEqual(a, b);
const equalIncludingCreate = (a, b) => a === CREATE || b === CREATE ? a === b : isEqual(a, b);

const { options, loadingPage, suppressed, hasNext, error: requestError, loadNext, retry } = useOptionSource({
	query,
	handler: () => props.requestHandler,
	enabled: () => open.value && editable.value && Boolean(props.requestHandler),
	mergeOptions: (previous, page) => mergeOptionPages(previous, page, isEqual),
});
const suggestions = computed(() => flattenOptionList(options.value));
const { selectedOptions, remember } = useResolvedOptions({
	selectedValues: values, options: suggestions, handler: () => props.requestCurrentHandler, isEqual,
});
const { activeTagIndex, errorText, announcement, reset: resetChip, clearError, exactMatch, resolveText, resolveCreated, append, remove, onChipKeydown } = useTagEditing({
	props, model, values, query, suggestions, remember, emit,
});
const displayOptions = computed(() => {
	const text = normalizedQuery.value;
	if (!props.allowCreate || !text || loadingPage.value === 1 || exactMatch(text)) return options.value;
	return [{ value: CREATE, label: `Create "${text}"` }, ...options.value];
});
const panelOpen = computed(() => open.value && editable.value && (
	displayOptions.value.length > 0 || (Boolean(props.requestHandler) && !suppressed.value)
));
const show = () => { if (editable.value && !creating.value) { resetChip(); open.value = true; } };
const close = () => { open.value = false; resetChip(); };
const focus = () => input.value?.focus();
const activateInput = () => {
	focus();
	show();
};

const commit = async candidates => {
	if (creating.value) return;
	if (candidates.some(candidate => candidate.create)) {
		const controller = new AbortController();
		creation.value = controller;
		clearError();
		close();
		try {
			candidates = await resolveCreated(candidates, props.createTagHandler, controller.signal);
		} finally {
			if (creation.value === controller) creation.value = null;
		}
		if (controller.signal.aborted || !editable.value || !candidates.length) return;
	}
	if (!append(candidates)) return;
	close();
	query.value = '';
};

const cancelCreation = () => {
	const controller = creation.value;
	creation.value = null;
	controller?.abort();
};

const choose = (option) => {
	if (!editable.value) return;
	const candidate = option.value === CREATE
		? resolveText(query.value)
		: { text: getOptionText(option), option };
	commit([candidate]);
};
const { highlightedIndex, reset: resetHighlight, onKeydown: onListboxKeydown, onScroll } = useSearchListbox({
	options: computed(() => flattenOptionList(displayOptions.value)), open, panelOpen, show, close, choose,
	hasNext, error: requestError, loadNext, retry, submitOnEnter: true,
});
const removeTag = (index) => {
	if (!editable.value) return;
	remove(index, getOptionText(selectedOptions.value[index]));
	focus();
	close();
};
const clear = () => {
	if (!canClear.value) return;
	cancelCreation();
	focus();
	close();
	query.value = '';
	if (values.value.length) model.value = [];
	clearError();
	announcement.value = 'Tags cleared.';
};
const onInput = event => {
	if (event.target.composing) return;
	clearError();
	show();
};
const commitQuery = (waitForSuggestions) => {
	if (waitForSuggestions && loadingPage.value === 1) return;
	commit([resolveText(query.value)]);
};
const onKeydown = event => {
	if (!editable.value || event.isComposing || event.target.composing || event.keyCode === 229) return;
	if (creating.value) {
		if (event.key === 'Enter') event.preventDefault();
		return;
	}
	if (onChipKeydown(event, selectedOptions.value)) {
		open.value = false;
		return;
	}
	if ((event.key === 'Enter' && (!panelOpen.value || highlightedIndex.value < 0) && query.value)
		|| (props.allowCreate && props.delimiters.includes(event.key) && query.value)) {
		event.preventDefault();
		commitQuery(event.key === 'Enter');
		return;
	}
	onListboxKeydown(event);
};
const onPaste = event => {
	if (!editable.value || creating.value || !props.allowCreate || event.target.composing) return;
	const pasted = event.clipboardData?.getData('text');
	if (!pasted) return;

	const text = props.delimiters.includes('\n') ? pasted.replace(/\r\n?/g, '\n') : pasted;
	const delimiters = props.delimiters.filter(delimiter => delimiter && text.includes(delimiter));
	if (!delimiters.length) return;

	event.preventDefault();
	const { selectionStart, selectionEnd } = event.target;
	const merged = query.value.slice(0, selectionStart) + text + query.value.slice(selectionEnd);
	const parts = delimiters.reduce((chunks, delimiter) => chunks.flatMap(chunk => chunk.split(delimiter)), [merged]);
	commit(parts.map(resolveText).filter(candidate => candidate.text));
};

const { validationMessage, validationId, onInvalid } = useSelectForm({
	formSelect, formId: () => props.form, focus, close,
	snapshot: () => [...values.value],
	restore: value => {
		cancelCreation();
		model.value = [...value];
		query.value = '';
		clearError();
	},
});
const message = computed(() => errorText.value || validationMessage.value);
watch([query, open], resetHighlight, { flush: 'sync' });
watch(editable, value => {
	if (!value) {
		cancelCreation();
		close();
	}
});
onBeforeUnmount(cancelCreation);
watchPostEffect(() => {
	const select = formSelect.value;
	if (!select) return;
	void values.value;
	void editable.value;
	void props.required;
	for (const option of select.options) option.selected = true;
	if (validationMessage.value) validationMessage.value = select.validationMessage;
});

defineExpose({ focus, close });
</script>
