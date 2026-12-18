import type { Component, DefineComponent, DefineSetupFnComponent, Slot, SlotsType } from 'vue';

export type {
	SelectOption,
	SelectOptionGroup,
	SelectOptionList,
} from './selectOptionTypes.cjs';

export declare const FCheckbox: Component;
export declare const FControlLabel: Component;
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
export declare const FInput: Component;
export declare const FInputAutocomplete: Component;
export declare const FMultiSelect: Component;
export declare const FMultiSelectCombo: Component;
export declare const FNumberPicker: Component;
export declare const FRadioButton: Component;
export declare const FSelect: Component;
export declare const FSelectCombo: Component;
export declare const FSwitch: Component;
export declare const FTagInput: Component;
interface TagPanelProps {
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
}

export declare const FTagPanel: DefineSetupFnComponent<TagPanelProps, {}, SlotsType<{
	control?: Slot<{ selected: unknown[]; selectAll: () => void; clear: () => void; actionColor: 'gray-100' | 'red'; actionSize: '2xs' | 's' | 'm' }>;
}>>;
export declare const FTagFilter: DefineSetupFnComponent<TagPanelProps & {
	exclude?: boolean;
	modeDisabled?: boolean;
	modeReadonly?: boolean;
	modeTexts?: {
		modeLabel?: string;
		include?: string;
		exclude?: string;
		clear?: string;
	};
	'onUpdate:exclude'?: (exclude: boolean) => void;
}>;
export declare const FTextarea: Component;
