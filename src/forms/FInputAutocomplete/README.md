# FInputAutocomplete

A text field with suggestions. `v-model` stores a string and is updated as the user types. The user can keep any text or insert a name from the list. To pick a value from a catalog, use [FSelectCombo](?path=/docs/forms-select-fselectcombo--docs).


## Basic usage

```vue
<script setup>
import { ref } from 'vue';
import FInputAutocomplete from 'futility-ui/forms/FInputAutocomplete';
import { createLocalHandlers } from 'futility-ui/forms/requestHandlers';

const city = ref('');
const { requestHandler } = createLocalHandlers({
	options: [
		{ value: 'berlin', label: 'Berlin' },
		{ value: 'oslo', label: 'Oslo' },
	],
});
</script>

<template>
	<FInputAutocomplete v-model="city" name="city" aria-label="City"
		:request-handler="requestHandler" placeholder="Enter a city" />
</template>
```


## Suggestions

`requestHandler(text, page, { signal })` returns `{ options, hasNext }`. Each suggestion has a `value` key and a `label`. Changing the text cancels the previous request. The list can be hidden by returning `null`, for example when the query is too short. [Ready-made handlers](?path=/docs/forms-select-request-handlers-overview--docs)

The arrow keys move the highlight. Enter on a highlighted row inserts its label and emits `select(option)`. Use `getSuggestionText(option)` to set a custom text to insert, and the `option-label` slot to style a list row. Escape and Tab close the suggestions and keep the typed text.

If a next page exists, load it by scrolling, with the **Load more** button, or with the down arrow on the last enabled row. After an error, **Retry** repeats the request.


## Localized texts

Pass any subset of the `texts` keys as strings. Omitted keys keep their defaults.

| Key | What it changes | Default |
| --- | --- | --- |
| `noOptions` | Message when the search returns no suggestions. | `No suggestions` |
| `loading` | Text while loading the first page and on the load-more button during a subsequent request. | `Loading…` |
| `requestError` | Message when a request fails. One override covers both initial and later pages. | `Could not load options` or `Could not load more options` |
| `retry` | Button text for retrying a failed request. | `Retry` |
| `loadMore` | Button text when another page is available. | `Load more` |
| `clearButtonAriaLabel` | Accessible name of the clear button. | `Clear input` |
| `clearButtonTitle` | Tooltip of the clear button (its `title` attribute). | `Clear` |

Set `placeholder` separately. Try the **French suggestion texts** story to see the empty-suggestions message.


## Forms and appearance

The visible text field submits its value under `name`. `required` requires a non-empty string. Enter without a highlighted suggestion keeps the regular behavior of a form field. An external form can be linked through `form`. Reset restores the initial text.

Sizes `s`, `m` and `xl` and the states `disabled`, `readonly` and `error` are supported. Set `:show-clear-button="false"` to hide the clear button while keeping the text editable. The default is `true`. Try the **Without Clear** story. The `id` prop links an external label to the field.
