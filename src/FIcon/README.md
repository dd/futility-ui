# Futility UI / Icons

`FIcon` is the shared icon component used across the library. The source icon set is available on [Flowbite Icons](https://flowbite.com/icons/). Icons are being migrated into the library incrementally.


### Usage

Import the component:

```js
import { FIcon } from 'futility-ui';
// or
import FIcon from 'futility-ui/FIcon';
```

Use it in your template:

```html
<FIcon name="archive_solid" />
```

### Size and stroke width

- `size` sets the icon size in pixels. When omitted, the theme size applies (24 px by default).
- `stroke-width` overrides the outline width for this icon. The base style uses `2`, and a host component can set a different default through `--fui-icon-stroke-width`.
- `stroke-mode` overrides how the outline scales. The base style uses a fixed stroke in pixels. Use `scaled` to scale the stroke with the icon, or set `fixed` explicitly inside a component that scales its icons.

Compare both modes in the **Sizes** story.

This example displays a 48 px icon with a 1.5 px stroke:

```html
<FIcon
	name="cookie_outline"
	:size="48"
	:stroke-width="1.5"
/>
```
