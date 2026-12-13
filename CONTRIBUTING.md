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

The scripts discover `*.test.js` under `src` and `.storybook`. Use the suffix `.browser.test.js` for tests that need a browser. CI runs both suites on pull requests.


## Storybook Examples

- Ship each new component with a Storybook documentation page (`<Component>.mdx`) and stories (`<Component>.stories.*`) alongside its implementation. Update both in the same change when component behavior or its public API changes.
- Near the top of each public component's documentation, show how to import it from the published package and include a minimal Vue example with the required props, state and supporting imports. Check paths and export styles against `package.json` and the public entry points. Show the subpath for components that require an explicit import, and mention any required plugin setup. For internal components, show how to use them through their public parent component or API.
- Start with a basic usage story and add examples for the component's main interactions and supported states. Link the MDX page to its stories so readers can try the examples from the documentation.
- Explain when to use the component and document its public API where applicable, including props and their defaults, events, slots, and exposed methods. Show keyboard interaction for interactive components and cover focus, accessible names, and keyboard behavior in browser tests where applicable.
- Use `States` to compare meaningful component states at a glance. Put states in rows and use columns for the variants being compared, such as default and error styling. Only show `Read only` when the component supports it. Keep component-specific rows such as `Input disabled` for `FNumberPicker`.
- Use `Sizes` to compare the supported sizes and `Scheme (Light/Dark)` to show the same example in both themes. Storybook places the applicable standard stories last, in the order `States`, `Sizes`, then `Scheme (Light/Dark)`.
- Use the existing [appearance helpers](.storybook/internals/makeAppearanceStories.js) for shared tables and theme previews. Describe what to look at or try next to each example. Document props on the component so their descriptions appear in the generated API table.
- When a story shows live model data, an event payload or a computed result, place the output beside the interactive example. Use the [shared Storybook styles](.storybook/styles.css) with `sbfui-preview-columns` for the wrapping layout, `sbfui-label` for section headings and `sbfui-preview-caption` for short descriptions. Let the columns stack on narrow screens.
- Render objects with [PreviewData](.storybook/internals/PreviewData.vue). Import it from `@storybook-internals/PreviewData.vue` and pass the object directly, as in `<PreviewData :value="lastMove" empty-text="No move yet" />`. Use `undefined` for the empty state. For circular data, show a summary with IDs. See [FMpTree / Diagnostics](src/FMpTree/FMpTree.stories.js) and [FGenericForm / Utilities](src/forms/FGenericForm/FGenericForm.stories.js).
- Prefer Russian for component documentation during development. Before releasing the component or publishing its documentation, translate the public-facing text into English, including MDX prose, story descriptions, and descriptions in the generated API table.


## Styles

The package exports `futility-ui/styles/components.css` for compiled component styles and `futility-ui/styles/base.css` for optional typography and page defaults. The corresponding `components.tailwind.css` and `base.tailwind.css` exports provide the Tailwind source stylesheets.

Keep component styles in their local `style.tailwind.css` files and import those files from `src/styles/components.tailwind.css`. Shared theme tokens live in `src/styles/theme.tailwind.css`.


## Tailwind CSS Guidelines

* Define public theme settings in `@theme {}` and document supported overrides. Use `@theme inline` for internal values that need a named utility. Reuse existing tokens for the same purpose and place shared tokens in `src/styles/theme.tailwind.css`.
* Use `@theme static` when a public variable must be emitted even if no generated style references it.
* In component CSS, prefer `@apply` with an existing `fui:` utility wherever it expresses the declaration. Use `var()` where CSS needs to resolve a value at runtime and no equivalent utility fits, such as in a calculation or when reading a custom property overridden per instance.
* Write one utility per `@apply` directive. Keep each directive on its own line.
* **Avoid inline utility classes in Vue templates.**
* Atomic classes are acceptable only in Storybook demos or temporary dev scaffolding, not in production components.

```css
.fui-example {
	@apply fui:rounded-lg;
	@apply fui:text-sm;
}
```

Check visual changes in both light and dark schemes. When changing shared tokens or CSS imports, run `pnpm run build` and verify the affected source and compiled stylesheets in `dist/styles`.


## Contribution Workflow

1. Fork the repo on GitHub.
2. Create a feature branch: `git checkout -b feature/my-feature`.
3. Make your changes.
4. Run the relevant checks or builds.
5. Write meaningful commits. We prefer Gitmoji in commit titles, but its use is optional. For example, use `🐛 (tabs): Restore selection after removing tabs` for a bug fix.
6. Open a pull request with a clear description.

We welcome contributions of all sizes! ❤️
