<template>
	<!--
		Transparent wrapper - display:contents makes it invisible to layout.
		triggerEl = first child = actual trigger element.
	-->
	<span
		v-if="!dirrectiveElement"
		ref="triggerWrapperRef"
		style="display: contents;"
	>
		<slot />
	</span>

	<Teleport :to="teleportTo">
		<Transition name="fui-tooltip">
			<div
				v-if="isOpen"
				:id="tooltipId"
				ref="floatingRef"
				:class="[
					'fui-tooltip',
					`fui-tooltip-theme-${theme}`,
					{ 'fui-tooltip-non_interactive': nonInteractive },
				]"
				:data-placement="currentPlacement"
				:style="floatingStyles"
				role="tooltip"
				@mouseenter="onFloatingMouseEnter"
				@mouseleave="onFloatingMouseLeave"
			>
				<div ref="arrowRef" class="fui-tooltip-arrow" :style="arrowStyle" />
				<div class="fui-tooltip-content" >
					<slot name="content">{{ text }}</slot>
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

<script setup>
import { ref, computed, watch, onUnmounted, useId } from 'vue';
import { useMutationObserver } from '@vueuse/core';
import {
	useFloating,
	flip,
	shift,
	arrow as middlewareArrow,
	autoUpdate,
} from '@floating-ui/vue';

import { PLACEMENT_CHOICES, OPEN_ON_CHOICES } from './constants';


defineOptions({ name: 'FTooltip', inheritAttrs: false });

/**
 * v-model:open - open/closed state of the tooltip.
 *
 * Works bidirectionally:
 * - `openOn` interactions (hover, click, focus) update the parent value
 * - parent can close/open programmatically by setting the value
 *
 * With `open-on="manual"` the tooltip is controlled exclusively via v-model:open.
 */
const isOpen = defineModel('open', { type: Boolean, default: false });

const props = defineProps({
	/** Tooltip text (simple mode). For rich content use the _#content_ slot. */
	text: String,

	/** Placement relative to the reference element. */
	placement: {
		type: String,
		default: 'top',
		validator: (placement) => PLACEMENT_CHOICES.includes(placement),
	},

	/**
	 * Theme - applied as CSS class `fui-tooltip-theme-<theme>`.
	 * Pass any string to apply custom styles. Built-in: 'tooltip', 'tooltip-rich'.
	 */
	theme: {
		type: String,
		default: 'tooltip',
	},

	/**
	 * Show/hide delay in ms.
	 * Pass a number for equal delays, or `[showDelay, hideDelay]` for separate values.
	 */
	delay: {
		type: [ Number, Array ],
		default: 0,
	},

	/**
	 * What opens the tooltip.
	 * - `hover` - mouseenter/mouseleave + focus/blur
	 * - `click` - toggles on click
	 * - `hover&click` - shows on hover, click pins it open so it stays visible after the cursor leaves
	 * - `focus` - focus/blur only
	 * - `manual` - controlled exclusively via v-model:open
	 */
	openOn: {
		type: String,
		default: 'hover',
		validator: (openOn) => OPEN_ON_CHOICES.includes(openOn),
	},

	/** @deprecated Renamed to `openOn`. */
	trigger: {
		type: String,
		default: undefined,
		validator: (trigger) => OPEN_ON_CHOICES.includes(trigger),
	},

	/** Make tooltip not interactive. */
	nonInteractive: {
		type: Boolean,
		default: false,
	},

	/**
	 * Target element for Teleport.
	 * Accepts any valid CSS selector or a DOM element.
	 * Useful when `body` is not the right stacking context - e.g. inside a modal.
	 */
	teleportTo: {
		type: [ String, Object ],
		default: 'body',
	},

	/**
	 * Reference element for the tooltip - used internally by the `v-tooltip` directive.
	 * When provided, the slot wrapper is not rendered and this element is used as the trigger directly.
	 * Do not set this prop manually; use the directive or the default slot instead.
	 */
	dirrectiveElement: {
		type: Object,
		default: null,
	},
});

const emit = defineEmits([ 'show', 'hide' ]);

// TODO: remove `trigger` together with the deprecation warning
const openOn = computed(() => props.trigger ?? props.openOn);

let warnedAboutTrigger = false;

watch(() => props.trigger, (trigger) => {
	if (trigger === undefined || warnedAboutTrigger) return;

	warnedAboutTrigger = true;
	console.warn(
		'[futility-ui] FTooltip `trigger` prop is deprecated, use `open-on` instead.',
	);
}, { immediate: true });

// DOM refs
const triggerWrapperRef = ref(null);
const floatingRef = ref(null);
const arrowRef = ref(null);

// Slot updates can replace the trigger without replacing the wrapper.
const slotTrigger = ref(null);
const updateSlotTrigger = () => {
	slotTrigger.value = triggerWrapperRef.value?.firstElementChild ?? null;
};
watch(triggerWrapperRef, updateSlotTrigger, { flush: 'post' });
useMutationObserver(triggerWrapperRef, updateSlotTrigger, { childList: true });
const triggerEl = computed(() => props.dirrectiveElement ?? slotTrigger.value);

// Unique ID for aria-describedby
const tooltipId = useId();


// Floating UI
const { floatingStyles, placement: currentPlacement, middlewareData } = useFloating(
	triggerEl,
	floatingRef,
	{
		placement: computed(() => props.placement),
		middleware: computed(() => {
			return [
				flip(),
				shift({ padding: 8 }),
				middlewareArrow({ element: arrowRef }),
			];
		}),
		whileElementsMounted: autoUpdate,
	},
);


// Show / hide logic
let showTimer;
let hideTimer;

const getDelays = () => {
	const d = props.delay;
	return Array.isArray(d) ? d : [ d, d ];
};

const doShow = () => {
	showTimer = undefined;
	if (isOpen.value) return;
	isOpen.value = true;
	emit('show');
};

const doHide = () => {
	hideTimer = undefined;
	if (!isOpen.value) return;
	isOpen.value = false;
	emit('hide');
};

const scheduleShow = () => {
	clearTimeout(hideTimer);
	if (isOpen.value || showTimer !== undefined) return;
	showTimer = setTimeout(doShow, getDelays()[0] || 0);
};

const scheduleHide = () => {
	if (pinTooltip.value) return;
	clearTimeout(showTimer);
	showTimer = undefined;
	clearTimeout(hideTimer);
	hideTimer = setTimeout(doHide, getDelays()[1] || 0);
};

const toggle = () => {
	if (isOpen.value) {
		scheduleHide();
	} else {
		scheduleShow();
	}
};


// Interactive: cancel hide when cursor enters the floating element
const onFloatingMouseEnter = () => {
	if (!props.nonInteractive) {
		clearTimeout(hideTimer);
	}
};

const onFloatingMouseLeave = () => {
	if (!props.nonInteractive) {
		scheduleHide();
	}
};


// Pin tooltip
const pinTooltip = ref(false);
const pinToggle = () => {
	pinTooltip.value = !pinTooltip.value;
};


// Trigger event listeners (attached imperatively to the reference element)
const setupTriggers = (el) => {
	if (!el) return;

	if (openOn.value === 'hover') {
		el.addEventListener('mouseenter', scheduleShow);
		el.addEventListener('mouseleave', scheduleHide);
		el.addEventListener('focus', scheduleShow);
		el.addEventListener('blur', scheduleHide);

	} else if (openOn.value === 'click') {
		el.addEventListener('click', toggle);

	} else if (openOn.value === 'hover&click') {
		el.addEventListener('mouseenter', scheduleShow);
		el.addEventListener('mouseleave', scheduleHide);
		el.addEventListener('focus', scheduleShow);
		el.addEventListener('blur', scheduleHide);
		el.addEventListener('click', pinToggle);

	} else if (openOn.value === 'focus') {
		el.addEventListener('focus', scheduleShow);
		el.addEventListener('blur', scheduleHide);
	}
};

const cleanupTriggers = (el) => {
	if (!el) return;

	el.removeEventListener('mouseenter', scheduleShow);
	el.removeEventListener('mouseleave', scheduleHide);
	el.removeEventListener('focus', scheduleShow);
	el.removeEventListener('blur', scheduleHide);
	el.removeEventListener('click', toggle);
	el.removeEventListener('click', pinToggle);
};

watch(
	[triggerEl, openOn],
	([newEl], [oldEl] = []) => {
		clearTimeout(showTimer);
		showTimer = undefined;
		clearTimeout(hideTimer);
		pinTooltip.value = false;
		cleanupTriggers(oldEl);

		if (openOn.value !== 'manual') {
			setupTriggers(newEl);
		}
	},
	{ immediate: true },
);


const getDescriptionIds = el => el.getAttribute('aria-describedby')?.match(/[^\t\n\f\r ]+/g) ?? [];

watch(
	[isOpen, triggerEl],
	([open, el], _, onCleanup) => {
		if (!open || !el) return;

		const ids = getDescriptionIds(el);
		if (ids.includes(tooltipId)) return;
		el.setAttribute('aria-describedby', [...ids, tooltipId].join(' '));

		onCleanup(() => {
			const current = getDescriptionIds(el);
			if (!current.includes(tooltipId)) return;
			const remaining = current.filter(id => id !== tooltipId);
			if (remaining.length) el.setAttribute('aria-describedby', remaining.join(' '));
			else el.removeAttribute('aria-describedby');
		});
	},
	{ immediate: true, flush: 'post' },
);

onUnmounted(() => {
	clearTimeout(showTimer);
	clearTimeout(hideTimer);
	cleanupTriggers(triggerEl.value);
});


// Arrow positioning style
const arrowStyle = computed(() => {
	const data = middlewareData.value.arrow;
	const result = {};
	if (data?.x != null) {
		result.left = `${data.x}px`;
	}
	if (data?.y != null) {
		result.top = `${data.y}px`;
	}
	return result;
});
</script>
