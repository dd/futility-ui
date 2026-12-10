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

- Use `States` to compare meaningful component states at a glance. Put states in rows and use columns for the variants being compared, such as default and error styling. Only show `Read only` when the component supports it. Keep component-specific rows such as `Input disabled` for `FNumberPicker`.
- Use `Sizes` to compare the supported sizes and `Scheme (Light/Dark)` to show the same example in both themes. Storybook places the applicable standard stories last, in the order `States`, `Sizes`, then `Scheme (Light/Dark)`.
- Use the existing [appearance helpers](.storybook/internals/makeAppearanceStories.js) for shared tables and theme previews. Describe what to look at or try next to each example. Document props on the component so their descriptions appear in the generated API table.


## Styles

The library supports multiple style outputs:

* `styles.base.css` – Base stylesheet containing only the core component styles from the library.
* `styles.tailwind.css` – Extended stylesheet that includes both the component styles and all Tailwind CSS styles.

To support this setup, styles from Vue `.vue` files are extracted into separate CSS files and centrally imported in `src/styles.css`.


## Tailwind CSS Guidelines

* Use Tailwind via `@apply` inside component-level CSS.
* **Avoid inline utility classes in Vue templates.**
* Atomic classes are acceptable only in Storybook demos or temporary dev scaffolding, not in production components.


## Contribution Workflow

1. Fork the repo on GitHub.
2. Create a feature branch: `git checkout -b feature/my-feature`.
3. Make your changes.
4. Run the relevant checks or builds.
5. Write meaningful commits.
6. Open a pull request with a clear description.

We welcome contributions of all sizes! ❤️
