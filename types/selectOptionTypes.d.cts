/** A selectable row. Additional fields are available to custom row renderers. */
export interface SelectOption<TValue = unknown> {
	value: TValue;
	label?: string;
	disabled?: boolean;
	options?: never;
	[field: string]: unknown;
}

/** Groups contain option rows in display order and may appear alongside individual rows. */
export interface SelectOptionGroup<TValue = unknown> {
	key?: string | number;
	label: string;
	options: readonly SelectOption<TValue>[];
	[field: string]: unknown;
}

export type SelectOptionList<TValue = unknown> =
	readonly (SelectOption<TValue> | SelectOptionGroup<TValue>)[];
