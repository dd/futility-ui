<template>
	<div class="tree-diagnostic-row">
		<strong>#{{ row.id }}</strong>
		<dl>
			<div><dt>index</dt><dd>{{ String(row.index).padStart(2, '0') }}</dd></div>
			<div><dt>source path</dt><dd>{{ row.path ?? '-' }}</dd></div>
			<div><dt>depth</dt><dd>{{ row.depth }}</dd></div>
			<div><dt>previous</dt><dd>{{ row.prevent?.id ?? '-' }}</dd></div>
			<div class="tree-diagnostic-next"><dt>next</dt><dd>{{ row.next?.id ?? '-' }}</dd></div>
			<div><dt>parents</dt><dd>{{ row.parents.map(parent => parent.id).join(', ') || '-' }}</dd></div>
			<div><dt>children</dt><dd>{{ row.children.map(child => child.id).join(', ') || '-' }}</dd></div>
			<div><dt>descendants</dt><dd>{{ row.end - row.index - 1 }}</dd></div>
			<div><dt>state</dt><dd>{{ dragging ? 'dragging' : dropPosition ? `drop: ${dropPosition}` : row.children.length ? expanded ? 'expanded' : 'collapsed' : 'leaf' }}</dd></div>
		</dl>
	</div>
</template>

<script setup>
// Storybook-only renderer for inspecting derived structure during editing.
defineProps({
	row: { type: Object, required: true },
	expanded: Boolean,
	dragging: Boolean,
	dropPosition: { type: String, default: null },
});
</script>

<style scoped>
.tree-diagnostic-row {
	display: flex;
	align-items: flex-start;
	gap: 1rem;
	font-family: monospace;
	font-size: 1rem;
}
dl {
	display: grid;
	grid-template-columns: repeat(3, max-content);
	gap: 0 1rem;
	margin: 0;
	font-size: 0.7em;
	line-height: 0.75rem;
}
dl > div { display: flex; gap: 0.5rem; }
.tree-diagnostic-next { grid-column: span 2; }
dt { opacity: 0.65; }
dd { margin: 0; }
</style>
