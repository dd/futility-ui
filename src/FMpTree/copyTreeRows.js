/** Copy the selected portions of visible labels with their tree connectors. */
export function copyTreeRows(event, rows, getRowElement) {
	if (!event.clipboardData || event.defaultPrevented ||
		event.target.closest?.('input, textarea, [contenteditable]:not([contenteditable="false"])')) return;
	const selection = event.currentTarget.ownerDocument.getSelection();
	if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return;
	const range = selection.getRangeAt(0);
	if (!event.currentTarget.contains(range.commonAncestorContainer)) return;

	const lines = [];
	for (const row of rows) {
		const content = getRowElement(row.id)?.querySelector('.fui-mptree-content');
		if (!content || !range.intersectsNode(content)) continue;

		// Clip the selection to this row so partial selections copy exactly the selected label text.
		const selected = event.currentTarget.ownerDocument.createRange();
		selected.selectNodeContents(content);
		if (range.compareBoundaryPoints(Range.START_TO_START, selected) > 0) {
			selected.setStart(range.startContainer, range.startOffset);
		}
		if (range.compareBoundaryPoints(Range.END_TO_END, selected) < 0) {
			selected.setEnd(range.endContainer, range.endOffset);
		}
		const label = selected.toString().trim().replace(/\s+/g, ' ');
		if (!label) continue;

		const indent = row.parents.slice(1).map(parent => parent.next ? '│' : ' ').join('');
		const connector = row.parent ? row.next ? '├' : '└' : '';
		lines.push(indent + connector + label);
	}
	if (lines.length < 2) return;
	event.clipboardData.setData('text/plain', lines.join('\n'));
	event.preventDefault();
}
