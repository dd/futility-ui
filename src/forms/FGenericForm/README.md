# FGenericForm

`FGenericForm` renders a form from a metadata array, reducing the amount of repetitive template code needed for standard forms.

> **Requires [@vueuse/core](https://vueuse.org/)** - used for responsive layout detection.

Some widgets from `DEFAULT_WIDGETS` have their own dependencies:

| Widget type | Extra dependency |
|---|---|
| `select`, `multiselect`, `select_combo`, `multiselect_combo`, `input_autocomplete`, `tags` | [`@floating-ui/vue`](https://floating-ui.com/docs/vue), [`@vueuse/core`](https://vueuse.org/) |

```sh
pnpm add @floating-ui/vue @vueuse/core
```


### Basic usage

Each entry in `meta` is dispatched to the matching widget from the `widgets` map.

```js
import { ref } from 'vue';
import { FGenericForm, getFormDefaults, DEFAULT_WIDGETS } from 'futility-ui/forms/generic';


const meta = [
	{
		type: 'email',
		label: 'Email',
		fields: [
			{ fieldName: 'email' },
		],
	},
];

const formData = ref(getFormDefaults(meta, DEFAULT_WIDGETS));
```

```html
<FGenericForm v-model="formData" :meta="meta" />
```


### Meta structure

At minimum, each item in `meta` should define:

- `type` - the widget type to render
- `label` - optional label shown through `FFormRow`
- `helpText` - optional helper text shown below the field
- `fields` - an array of field definitions:
	* `fieldName` - unique field key used in `modelValue` and `errors`
	* `attrs.id` - optional explicit DOM identifier. By default each rendered field gets a unique ID, while the HTML `name` remains its field name.
	* `default` - explicit initial value; used as-is by `getFormDefaults` when present
	* `disabled` - disables interaction with the field
	* `readonly` - prevents editing on widgets that support it
	* `required` - marks the field as required for validation and UI purposes
	* `allowNull` - selects a `null` default for supported scalar fields when `default` is absent. Nullable switches distinguish `null` from both `true` and `false`.

**Default resolution rules** (`getFormDefaults`):
- `default` key present → that value is used without normalization. Array defaults are copied to keep metadata independent of the form selection.
- `default` key absent → the widget's `normalize` function is called with `undefined` to produce a type-appropriate empty value (e.g. `''` for text, `false` for checkbox, `null` for text with `allowNull: true`)

This means `allowNull` affects the starting value of a field only when no explicit `default` is provided.


### Built-in widgets

Set `type` on each entry in `meta` to one of the codes below. `FGenericForm` looks it up in `DEFAULT_WIDGETS` and renders the corresponding widget. Use `number` for a native number input or `number_picker` for a field with step buttons.

| `meta.type` | Widget | Rendered control |
| --- | --- | --- |
| `text`, `search`, `url`, `tel`, `email`, `number`, `password`, `date`, `time`, `datetime-local`, `month`, `week` | [FInputWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-finputwidget--docs) | `FInput` with the matching HTML input type |
| `number_range` | [FNumberRangeWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fnumberrangewidget--docs) | Two number inputs |
| `date_range` | [FDateRangeWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fdaterangewidget--docs) | Two date inputs |
| `checkbox` | [FCheckboxWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fcheckboxwidget--docs) | `FCheckbox` |
| `radio` | [FRadioButtonWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fradiobuttonwidget--docs) | A group of `FRadioButton` controls |
| `switch` | [FSwitchWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fswitchwidget--docs) | `FSwitch` |
| `select` | [FSelectWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fselectwidget--docs) | `FSelect` |
| `multiselect` | `FSelectWidget` | [FMultiSelect](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fmultiselectwidget--docs) |
| `select_combo` | [FSelectComboWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fselectcombowidget--docs) | `FSelectCombo` |
| `multiselect_combo` | `FSelectComboWidget` | [FMultiSelectCombo](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fmultiselectcombowidget--docs) |
| `input_autocomplete` | [FInputAutocompleteWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-finputautocompletewidget--docs) | `FInputAutocomplete` |
| `tags` | [FTagInputWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-ftaginputwidget--docs) | `FTagInput` |
| `tag_panel` | [FTagPanelWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-ftagpanelwidget--docs) | `FTagPanel` |
| `tag_filter` | [FTagFilterWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-ftagfilterwidget--docs) | `FTagFilter` with a mode switch |
| `textarea` | [FTextareaWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-ftextareawidget--docs) | `FTextarea` |
| `number_picker` | [FNumberPickerWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fnumberpickerwidget--docs) | `FNumberPicker` |
| `file` | [FFileSelectWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-ffileselectwidget--docs) | `FFileSelect` |
| `file_area` | [FFileSelectWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-ffileselectwidget--docs) | `FFileSelectArea` |


### Range widgets

Use `number_range` or `date_range` with two field definitions in order. Each endpoint is stored under its own `fieldName` and can be left empty. The default empty value is `''`, or `null` when `allowNull: true` is set on the corresponding field. Use each field's `attrs` for native input constraints, placeholders and accessible labels. See the [number range](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fnumberrangewidget--docs) and [date range](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fdaterangewidget--docs) examples.


### Localized control texts

Set these overrides on the form's metadata. Each control keeps its defaults for omitted keys.

| Widget type | Where to pass overrides | Supported keys and defaults |
| --- | --- | --- |
| `number_picker` | `meta.texts` | [FNumberPicker](?path=/docs/forms-fnumberpicker--docs#localized-texts) |
| `select_combo`, `multiselect_combo` | `meta.texts` | [FSelectCombo](?path=/docs/forms-select-fselectcombo--docs#localized-texts), [FMultiSelectCombo](?path=/docs/forms-select-fmultiselectcombo--docs#localized-texts) |
| `input_autocomplete` | `meta.texts` | [FInputAutocomplete](?path=/docs/forms-finputautocomplete--docs#localized-texts) |
| `tags` | `meta.fields[0].attrs.texts` | [FTagInput](?path=/docs/forms-tag-widgets-ftaginput--docs#localized-texts) |
| `tag_panel` | `meta.fields[0].attrs.texts` | [FTagPanel](?path=/docs/forms-tag-widgets-ftagpanel--docs#localized-texts) |
| `tag_filter` | `meta.texts` | [FTagFilterWidget](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-ftagfilterwidget--docs#choices-and-localized-texts) |
| `file`, `file_area` | `meta.fields[0].attrs.labels` | [FFileSelect](?path=/docs/forms-ffileselect--docs#localized-labels), [FFileSelectArea](?path=/docs/forms-ffileselectarea--docs#localized-labels) |


### Selects and autocomplete

| `meta.type` | Component | Form value | Options |
| --- | --- | --- | --- |
| `select` | `FSelect` | One option value | `meta.choices` |
| `multiselect` | `FMultiSelect` | Array of option values | `meta.choices` |
| `select_combo` | `FSelectCombo` | One option value | `meta.requestHandler` |
| `multiselect_combo` | `FMultiSelectCombo` | Array of option values | `meta.requestHandler` |
| `input_autocomplete` | `FInputAutocomplete` | Editable text | `meta.requestHandler` |
| `tags` | `FTagInput` | Array of tag values | Optional `meta.choices` or `meta.requestHandler` |
| `tag_panel` | `FTagPanel` | Array of tag values | Options and groups in `meta.choices` |
| `tag_filter` | `FTagFilter` | Array of tag values and an exclude boolean | Options and groups in `meta.choices` |

Both Combo widgets accept `requestCurrentHandler` to resolve labels for existing values, `placeholderLabel` for the closed field, `placeholderFilter` for the search input, and `selectedFirst` to pin the selection. The handler receives one value for `select_combo` and an array for `multiselect_combo`. Both multiselects accept `formatCount`. Use the [request handler factories](?path=/docs/forms-select-request-handlers-overview--docs) for local or remote options.

For `input_autocomplete`, set `placeholder` and optionally provide `getSuggestionText(option)` to control the text inserted after a choice. For Combo widgets and text autocomplete, `meta.optionLabel` can provide a component for the contents of each result row.

Use `fields[0].attrs` to pass extra component props or listeners, such as `dropdownClass`, `onUpdate:option` for `FSelectCombo`, `onUpdate:options` for `FMultiSelectCombo`, or `onSelect` for `FInputAutocomplete`.

`getFormDefaults` uses `null` for scalar selections, `[]` for multiple selections, and `''` for text autocomplete unless `allowNull` is set. A configured `emptyOptionValue` supplies the default for a static select. `getDiff` compares multiple selections by value and order.

For `tags`, use `allowCreate: false` to limit selection to the available options, or `caseSensitive: true` to require matching letter case when accepting an exact match. Pass `meta.createTagHandler` to create a tag through a separate form or an API. See [FTagInput](?path=/docs/forms-tag-widgets-ftaginput--docs#create-with-a-form) for the handler contract and example.


### File fields

Use `type: 'file'` for [FFileSelect](?path=/docs/forms-ffileselect--docs) or `type: 'file_area'` for [FFileSelectArea](?path=/docs/forms-ffileselectarea--docs). Both store a `File[]` and default to an empty array, including in single-file mode. The field supports `disabled` and `required`.

```js
const meta = [{
	type: 'file_area',
	label: 'Attachments',
	accept: '.pdf,image/*',
	multiple: true,
	fields: [{
		fieldName: 'attachments',
		required: true,
		attrs: { browseColor: 'gray-200' },
	}],
}];
```

Use `fields[0].attrs` for component options and listeners such as `labels`, `hint` and `onRejected`. See the [file fields example](?path=/story/forms-form-composition-fgenericform--file-fields).


### Form errors

Pass field errors through `errors` as an object keyed by `fieldName`, for example `{ projectName: 'Enter a project name.' }`. Built-in widgets highlight the affected field and show its message in a tooltip next to the control.

The surrounding form can display a form-level error in a reserved area above the submit button. The [Errors story](?path=/story/forms-form-composition-fgenericform--errors) shows both cases using simulated responses.


### Form submission

Wrap `FGenericForm` in a `<form>` for native submission. Each built-in widget uses its field name as the HTML control name. Disabled controls are omitted. On widgets that support read-only mode, `fields[i].readonly` keeps the field focusable and preserves its current value in submissions. In a read-only number picker both step buttons are locked. Read-only selects keep the list closed, including on touch devices.

| Widget | Entries in `FormData` |
| --- | --- |
| `FInput`, `FTextarea`, `FInputAutocomplete` | The current input string, including `""` after clearing. Autocomplete also submits manually entered text. |
| `FNumberPicker` | The number as text, including `"0"`. With `disableInput`, the buttons still update the submitted value. |
| `FCheckbox`, binary `FSwitch` | The checked control's value (normally `"on"`). An unchecked control contributes no entry. |
| Nullable `FSwitch` | `"true"`, `"false"` or `""` for the three model values `true`, `false` and `null`. |
| `FRadioButton` | The checked option's value. A group without a selection contributes no entry. |
| `FSelect`, `FSelectCombo` | One serialized selection. An optional empty Combo submits `""`. An optional empty static select submits its serialized `emptyOptionValue` (normally `""`). |
| `FMultiSelect`, `FMultiSelectCombo`, `FTagInput` | One entry per selected value under the same name. Read them with `formData.getAll(name)`. An empty array contributes no entries. Uncommitted tag input is excluded. |
| `FFileSelect`, `FFileSelectArea` | One `File` entry per selected file under the same name. A successful empty file input contributes an empty `File` with an empty name. |

Selects and tags serialize each selected value for HTML. By default, `null` and `undefined` become `""`, objects become JSON, and other values use `String(value)`. For example, both `[null]` and `[""]` submit one empty entry. Supply `fields[0].attrs.serializeValue` when the receiving endpoint needs a different encoding.

For uploads, submit the enclosing form with `enctype="multipart/form-data"` or send its `FormData`. For JSON requests with serializable values, use the form model directly. For a partial update, compare it with the original server data using `getDiff` from `futility-ui/forms/generic`:

```js
const changes = getDiff(meta, formData.value, originalData, DEFAULT_WIDGETS);
const body = JSON.stringify(changes);
```

If the user turns off a switch, clears a nullable selection and removes all tags, the resulting body can be `{"enabled":false,"department":null,"tags":[]}`. An unchanged field is omitted. Keep those explicit empty values when preparing the request. Apply endpoint-specific conversions in the submit handler.


### Form data helpers

The helpers use `DEFAULT_WIDGETS` automatically. Pass a `widgets` argument to override the configuration for custom or existing types. A custom `normalize(value, field, entry)` or `isEqual(current, original, field, entry)` receives the field metadata and its containing entry.

| Widget types | Default without an explicit `default` |
| --- | --- |
| Native inputs, textarea, input autocomplete, number and date range endpoints | `''` (`null` with `allowNull`) |
| Checkbox, switch | `false` (`null` with `allowNull`) |
| Number picker | `0` (`null` with `allowNull`) |
| Radio, select combo | `null` |
| Static select | Configured `emptyOptionValue`, or `null` |
| Multiselect, multiselect combo, tags, tag panel, file, file area | `[]` |
| Tag filter | `[]` for the selection, `false` for the exclusion mode |

`getDiff` compares normalized values but preserves explicitly supplied changed values, including `0`, `false`, `''`, `null` and `[]`. If a changed field is missing or `undefined` in the current model, it uses the normalized empty value so the change survives JSON serialization. Pass the complete current form model when comparing a partial update against its original state.

`getDataForQuery` compares the current model with the defaults. Unchanged empty selections are omitted, while changed values such as a zero price bound, a false switch or a nonempty multiselect are retained. Scalar select options use the control's equality rule. Multiple selections are compared in order, and files are compared by object identity.

```js
import { getDataForQuery } from 'futility-ui/forms/generic';

const query = getDataForQuery(meta, formData.value);
```

Try changing or clearing values in the [Utilities story](?path=/story/forms-form-composition-fgenericform--utilities) to compare the current model, defaults, PATCH data and query data.
