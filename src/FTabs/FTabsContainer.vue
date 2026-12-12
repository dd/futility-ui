<template>
	<header :class="['fui-tabs-header', `fui-tabs-size-${size}`]">
		<button
			v-for="tab in state.tabs"
			:key="tab.id"

			type="button"
			:class="[
				'fui-tabs-button',
				`fui-tabs-button-${tab.slug}`,
				{ 'is-active': tab.id === activeTabID },
			]"
			:disabled="tab.disabled"
			@click="setActiveByID(tab.id)"
		>
			<slot :name="'tab-' + tab.slug" :tab="tab">{{ tab.name }}</slot>
		</button>
	</header>
	<hr class="fui-tabs-divider" />
	<div :class="['fui-tabs-body', `fui-tabs-body-${activeTab}`]"><slot /></div>
</template>


<script setup>
import { computed, provide, reactive, watch } from 'vue';

defineProps({
	/** Tab header size. */
	size: {
		type: String,
		default: 'm',
		// validator: size => [ 's', 'm' ].includes(size),
	},
});


const state = reactive({
	tabs: [],
});


/* Tab registration (provide/inject) ************/

provide('fuiTabs:addTab', (tab) => {
	state.tabs.push(tab);
});

provide('fuiTabs:updateTab', (tab) => {
	const index = state.tabs.findIndex(t => t.id === tab.id);
	if (index === -1) return;

	state.tabs[index] = tab;
});

provide('fuiTabs:removeTab', (id) => {
	state.tabs = state.tabs.filter(t => t.id !== id);
});


/* Active tab state *****************************/

const activeTab = defineModel('activeTab', { type: String });

const defaultTabSlug = computed(() => {
	const first = state.tabs.find(t => !t.disabled);
	return first?.slug;
});

// Reconcile once after registrations change, including when several tabs are removed together.
watch(() => state.tabs.slice(), (tabs, previous) => {
	if (!activeTab.value) {
		activeTab.value = defaultTabSlug.value;
		return;
	}

	const selected = previous.find(tab => tab.slug === activeTab.value);
	if (!selected) return;

	const updated = tabs.find(tab => tab.id === selected.id && !tab.disabled);
	activeTab.value = updated?.slug ?? defaultTabSlug.value;
});

const activeTabID = computed(() => {
	if (activeTab.value) {
		return state.tabs.find(t => !t.disabled && t.slug === activeTab.value)?.id ?? null;
	}
	return state.tabs.find(t => !t.disabled)?.id ?? null;
});

function setActiveByID(id) {
	const tab = state.tabs.find(t => t.id === id);
	if (tab) activeTab.value = tab.slug;
}

provide('fuiTabs:activeTabID', activeTabID);
</script>
