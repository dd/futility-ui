import type { Component, DefineComponent, DefineSetupFnComponent, Slot, SlotsType } from 'vue';

export type {
	SelectOption,
	SelectOptionGroup,
	SelectOptionList,
} from './selectOptionTypes.cjs';

export declare const FBooleanFlag: Component;
export declare const FButton: Component;
export declare const FButtonText: Component;
export declare const FCheckbox: Component;
export declare const FControlLabel: Component;
export declare const FCopyButton: Component;
export declare const FDropdown: Component;
interface FileSelectProps {
	modelValue?: File[];
	accept?: string;
	multiple?: boolean;
	disabled?: boolean;
	error?: boolean;
	'onUpdate:modelValue'?: (files: File[]) => void;
	onSelected?: (files: FileList) => void;
	onRejected?: (files: File[]) => void;
}

interface FileSelectLabels {
	browse?: string;
	count?: (count: number) => string;
}

export declare const FFileSelect: DefineComponent<FileSelectProps & {
	labels?: FileSelectLabels & { empty?: string };
}>;

export declare const FFileSelectArea: DefineSetupFnComponent<FileSelectProps & {
	hint?: string;
	success?: boolean;
	browseColor?: string;
	browseSize?: '3xs' | '2xs' | 'xs' | 's' | 'm' | 'l' | 'xl';
	labels?: FileSelectLabels & { prompt?: string };
}, {}, SlotsType<{
	actions?: Slot<{ openPicker: () => void; disabled: boolean }>;
}>>;

export declare const FFormRow: Component;
export declare const FGenericForm: Component;
export declare const FHeader: Component;
export declare const FHeaderBurger: Component;
export declare const FHeaderNav: Component;
export declare const FIcon: DefineComponent<{
	name: string;
	size?: number;
	strokeWidth?: number;
	strokeMode?: 'fixed' | 'scaled';
}>;
export declare const FInput: Component;
export declare const FInputAutocomplete: Component;
export declare const FLoader: Component;
export declare const FMultiSelect: Component;
export declare const FMultiSelectCombo: Component;
export declare const FNumberPicker: Component;
export {
	FPaginationNumbered,
	FPaginationMore,
	FPaginationPrevNext,
	FPaginationRow,
	FPaginationMoreContainer,
	usePaginationQuery,
	type PaginationLabels,
	type PaginationModel,
	type PaginationMoreRequest,
	type PaginationRange,
	type PaginationSize,
} from './paginationTypes.cjs';
export declare const FRadioButton: Component;
export declare const FSelect: Component;
export declare const FSelectCombo: Component;
/** @deprecated Use FSelect. */
export declare const FSelectCustom: typeof FSelect;
export declare const FStack: Component;
export declare const FSwitch: Component;
export declare const FTab: Component;
export declare const FTagInput: Component;
export declare const FTagPanel: DefineSetupFnComponent<{
	modelValue?: unknown[];
	optionList?: import('./selectOptionTypes.cjs').SelectOptionList;
	label?: string;
	size?: 's' | 'm' | 'xl';
	chipColor?: string;
	maxVisiblePx?: number | null;
	error?: boolean;
	disabled?: boolean;
	readonly?: boolean;
	texts?: {
		selectAll?: string;
		clear?: string;
		expand?: string | ((count: number) => string);
		collapse?: string;
		hiddenOptions?: (count: number) => string;
		hiddenSelected?: (count: number) => string;
		empty?: string;
	};
	'onUpdate:modelValue'?: (values: unknown[]) => void;
}, {}, SlotsType<{
	control?: Slot<{ selected: unknown[]; selectAll: () => void; clear: () => void; actionColor: 'gray-100' | 'red'; actionSize: '2xs' | 's' | 'm' }>;
}>>;
export declare const FTabsContainer: Component;
export declare const FTextarea: Component;
export declare const FTooltip: Component;
export declare const install: any;
export declare const useTranslatedNavigation: any;
export declare const vTooltip: any;
export declare const version: any;

export type { MpTreeId, MpTreePosition, MpTreeItem, MpTreeRow, MpTreeDestination, MpTreeMove, MpTreeExternalDrop, MpTreeDrop, MpTreeDrag, MpTreeRowContext, MpTreeDragHandleBindings, MpTreeApi, MpTreeProps, MpTreeTexts } from './mpTreeTypes.cjs';
