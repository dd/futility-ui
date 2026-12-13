<template>
	<component :is="tag" v-if="tag && isActive" ><slot /></component>
	<slot v-else-if="isActive" />
</template>


<script setup>
import { computed, inject, onUnmounted, useId, watch } from 'vue';


defineOptions({ inheritAttrs: false });

const props = defineProps({
	/** Display name shown in the tab header. */
	name: {
		type: String,
		required: true,
	},

	/** URL-friendly identifier. Auto-generated from name if not provided. */
	slug: String,

	/** Prevents tab from being selected. */
	disabled: Boolean,

	/** Wrapper element tag. Omit to render slot content without a wrapper. */
	tag: String,
});

const addTab = inject('fuiTabs:addTab');
const updateTab = inject('fuiTabs:updateTab');
const removeTab = inject('fuiTabs:removeTab');
const activeTabID = inject('fuiTabs:activeTabID');


const ID = useId();

const actualSlug = computed(() => props.slug || slugify(props.name));
const isActive = computed(() => activeTabID.value === ID);


watch(
	() => [ props.name, props.disabled, actualSlug.value ],
	() => {
		updateTab({
			id: ID,
			name: props.name,
			disabled: props.disabled,
			slug: actualSlug.value,
		});
	},
);

addTab({
	id: ID,
	name: props.name,
	disabled: props.disabled,
	slug: actualSlug.value,
});

onUnmounted(() => {
	removeTab(ID);
});


/**
 * Preserves existing ASCII slugs and derives a Unicode slug for other names.
 *
 * @param {String} str
 * @returns {string}
 */
function slugify(str) {
	const name = str.trim().toLowerCase();
	const asciiSlug = name.replace(/[^a-z0-9\s-]/g, '').replace(/[\s-]+/g, '-').replace(/^-|-$/g, '');
	const unicodeSlug = name.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
	return asciiSlug || unicodeSlug || ID;
}
</script>
