import type * as TreeTypes from './mpTreeTypes.cjs';
import type { Component } from 'vue';

declare const FMpTree: Component;
declare namespace FMpTree {
	export type MpTreeId = TreeTypes.MpTreeId;
	export type MpTreePosition = TreeTypes.MpTreePosition;
	export type MpTreeItem = TreeTypes.MpTreeItem;
	export type MpTreeRow = TreeTypes.MpTreeRow;
	export type MpTreeDestination = TreeTypes.MpTreeDestination;
	export type MpTreeMove = TreeTypes.MpTreeMove;
	export type MpTreeExternalDrop = TreeTypes.MpTreeExternalDrop;
	export type MpTreeDrop = TreeTypes.MpTreeDrop;
	export type MpTreeDrag = TreeTypes.MpTreeDrag;
	export type MpTreeDragHandleBindings = TreeTypes.MpTreeDragHandleBindings;
	export type MpTreeRowContext = TreeTypes.MpTreeRowContext;
	export type MpTreeApi = TreeTypes.MpTreeApi;
	export type MpTreeTexts = TreeTypes.MpTreeTexts;
	export type MpTreeProps = TreeTypes.MpTreeProps;
}

export = FMpTree;
