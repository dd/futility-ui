import { ref, watch } from 'vue';

/** Own the saved collapsed state independently of drag previews. */
export function useTreeExpansion({ props, rows, beforeBulkChange }) {
	const collapsed = ref(new Set());
	const isBranchExpanded = row => !collapsed.value.has(row.id);
	const canToggle = row => props.collapsible && !props.disabled && row.children.length > 0;

	function toggle(id) {
		const row = rows.value.find(row => row.id === id);
		if (!row || !canToggle(row)) return;
		const next = new Set(collapsed.value);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		collapsed.value = next;
	}

	/** Reveal the node and open its branch by expanding the entire path from the root. */
	function expandBranch(id) {
		if (!props.collapsible || props.disabled) return;
		const row = rows.value.find(row => row.id === id);
		if (!row) return;
		const next = new Set(collapsed.value);
		next.delete(row.id);
		for (const parent of row.parents) next.delete(parent.id);
		if (next.size !== collapsed.value.size) collapsed.value = next;
	}

	/** Keep nodes through the specified level visible and collapse branches from that level down. */
	function collapseAll(level = 1) {
		if (!props.collapsible || props.disabled || !Number.isInteger(level) || level < 1) return;
		beforeBulkChange(level);
		collapsed.value = new Set(rows.value.filter(row => row.depth >= level && row.children.length).map(row => row.id));
	}

	function expandAll() {
		if (!props.collapsible || props.disabled) return;
		beforeBulkChange();
		collapsed.value = new Set();
	}

	watch(() => props.collapsible, value => {
		if (!value) collapsed.value = new Set();
	}, { flush: 'sync' });

	return {
		isBranchExpanded,
		canToggle,
		toggle,
		expandBranch,
		collapseAll,
		expandAll,
	};
}
