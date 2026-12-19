<h1 align="center" >Futility UI</h1>

<p align="center" class="readme-shields" >
	<a href="https://www.npmjs.com/package/futility-ui" target="_blank" title="Version" class="shield" >
		<img src="https://img.shields.io/npm/v/futility-ui.svg" alt="Version">
	</a>
	<a href="https://raw.githubusercontent.com/dd/futility-ui/master/LICENSE" target="_blank" title="License - Mozilla Public License Version 2.0" class="shield" >
		<img src="https://img.shields.io/npm/l/futility-ui?cache-cracker" alt="License - Mozilla Public License Version 2.0" />
	</a>
</p>

Futility UI is a Vue 3 component library inspired by the [Flowbite](https://flowbite.com/) design language. It focuses on practical, ready-to-use UI building blocks with a consistent visual style and straightforward integration.

[Live Demo](https://dd.github.io/futility-ui/)


## Why Futility UI

- Vue 3 components with a consistent look and feel
- Storybook documentation with interactive examples
- Multiple style distribution options for different integration strategies
- A pragmatic component set built from real project needs


## Installation

Install the library:

```bash
pnpm add futility-ui
```


## Styles

Choose how you want to include styles in your project.

Import the stylesheet from JavaScript:

```js
import 'futility-ui/styles/components.css';
```

Or import it from your main CSS file:

```css
@import 'futility-ui/styles/components.css';
```

Available stylesheets:

- `futility-ui/styles/components.css` contains the compiled component styles.
- `futility-ui/styles/components.tailwind.css` provides the component styles as Tailwind CSS source.

Add the optional base stylesheet to style text, headings, links, lists, quotes, and code globally:

```css
@import 'futility-ui/styles/base.css';
```

If your main stylesheet imports Tailwind CSS, place the base import after Tailwind so its typography follows Preflight. The source version, `futility-ui/styles/base.tailwind.css`, uses the `fui:` Tailwind prefix.


### Vue Toastification theme

With `vue-toastification` v2 installed, import its stylesheet followed by the Futility UI theme in your main CSS:

```css
@import 'vue-toastification/dist/index.css';
@import 'futility-ui/styles/vue-toastification.css';
```

If you compile the Futility UI styles with Tailwind, use `futility-ui/styles/vue-toastification.tailwind.css` for the second import.

Set `toastClassName` when registering the plugin to apply the theme to its toasts:

```js
import Toast from 'vue-toastification';

app.use(Toast, { toastClassName: 'fui-toast' });
```

Pass the same option to `createToastInterface()` for a standalone instance. The theme follows the CSS `color-scheme` of the toast container, which Vue Toastification appends to `document.body` by default. Set the scheme on `html` or `body` for the default container. See the [Toast theme guide and interactive examples](https://dd.github.io/futility-ui/?path=/docs/overlays-toast-theme--docs).


## Usage

You can register the standard components globally:

```js
import { createApp } from 'vue';
import { install } from 'futility-ui/plugin';

createApp(App)
	.use(install)
	.mount('#app')
;
```

Or import only the components you need:

```js
import { FButton } from 'futility-ui';
import { FInput } from 'futility-ui/forms';
```

The package provides focused entry points for named imports.

| Entry point | Components and helpers |
| --- | --- |
| `futility-ui` | Buttons, icons, loader, stack, boolean flag |
| `futility-ui/forms` | Input controls, selects, tag widgets, form rows and labels |
| `futility-ui/forms/generic` | FGenericForm, widget registry, custom widget and form data helpers |
| `futility-ui/forms/requestHandlers` | REST and local option request handlers |
| `futility-ui/tables` | Data toolbar, pagination components and query helper |
| `futility-ui/navigation` | Header, tabs and translated navigation |
| `futility-ui/overlays` | Dropdown, tooltip and tooltip directive |
| `futility-ui/overlays/modal` | Modal, layouts and modal helpers |
| `futility-ui/plugin` | Global registration of the standard components |

The root entry contains basic components and the package version. Import forms, navigation, tables and overlays from their respective groups. Individual component entry points support targeted imports. Named ESM imports allow bundlers to remove unused exports. All entry points share the same component stylesheet.

The tree editor has its own entry point. Modal features require `vue-final-modal` and are registered explicitly when needed.

```js
import FMpTree from 'futility-ui/FMpTree';
import { FModal, FMLayoutDefault, useFModal } from 'futility-ui/overlays/modal';
```

For more details about stylesheet selection and integration options, see the [Usage page](https://dd.github.io/futility-ui/?path=/docs/getting-started-usage--docs) in the documentation.


## Roadmap

This plan uses 0.11 as the baseline. Tasks within each milestone are listed in planned implementation order.

### 0.11 - Baseline

#### Interface components

- [x] Icons, loader, buttons, and text buttons.
- [x] Control groups that join adjacent controls, such as a search input and its button.
- [x] Site header (`FHeader`), tabs, dropdown, tooltip, and modal.

#### Form controls and selection widgets

- [x] Input, textarea, number picker, checkbox, radio button, and switch.
- [x] Form row and control label.
- [x] `FSelect` and `FMultiSelect` for predefined choices.
- [x] `FSelectCombo` and [`FMultiSelectCombo`](https://dd.github.io/futility-ui/?path=/docs/forms-select-fmultiselectcombo--docs#search-and-selection) for searching and selecting local or remote options.
- [x] `FInputAutocomplete` for free text with suggestions and `FTagInput` for editing and creating tags.
- [x] File selector (`FFileSelect`) and file drop area (`FFileSelectArea`).

#### Forms generated from metadata (`FGenericForm`)

- [x] [`FGenericForm`](src/forms/FGenericForm/README.md) with built-in widgets, including searchable selects and autocomplete.
- [x] [Form data helpers](src/forms/FGenericForm/utils.js) with `getFormDefaults` to initialize a form, `getDiff` to find fields changed since loading a record, and `getDataForQuery` to find filter values that differ from their defaults.

#### Data lists and tables

- [x] [Table styles and card layout](https://dd.github.io/futility-ui/?path=/docs/data-table--docs).
- [x] [Pagination](https://dd.github.io/futility-ui/?path=/docs/data-tables-pagination-fpaginationrow--docs) with numbered, previous/next, and load-more controls.
- [x] Vue Router synchronization for page and page size with [`usePaginationQuery`](https://dd.github.io/futility-ui/?path=/docs/data-tables-pagination-fpaginationrow--docs#query-synchronization).
- [x] [Tree editor (`FMpTree`)](https://dd.github.io/futility-ui/?path=/docs/fmptree--docs).

#### Styling and accessibility

- [x] Split base styles from theme-specific styles.
- [x] [Scale icons with button size](https://dd.github.io/futility-ui/?path=/docs/fbutton--docs#custom-sizes).
- [x] Integrate Tailwind configuration and theming.

#### Documentation and tooling

- [x] Publish Storybook on GitHub Pages.
- [x] Publish the package on npm.

### 0.12 - Admin widgets and form foundations

- [x] Port `FTagPanel` from the admin app. Show grouped, color-coded tags with controls to select all, clear the selection, and collapse long lists. Include a form widget for including or excluding the selected tags.
- [x] Port the admin app's `ContentControlPanel` as a reusable toolbar above lists and tables. Include search, refresh, a filter button with an active-filter count, and slots for settings and bulk actions. The page decides where to show the filter form and handles requests and actions.
- [ ] Support form-level errors in `FGenericForm`, such as a server validation error that applies to the whole form. Accept them separately from field errors and let the surrounding layout choose where to display them. Show a persistent message area near the submit button that reserves space before an error appears, so field rows stay in place.
- [ ] Add an optional form adapter that converts Django REST framework (DRF) field metadata into `FGenericForm` widget types, field names, choices, and flags such as required and read-only.
- [ ] Make `createRestHandlers` load labels for multiple saved values. When `FMultiSelectCombo` opens an existing record, it should display the labels for the saved IDs. [Select kit TODO](src/select-kit/TODO.md)
- [x] Verify that the `FGenericForm` helpers initialize and compare values correctly for every built-in widget. For a partial update, `getDiff` should keep changes such as clearing a selection, entering `0`, or switching a field to `false`. For a filter request, `getDataForQuery` should return values that differ from their defaults, including multiple selections.
- [x] Add a number range widget to `FGenericForm`. Render two inputs in one row and store them under separate keys such as `price_min` and `price_max`. Allow either field to be left empty.
- [x] Add a date range widget to `FGenericForm`. Render start and end date inputs in one row and store them under separate keys such as `created_from` and `created_to`. Allow either field to be left empty.
- [ ] Style native `<fieldset>` and `<legend>` elements for grouping form rows. Use the same spacing, typography, and theme tokens as `FFormRow`. Show a section with an optional description and several form rows.

### 0.13 - Form sections and translations

- [ ] Support Django admin-style fieldsets in `FGenericForm` metadata. Let each section define a title, an optional description, and an ordered group of existing widget entries. Render the sections as fieldsets within one form and keep field values and validation errors keyed by their original names.
- [ ] Let form metadata group explicitly mapped fields such as `name_en` and `name_ru` into a single row with language tabs. Preserve the original field names in values and validation errors, and mark the language tab when one of its fields has an error. Extend the DRF form adapter to accept these language and field mappings.

### 0.14 - Selection widgets and interface components

- [ ] Add size options for checkboxes, radio buttons, and switches.
- [ ] Add a color picker widget based on the native HTML color input and register it in `FGenericForm`.
- [ ] Decide whether to offer custom date, time, and color pickers alongside the native HTML inputs.
- [ ] Add a ready-to-use wrapper for `FFileSelect` and `FFileSelectArea` that displays the selected files, lets users remove individual files, and shows which files were rejected. Provide shared utilities for adding, replacing, and removing files in the `File[]` model and handling rejected selections. Show how to use those utilities to build a custom wrapper in Storybook.
- [ ] Add a two-list selection widget for tasks such as assigning permissions. Give the available and selected lists their own search fields and let users move items between the lists.
- [ ] Add `FBadge` for short labels such as statuses and categories. Show a text badge next to a title and inside a table cell. Explore a compact status marker for dense tables, such as a colored bar at the start of a row, and make the status understandable without relying on color alone.
- [ ] Add a popover that opens a small panel anchored to a trigger, for example to show a few settings beside a button.

### 0.15 - Table behavior and DRF pagination

- [ ] Add a pagination adapter for [DRF `PageNumberPagination`](https://www.django-rest-framework.org/api-guide/pagination/#pagenumberpagination). Convert the paginator's `{ page, pageSize }` to API query parameters and read table rows and the total count from the response's `results` and `count`. Support configurable parameter names and endpoints with a fixed page size.
- [ ] Show how to lay out loading, empty, and error states in the list or table body. Display `FLoader` while data loads, a message when there are no records, a message and a clear-filters button when nothing matches, and an error message with a retry button when a request fails.
- [ ] Show how to make a table header change the sort order and how to select rows with checkboxes. Include a mixed state for the checkbox in the header when only some rows on the page are selected. Show how bulk actions distinguish selecting the current page from selecting all records matching the current filters.
- [ ] Add one Storybook demo that combines the list toolbar, filter form, table, and paginator. Use sample orders to demonstrate search, date filtering, sorting, row selection, and a bulk action. Simulate the API to demonstrate list states and server-side pagination with `usePaginationQuery` and the DRF pagination adapter.

### 1.0 - Release verification

Validate the existing public API and installation paths before publishing the stable release.

- [ ] Verify that the compiled CSS and Tailwind source both style components correctly in light and dark themes.

### After 1.0 - Exploratory work

- [ ] Explore a web interface for previewing changes to theme settings such as colors and spacing.
- [ ] Explore a separate Vue admin starter built with Futility UI. Reuse the Storybook list example for one API resource, add an edit form, then try the same setup with a second resource. Use both examples to identify what can be shared across list and edit pages, API requests, routes, and permission checks.
- [ ] Make the keyboard focus indicator on buttons easier to see, especially in the dark theme.


## Oh great, another UI library.

You might be wondering: why the heck do we need yet another UI library? The short answer is: just because.

This library isn\`t necessarily better than others. It has a much smaller community, it evolves more slowly, and it doesn\`t really have any unique killer feature. It exists simply because none of the existing options fully work for me. Either there aren\`t enough components, or they\`re incredibly complicated, or not truly native to Vue, or they\`re paid, or… they just look ugly. So, I decided to build my own.

This library grew out of components I use at work. And my colleagues are probably asking themselves: why bother extracting the UI into a separate repo? Here are a few reasons:

- I don\`t like monorepos.

- It\`s easier to isolate components, code style, and dependencies.

- Components are simpler to organize and structure.

- Writing documentation is easier when you build components outside the context of the main project.

- A separate repo makes it simpler to set up tests, build processes, and all that stuff. (Yeah,
yeah - I know there are no tests yet, but eventually I\`ll add some, at least out of curiosity.)

- You can improve the UI independently from the main project.

- It helps keep the main project\`s codebase cleaner - less clutter unrelated to business logic.

- Reusability? That\`s a cliche argument, and it\`s not really the main goal here (But who knows -
maybe I\`ll use this library in other projects too. I already have a few ideas).

- An attempt to turn legacy code into a documented library that anyone can use.
