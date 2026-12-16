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
- `stroke-width` sets the outline width. It defaults to `2` and applies to icons drawn with strokes.
- `stroke-mode` defaults to `fixed`, which keeps the stroke width constant in pixels. Use `scaled` to scale the stroke with the icon. A fractional scale can produce softer edges.

Compare both modes in the **Sizes** story.

This example displays a 48 px icon with a 1.5 px stroke:

```html
<FIcon
	name="cookie_outline"
	:size="48"
	:stroke-width="1.5"
/>
```
