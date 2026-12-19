import type { DefineSetupFnComponent, Slot, SlotsType } from 'vue';
import type { SelectOptionList } from './selectOptionTypes.cjs';

export type DataToolbarSize = 's' | 'm' | 'xl';

export interface DataToolbarTexts {
	toolbar?: string;
	filters?: string | ((count: number) => string);
	refresh?: string;
	save?: string;
	search?: string;
	menu?: string;
	action?: string;
	execute?: string;
	selected?: string | ((selected: number, total?: number) => string);
	allSelected?: string | ((total?: number) => string);
}

interface DataToolbarSelection {
	selectedCount?: number;
	totalCount?: number;
	allSelected: boolean;
}

interface DataToolbarControls {
	size: '2xs' | 's' | 'm';
	disabled: boolean;
}

export interface DataToolbarProps {
	size?: DataToolbarSize;
	disabled?: boolean;
	showFilters?: boolean;
	filterCount?: number;
	filtersOpen?: boolean;
	filtersControls?: string;
	showRefresh?: boolean;
	refreshing?: boolean;
	showSave?: boolean;
	saveDisabled?: boolean;
	saving?: boolean;
	showSearch?: boolean;
	searchTooltip?: string;
	actionOptions?: SelectOptionList;
	actionDisabled?: boolean;
	actionBusy?: boolean;
	selectedCount?: number;
	totalCount?: number;
	allSelected?: boolean;
	teleportTo?: string | HTMLElement;
	texts?: DataToolbarTexts;
	search?: string;
	action?: unknown;
	'onUpdate:search'?: (search: string) => void;
	'onUpdate:action'?: (action: unknown) => void;
	onToggleFilters?: () => void;
	onRefresh?: () => void;
	onSave?: () => void;
	onExecute?: (action: unknown) => void;
}

export declare const FDataToolbar: DefineSetupFnComponent<DataToolbarProps, {}, SlotsType<{
	controls?: Slot<DataToolbarControls>;
	actions?: Slot<DataToolbarControls & DataToolbarSelection>;
	selection?: Slot<DataToolbarSelection>;
	'menu-trigger'?: Slot<DataToolbarControls & { open: boolean; triggerAttrs: Record<string, unknown> }>;
	menu?: Slot<{ close: () => void; open: () => void }>;
}>>;
