<template>
	<div
		ref="root"
		:class="['fui-tag-input', `fui-tag-input-size-${size}`, attrs.class, {
			'has-error': error || message, 'has-success': success && !error && !message && !disabled, 'is-disabled': disabled,
		}]"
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
					:size="size === 'l' || size === 'xl' ? 'l' : 's'"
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
					:readonly="readonly"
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
import { computed, ref, useAttrs, useId, watch, watchPostEffect } from 'vue';
import FTagInputChip from './FTagInputChip.vue';
import FSelectClear from '@/select-kit/FSelectClear.vue';
import FSelectDropdown from '@/select-kit/FSelectDropdown.vue';
import FOptionLoadStatus from '@/select-kit/FOptionLoadStatus.vue';
import { flattenOptionList, getOptionText, isSelectValueEqual, mergeOptionPages } from '@/select-kit/optionList.js';
import { useOptionSource } from '@/select-kit/useOptionSource.js';
import { useResolvedOptions } from '@/select-kit/useResolvedOptions.js';
import { useSearchListbox } from '@/select-kit/useSearchListbox.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { CHIP_COLORS, CHIP_SHAPES, SIZE_CHOICES } from './constants.js';
import { useTagEditing } from './useTagEditing.js';

defineOptions({ name: 'FTagInput', inheritAttrs: false });

/** Массив значений тегов в порядке добавления. */
const model = defineModel({ type: Array, default: () => [] });
const props = defineProps({
	/** Разрешает создавать теги из введённого текста. */
	allowCreate: { type: Boolean, default: true },
	/** Загружает страницу вариантов по `(query, page, { signal })`. */
	requestHandler: Function,
	/** Восстанавливает подписи выбранных значений за один вызов. */
	requestCurrentHandler: Function,
	/** Подготавливает текст перед сравнением подписей или созданием тега. */
	normalizeText: { type: Function, default: text => text.trim() },
	/** Учитывает регистр при точном сравнении текста с подписью варианта. */
	caseSensitive: { type: Boolean, default: false },
	/** Возвращает `false` или сообщение, если новый тег нужно отклонить. */
	validateText: Function,
	/** Преобразует текст в значение тега. По умолчанию сохраняется строка. */
	createValue: { type: Function, default: text => text },
	/** Задаёт подпись и другие данные для чипа нового тега. */
	createOption: { type: Function, default: (_, text) => ({ label: text }) },
	/** Сравнивает значения при проверке дублей и поиске подписей. */
	isValueEqual: { type: Function, default: isSelectValueEqual },
	/** Символы для добавления тега при вводе и разделения тегов при вставке. */
	delimiters: { type: Array, default: () => [',', '\n'] },
	/** Максимальное количество тегов. */
	max: { type: Number, validator: value => Number.isInteger(value) && value >= 0 },
	/** ID поля ввода для связи с `<label for>`. */
	id: String,
	/** Имя, под которым каждый тег отправляется с формой. */
	name: String,
	/** ID внешней HTML-формы. */
	form: String,
	/** Текст в пустом поле без выбранных значений. */
	placeholder: String,
	/** Размер поля. */
	size: { type: String, default: 'm', validator: size => SIZE_CHOICES.includes(size) },
	/** Цвет чипов без собственного цвета в данных опции. */
	chipColor: { type: String, default: 'surface', validator: color => CHIP_COLORS.includes(color) },
	/** Форма чипов. `auto` делает круглыми чипы с одним символом или одной иконкой. */
	chipShape: { type: String, default: 'auto', validator: shape => CHIP_SHAPES.includes(shape) },
	/** Отключает поле и исключает теги из отправки формы. */
	disabled: Boolean,
	/** Отображает и отправляет теги в режиме только для чтения. */
	readonly: Boolean,
	/** Требует хотя бы один тег для отправки формы. */
	required: Boolean,
	/** Включает оформление поля с ошибкой. */
	error: Boolean,
	/** Включает оформление успешной проверки. Ошибка и отключённое состояние имеют приоритет. */
	success: Boolean,
	/** Показывает кнопку очистки тегов и текущего текста. */
	clearable: { type: Boolean, default: true },
	/** Доступное имя и подсказка кнопки очистки. */
	clearLabel: { type: String, default: 'Clear tags' },
	/** Преобразует значение тега в строку для отправки формы. */
	serializeValue: { type: Function, default: value => value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value) },
	/** Задаёт тексты для пустого списка, загрузки, ошибок и кнопок. `createHint` подписывает клавишу создания тега. */
	texts: { type: Object, default: () => ({}) },
	/** CSS-классы выпадающего списка. */
	dropdownClass: [String, Array, Object],
	/** Селектор или DOM-элемент для монтирования выпадающего списка. */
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
const { activeTagIndex, errorText, announcement, reset: resetChip, clearError, exactMatch, resolveText, append, remove, onChipKeydown } = useTagEditing({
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
const show = () => { if (editable.value) { resetChip(); open.value = true; } };
const close = () => { open.value = false; resetChip(); };
const focus = () => input.value?.focus();
const activateInput = () => {
	focus();
	show();
};

const commit = candidates => {
	if (!append(candidates)) return;
	close();
	query.value = '';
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
	if (!editable.value || !props.allowCreate || event.target.composing) return;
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
		model.value = [...value];
		query.value = '';
		clearError();
	},
});
const message = computed(() => errorText.value || validationMessage.value);
watch([query, open], resetHighlight, { flush: 'sync' });
watch(editable, value => { if (!value) close(); });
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
