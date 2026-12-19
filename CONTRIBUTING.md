# Contributing


## Development Setup

Clone the repository and install dependencies:

```bash
git clone git@github.com:dd/futility-ui.git
cd futility-ui
pnpm install
```

Start the Storybook development server:

```bash
pnpm run storybook
```

To create a production-ready build:

```bash
pnpm run build
```

To build the documentation site:

```bash
pnpm run build-storybook
```


## Tests

- `pnpm test` runs both suites.
- `pnpm test:unit` runs unit and Storybook configuration tests without a browser.
- `pnpm test:browser` runs the browser tests using Google Chrome. If Chrome is missing, install it with `pnpm exec playwright install chrome`. The tests start their own local Vite servers.

The scripts discover `*.test.js` under `src`, `.storybook` and `scripts`. Use the suffix `.browser.test.js` for tests that need a browser. CI runs both suites on pull requests.


## Vue Template Formatting

Keep the opening tag on one line when it has only a few short attributes. If it wraps, put the tag name on its own line, put each attribute or directive on a separate indented line, and align the closing `>` or `/>` with the opening `<`.

```vue
<button v-if="collapsible" type="button">Show branches</button>

<button
	v-if="collapsible && showToggle && row.children.length"
	type="button"
	class="fui-mptree-toggle"
	tabindex="-1"
	:aria-label="isExpanded(row) ? 'Collapse branch' : 'Expand branch'"
	:disabled="disabled"
	@click="toggle(row.id)"
>
	<FIcon name="caret_down_solid" />
</button>
```


## Vue Component Organization

- Keep imports and the component's public contract (`defineOptions`, `defineProps`, `defineModel`, `defineEmits`) near the top of `<script setup>`.
- Organize substantial components by responsibility, with short English section comments such as `Selection and actions`, `Collapse and disclosure`, and `Keyboard navigation`. Keep the state, derived values, handlers and watchers for each responsibility together. Separate these sections with blank lines.
- Keep state in one place and derive values with `computed` when appropriate. Reuse existing composables and utilities. Extract a local composable for a cohesive independent responsibility (such as measuring a collapsible option list) when it makes the component easier to follow. Keep simple handlers in their component.
- Keep comments focused on non-obvious constraints and decisions. Use consistent, descriptive names for props, state and related handlers.
- Keep templates easy to scan. Group related markup and use the multiline attribute format above for longer opening tags.


## Storybook Examples

- Ship each new component with a Storybook documentation page (`<Component>.mdx`) and stories (`<Component>.stories.*`) alongside its implementation. Update both in the same change when component behavior or its public API changes.
- Near the top of each public component's documentation, show how to import it from the published package and include a minimal Vue example with the required props, state and supporting imports. Check paths and export styles against `package.json` and the public entry points. Show the subpath for components that require an explicit import, and mention any required plugin setup. For internal components, show how to use them through their public parent component or API.
- Start with a basic usage story and add examples for the component's main interactions and supported states. Link the MDX page to its stories so readers can try the examples from the documentation.
- Explain when to use the component and document its public API where applicable, including props and their defaults, events, slots, and exposed methods. Show keyboard interaction for interactive components and cover focus, accessible names, and keyboard behavior in browser tests where applicable.
- Give object props that customize interface text, such as `labels` and `texts`, a dedicated section in the component docs. List each supported key, where and when its text appears, and the default when the key is omitted. Include the signature for formatter keys and identify accessible names and announcements. Add a linked Storybook example that shows how to try the overrides.
- Group args that configure only the example under `table.category: 'Story settings'` in `argTypes`. Use descriptive subcategories when needed, such as `Field metadata` for controls that assemble a widget's `meta` entry. Keep component props, attributes, slots, and events in their API groups.
- Use `States` to compare meaningful component states at a glance. Put states in rows and use columns for the variants being compared, such as default and error styling. Only show `Read only` when the component supports it. Keep component-specific rows such as `Input disabled` for `FNumberPicker`.
- Use `Sizes` to compare the supported sizes and `Scheme (Light/Dark)` to show the same example in both themes. Storybook places the applicable standard stories last, in the order `States`, `Sizes`, then `Scheme (Light/Dark)`.
- Use the existing [appearance helpers](https://github.com/dd/futility-ui/blob/master/.storybook/internals/makeAppearanceStories.js) for shared tables and theme previews. Describe what to look at or try next to each example. Document props on the component so their descriptions appear in the generated API table.
- Use Vue `useId()` for form field identifiers in stories, with a distinct suffix for each input in a multi-field or appearance example. Storybook Docs can mount multiple examples in one document, and the preview assigns each Vue app a unique ID prefix. Keep the input ID and its label's `for` attribute in sync.
- When a story shows live model data, an event payload or a computed result, place the output beside the interactive example. Use the [shared Storybook styles](https://github.com/dd/futility-ui/blob/master/.storybook/styles.css) with `sbfui-preview-columns` for the wrapping layout, `sbfui-label` for section headings and `sbfui-preview-caption` for short descriptions. Let the columns stack on narrow screens.
- Render objects with [PreviewData](https://github.com/dd/futility-ui/blob/master/.storybook/internals/PreviewData.vue). Import it from `@storybook-internals/PreviewData.vue` and pass the object directly, as in `<PreviewData :value="lastMove" empty-text="No move yet" />`. Use `undefined` for the empty state. For circular data, show a summary with IDs. See [FMpTree / Diagnostics](https://dd.github.io/futility-ui/?path=/story/fmptree--diagnostics) and [FGenericForm / Utilities](https://dd.github.io/futility-ui/?path=/story/forms-form-composition-fgenericform--utilities).
- Prefer Russian for component documentation during development. Before releasing the component or publishing its documentation, translate the public-facing text into English, including MDX prose, story descriptions, and descriptions in the generated API table.


## Styles

The package exports `futility-ui/styles/components.css` for compiled component styles and `futility-ui/styles/base.css` for optional typography and page defaults. The corresponding `components.tailwind.css` and `base.tailwind.css` exports provide the Tailwind source stylesheets.

Keep each component's styles in its local `style.tailwind.css` and import it from `src/styles/components.tailwind.css`. Shared theme tokens live in `src/styles/theme.tailwind.css`.


### Organizing component styles

Group rules by responsibility within the component's `style.tailwind.css`. Use short English section comments for areas such as layout, controls, options and interaction states. Keep related selectors, states, and media queries together, with base rules before their overrides.

- Use CSS nesting for related descendant selectors, pseudo-classes and state overrides within the parent rule when specificity is preserved. Avoid repeating the parent selector throughout the stylesheet.
- Keep properties shared by every state in the base rule. State selectors should contain only the properties that actually change. Put component-local theme variables together and override them for a state where appropriate.
- Give a substantial internal component its own local stylesheet (for example, `chip.tailwind.css`) imported by the parent stylesheet. When several components use the same palette, keep it in a shared stylesheet and import it once from `src/styles/components.tailwind.css`.
- Scope styles for custom slot content to explicit opt-in classes, so application-provided controls keep their own appearance by default.
- Use comments to explain constraints that the CSS does not make obvious, such as spacing that keeps separate pieces aligned.


## Tailwind CSS Guidelines

* Use plain CSS for fixed layout and element behavior. Write declarations such as `display: flex`, `box-sizing: border-box`, and `max-width: 100%` directly.
* Use theme tokens for design values such as spacing, colors, typography, radii, and shadows. Use an existing token-backed `fui:` utility with `@apply` when it fits the declaration. Use `var()` to reference a token directly, use it in a calculation, or read a custom property overridden per instance.
* Define public theme settings in `@theme {}` and document supported overrides. Use `@theme inline` for internal values that need a named utility. Reuse existing tokens for the same purpose and place shared tokens in `src/styles/theme.tailwind.css`.
* Use `@theme static` when a public variable must be emitted even if no generated style references it.
* Write one utility per `@apply` directive. Keep each directive on its own line.
* Prefer utilities already generated from theme tokens. Only define a custom utility when it adds behavior beyond the generated utility. For secondary focus indicators use `fui:outline-focus-secondary-prepear` on the base element and `fui:outline-focus-secondary` in its focus-visible state. Keep the indicator on the element that should visibly receive focus.
* **Avoid inline utility classes in Vue templates.**
* Atomic classes are acceptable only in Storybook demos or temporary dev scaffolding, not in production components.

```css
.fui-example {
	box-sizing: border-box;
	max-width: 100%;
	@apply fui:p-2;
	@apply fui:rounded-lg;
	@apply fui:text-text;
}
```

Check visual changes in both light and dark schemes. When changing shared tokens or CSS imports, run `pnpm run build` and verify the affected source and compiled stylesheets in `dist/styles`.


## Release Notes

`auto` uses pull request labels to determine the version and publishes stable releases from `master` and prereleases from `next`. Release notes are generated by [git-cliff](https://git-cliff.org/) using the commit range selected by `auto` and the Gitmoji groups in `cliff.toml`. Stable notes are also added to `CHANGELOG.md`.

Preview the changes since the latest stable tag with `pnpm changelog`, or select a specific range with `pnpm changelog v0.10.1 v0.11.0`. Commit titles and scopes become the release notes, so write meaningful subjects. Merge commits and release bookkeeping commits are excluded.


## Contribution Workflow

1. Fork the repo on GitHub.
2. Create a feature branch: `git checkout -b feature/my-feature`.
3. Make your changes.
4. Run the relevant checks or builds.
5. Write meaningful commits. We prefer Gitmoji in commit titles, but its use is optional. For example, use `🐛 (tabs): Restore selection after removing tabs` for a bug fix.
6. Open a pull request with a clear description.

We welcome contributions of all sizes! ❤️
