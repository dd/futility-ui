# FMultiSelectCombo - implementation brief

Status: planned, not exported. Formerly named `FMultiAutocomplete`; renamed because values come only from the option source, while `FInputAutocomplete` becomes a free-text field. The single-value twin is `FSelectCombo`.

The widget gets its options from a handler, which can filter a local array or request data from an API.


## Purpose

Multiple selection from a large or remote collection. The closed state should look like `FMultiSelect`; when opened/focused it additionally exposes a query field and asynchronously loaded options.

It is not a tag editor: values must come from the option source.


## Proposed API

```vue
<FMultiSelectCombo
	v-model="values"
	v-model:query="query"
	:request-handler="requestOptions"
	:request-current-handler="requestSelectedOptions"
	placeholder-label="Select users"
	placeholder-filter="Search users"
/>
```

Request contracts:

```js
requestHandler(query, page, { signal })
	=> Promise<{ options, hasNext }>

requestCurrentHandler(values, { signal })
	=> Promise<option[]>
```

`requestCurrentHandler` receives all unresolved selected values in one request. Do not issue one request per selected value by default.


## Data sources and adapters

Both Combo widgets consume the same search handler contract. A handler can read a local array, use a cache, or fetch data through an application service. The widget uses the returned options and pagination state. The handler owns URLs, authentication, request parameters, and response mapping. See [Request Handlers](?path=/docs/forms-select-request-handlers-overview--docs) for reusable search handlers for local lists and REST APIs.

A planned Django REST Framework adapter will provide ready-to-use handlers. The application supplies a configured HTTP client, such as an Axios instance, the endpoint, and a record-to-option mapper. The adapter forwards the abort signal, reads `results` and `next` from paginated responses, and maps them to `{ options, hasNext }`. If the API provides a lookup for selected values, the adapter can expose a batched `requestCurrentHandler`. Other integrations can provide handlers with the same signatures.


## Behavior

- Closed presentation matches `FMultiSelect`.
- Focusing/opening exposes the query without removing the selected summary.
- Typing resets pagination and aborts the previous request.
- Selecting toggles an option and keeps the popup/query active.
- Selected values remain selected when they are absent from the current result page.
- A selected option may be deselected from either search results or an optional selected-items
  area.
- Loading the next page must not clear the current options or highlighted item.
- Closing clears the transient query by default; selection remains unchanged.


## State model

Keep these states independent:

```text
modelValue          persistent selected values
selectedOptions     resolved labels for selected values
query               transient search string
optionList          current result pages
highlightedIndex    visual keyboard focus
loadingPage         request state
nextPage            pagination cursor/page
open                popup state
```


## Composition and migration

Before implementation, extract the following from `FInputAutocomplete`:

- abortable request lifecycle;
- first-page reset and next-page append;
- scroll-to-load behavior;
- option-label resolution;
- query text constants.

The extracted request state must support both scalar and array selection without importing either public component.


## Acceptance criteria

- All `FMultiSelect` keyboard and visual-state criteria apply.
- Stale requests cannot replace newer results.
- Errors and aborted requests are distinct states.
- Pagination does not produce duplicate options.
- Selected labels survive query changes and popup reopening.
- Storybook includes slow request, cancellation, empty result, pagination and initial values.
