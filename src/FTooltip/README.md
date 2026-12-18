# FTooltip

`FTooltip` wraps a trigger element and shows a floating tooltip on interaction. Positioning is handled by [@floating-ui](https://floating-ui.com/); it automatically flips and shifts to stay within the viewport.

> **Requires [@floating-ui/vue](https://floating-ui.com/docs/vue)**


## Basic usage

```js
import { FTooltip } from 'futility-ui/overlays';
// or
import FTooltip from 'futility-ui/FTooltip';
```

```html
<FTooltip text="Hello world">
	<button type="button">Hover me</button>
</FTooltip>
```

With `openOn="hover"`, both pointer hover and keyboard focus can show the tooltip. Leaving the trigger before the show delay elapses cancels the pending tooltip. Switching to manual mode cancels pending interactions.


### Component (rich content)

```html
<FTooltip theme="dropdown" open-on="click" >
	<button type="button">Open panel</button>
	<template #content>
		<div>Any <strong>rich</strong> content here</div>
	</template>
</FTooltip>
```
