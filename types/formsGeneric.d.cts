import type { Component, ComputedRef, Ref, WritableComputedRef } from 'vue';

export declare const FGenericForm: Component;

export interface FormFieldMetadata {
	fieldName: string;
	default?: unknown;
	disabled?: boolean;
	readonly?: boolean;
	required?: boolean;
	allowNull?: boolean;
	attrs?: Record<string, unknown>;
	[key: string]: unknown;
}

export interface FormMetadataEntry {
	type: string;
	fields: readonly FormFieldMetadata[];
	[key: string]: unknown;
}

export interface FormWidgetConfig {
	component?: Component;
	normalize?: (value: any, field: FormFieldMetadata, entry: FormMetadataEntry) => unknown;
	isEqual?: (current: any, original: any, field: FormFieldMetadata, entry: FormMetadataEntry) => boolean;
}

export type FormWidgetRegistry = Record<string, FormWidgetConfig>;

export declare const DEFAULT_WIDGETS: FormWidgetRegistry;
export declare const LAYOUT_CHOICES: string[];
export declare const SIZE_CHOICES: string[];
export declare const INPUT_WIDGET_TYPES: readonly string[];
export declare const WIDGET_PROPS: {
	meta: { type: ObjectConstructor; required: true };
	layout: { type: StringConstructor; default: string };
	size: { type: StringConstructor; default: string };
	fieldErrors: { type: ObjectConstructor; default: () => Record<string, string> };
};
export declare const WIDGET_EMITS: string[];

export interface FormWidgetProps {
	meta: FormMetadataEntry;
	fieldErrors?: Record<string, string | null | undefined>;
}

export declare function useWidget(model: Ref<Record<string, unknown>>, props: FormWidgetProps): {
	fields: ComputedRef<readonly FormFieldMetadata[]>;
	getFieldMeta: (fieldName: string) => ComputedRef<FormFieldMetadata | undefined>;
	error: ComputedRef<boolean>;
};

export declare function useWidgetField(model: Ref<Record<string, unknown>>, props: FormWidgetProps, meta: ComputedRef<FormFieldMetadata | undefined>): {
	id: ComputedRef<string>;
	name: ComputedRef<string | undefined>;
	value: WritableComputedRef<unknown>;
	attrs: ComputedRef<Record<string, unknown>>;
	disabled: ComputedRef<boolean>;
	readonly: ComputedRef<boolean>;
	required: ComputedRef<boolean>;
	allowNull: ComputedRef<boolean>;
	error: ComputedRef<boolean>;
	errorText: ComputedRef<string | null>;
};

export declare function getFormDefaults(meta: readonly FormMetadataEntry[], widgets?: FormWidgetRegistry): Record<string, unknown>;
export declare function getDiff(meta: readonly FormMetadataEntry[], currentData: Record<string, unknown>, originalData: Record<string, unknown>, widgets?: FormWidgetRegistry): Record<string, unknown>;
export declare function getDataForQuery(meta: readonly FormMetadataEntry[], currentData: Record<string, unknown>, widgets?: FormWidgetRegistry): Record<string, unknown>;
