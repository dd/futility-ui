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

You can register the core components globally:

```js
import { createApp } from 'vue';
import { install } from 'futility-ui';

createApp(App)
	.use(install)
	.mount('#app')
;
```

Or import only the components you need:

```js
import { FButton, FInput } from 'futility-ui';
```

Import the tree editor and modal components from their own entry points:

```js
import FMpTree from 'futility-ui/FMpTree';
import FModal from 'futility-ui/FModal';
```

For more details about stylesheet selection and integration options, see the [Usage page](https://dd.github.io/futility-ui/?path=/docs/getting-started-usage--docs) in the documentation.


## Roadmap

* [x] Icons
* [x] Loader
* [x] Buttons
* [x] Text button
* [x] Switch
* [x] Checkbox
* [x] Input
* [x] Widgets group (A component that visually merges widgets without spacing, such as an input
field immediately followed by a button.)
* [x] Radio button
* [x] `FSelect` for single selection with a custom dropdown
* [x] `FMultiSelect` for multiple selection
* [x] `FSelectCombo` and `FMultiSelectCombo` for searching and selecting local or remote options
* [x] `FInputAutocomplete` for free-text input with suggestions
* [x] Tooltip
* [x] Form row (A component that renders a form row with a label, widget, help text, and error text.)
* [x] Control label (A component that adds a label for widgets such as checkbox, radio button, etc.)
* [x] Generic Form
	- [x] Add searchable selects and text autocomplete. [Widget metadata](https://github.com/dd/futility-ui/blob/master/src/forms/FGenericForm/README.md#selects-and-autocomplete)
	- [ ] utils for make meta from DRF metadata
* [x] Dropdown
* [x] Textarea
* [x] Modal
* [x] Tabs
* [x] Number picker
* [x] Header panel
* [x] `FTagInput` for editing and creating tags
* [x] Tree Editor ([`FMpTree`](https://dd.github.io/futility-ui/?path=/docs/fmptree--docs))
* [x] [Table styles and card layout](https://dd.github.io/futility-ui/?path=/docs/data-table--docs)
* [x] [Pagination](https://dd.github.io/futility-ui/?path=/docs/data-tables-pagination-fpaginationrow--docs) with numbered, previous/next, and load-more controls
	- [x] Synchronize page and page size with Vue Router using [`usePaginationQuery`](https://dd.github.io/futility-ui/?path=/docs/data-tables-pagination-fpaginationrow--docs#query-synchronization).
	- [ ] Add an optional adapter for [Django REST framework `PageNumberPagination`](https://www.django-rest-framework.org/api-guide/pagination/#pagenumberpagination). Build API query parameters from `{ page, pageSize }` and map `results` to table rows and `count` to the paginator's `total`. Support configurable parameter names and endpoints with a fixed page size.
	- [ ] Document a server-side table example that combines `usePaginationQuery` and the DRF adapter, with requests and loading state managed by the application.
* [x] File selector (`FFileSelect`)
* [x] File drop area (`FFileSelectArea`)
* [ ] Popover
* [ ] \[FGenericForm\] number range (from - to, inputs)
* [ ] \[FGenericForm\] date range
* etc.

### Refactor

* [x] Split styles into base styles and theme-specific styles
* [x] [Scale icons with button size](https://dd.github.io/futility-ui/?path=/docs/fbutton--docs#custom-sizes)
* [ ] Update button focus styles (especially for the dark theme)
* [ ] Sizes for checkbox, radiobutton and switch

### Extended

* [x] Integrate Tailwind configuration and theming (seems implemented, but needs verification)
* [ ] Tag panel
* [ ] Custom DatePicker [???]
* [ ] Custom TimePicker [???]
* [x] [Custom multiselect with local and remote filtering (`FMultiSelectCombo`)](https://dd.github.io/futility-ui/?path=/docs/forms-select-fmultiselectcombo--docs#search-and-selection)

### Dev

* [x] Storybook on GitHub Pages
* [x] npm publishing
* [ ] Web interface for customizing styles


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
