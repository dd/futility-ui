import type { Component } from 'vue';

export type MpTreeId = string | number;
export type MpTreePosition = 'before' | 'inside' | 'after';
export type MpTreeItem = Record<string, unknown>;

/** Derived row metadata. Parent/child links are circular; serialize IDs for server requests. */
export interface MpTreeRow {
	id: MpTreeId;
	item: MpTreeItem;
	index: number;
	depth: number;
	parent: MpTreeRow | null;
	parents: MpTreeRow[];
	children: MpTreeRow[];
	childs: MpTreeRow[];
	prevent: MpTreeRow | null;
	next: MpTreeRow | null;
	path: unknown;
	readonly allChildCount: number;
	end: number;
}

export interface MpTreeDestination {
	target: MpTreeRow | null;
	position: MpTreePosition;
	parent: MpTreeRow | null;
	index: number;
	depth: number;
	event?: DragEvent;
}

export interface MpTreeMove extends MpTreeDestination {
	kind: 'internal';
	source: MpTreeRow;
	branch: MpTreeRow[];
	toIndex: number;
	/** Proposed order and depths; materialized paths and other server fields are preserved. */
	items: MpTreeItem[];
}

export interface MpTreeExternalDrop extends MpTreeDestination {
	kind: 'external';
	payload: unknown;
}

export type MpTreeDrop = MpTreeMove | MpTreeExternalDrop;
export type MpTreeDrag = (
	| { kind: 'internal'; sourceId: MpTreeId }
	| { kind: 'external'; payload: unknown }
) & { destination: MpTreeDrop | null };

/** Bind these attributes and listeners to the custom drag handle's button. */
export interface MpTreeDragHandleBindings {
	draggable: boolean;
	disabled: boolean;
	'aria-label': string;
	onDragstart(event: DragEvent): void;
	onDragend(): void;
	onKeydown(event: KeyboardEvent): void;
}

export interface MpTreeRowContext {
	row: MpTreeRow;
	item: MpTreeItem;
	dragBindings: MpTreeDragHandleBindings;
	expanded: boolean;
	canToggle: boolean;
	dragging: boolean;
	dropPosition: MpTreePosition | null;
	toggle(): void;
}

/** Template-ref API for native or application-owned drag interactions. */
export interface MpTreeApi {
	startDrag(id: MpTreeId, event?: DragEvent): boolean;
	beginExternalDrag(payload: unknown, event?: DragEvent): boolean;
	previewDrop(targetId: MpTreeId | null, position?: MpTreePosition, event?: DragEvent): MpTreeDrop | null;
	commitDrop(targetId: MpTreeId | null, position?: MpTreePosition, event?: DragEvent): boolean;
	endDrag(): void;
	toggle(id: MpTreeId): void;
	/** Expand the node and its ancestors. Requires an interactive, collapsible tree. */
	expandBranch(id: MpTreeId): void;
	/** Keep nodes through this level visible. Defaults to root level. Requires collapsible. */
	collapseAll(level?: number): void;
	/** Expand every branch. Requires collapsible. */
	expandAll(): void;
	readonly drag: MpTreeDrag | null;
}

/** Optional overrides for the tree's messages and accessible control labels. */
export interface MpTreeTexts {
	noItems?: string;
	saving?: string;
	invalidData?: string;
	/** Replaces the built-in validation details shown below the error title. */
	invalidDataMessage?: string;
	collapseBranch?: string;
	expandBranch?: string;
	/** Drag handle label. Use {label} to insert the item's label. */
	moveBranch?: string;
	branchMoveRequested?: string;
	externalDropRequested?: string;
}

export interface MpTreeProps {
	items?: MpTreeItem[];
	idParam?: string;
	pathParam?: string;
	depthParam?: string;
	labelParam?: string;
	ariaLabel?: string;
	texts?: MpTreeTexts;
	rowComponent?: Component;
	disabled?: boolean;
	busy?: boolean;
	collapsible?: boolean;
	showToggle?: boolean;
	dragHandle?: boolean | 'custom';
	/** Use Alt with arrow keys by default, disable with false, or supply an exact modifier combination. */
	keyboardMove?: boolean | readonly ('Alt' | 'Control' | 'Meta' | 'Shift')[];
	canDrag?: (row: MpTreeRow) => boolean;
	canDrop?: (context: MpTreeDrop) => boolean;
}
