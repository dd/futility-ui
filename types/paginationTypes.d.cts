import type { ComputedRef, DefineComponent } from 'vue';

export type PaginationSize = 's' | 'xs' | '2xs';

export interface PaginationModel {
	page: number;
	pageSize: number;
}

export interface PaginationRange {
	start: number;
	end: number;
	total: number;
}

export interface PaginationLabels {
	navigation: string;
	previous: string;
	next: string;
	pageSize: string;
	loadMore: string;
	page: (page: number) => string;
	range: (range: PaginationRange) => string;
}

type PageNumbers = {
	size?: PaginationSize;
	modelValue?: number;
	pageCount: number;
	disabled?: boolean;
	'onUpdate:modelValue'?: (page: number) => void;
};

type PaginationLoadingDirection = 'previous' | 'next' | null;

export declare const FPaginationNumbered: DefineComponent<PageNumbers & {
	labels?: Partial<Pick<PaginationLabels, 'navigation' | 'previous' | 'next' | 'page'>>;
}>;

export declare const FPaginationPrevNext: DefineComponent<PageNumbers & {
	appearance?: 'uniform' | 'accented';
	loadingDirection?: PaginationLoadingDirection;
	labels?: Partial<Pick<PaginationLabels, 'navigation' | 'previous' | 'next'>>;
}>;

export declare const FPaginationRow: DefineComponent<{
	size?: PaginationSize;
	modelValue?: PaginationModel;
	variant?: 'numbered' | 'prev-next' | 'more';
	prevNextAppearance?: 'uniform' | 'accented';
	total?: number;
	pageSizes?: number[];
	showPageSize?: boolean;
	showSummary?: boolean;
	disabled?: boolean;
	loading?: boolean;
	loadingDirection?: PaginationLoadingDirection;
	hasMore?: boolean;
	labels?: Partial<PaginationLabels>;
	'onUpdate:modelValue'?: (model: PaginationModel) => void;
	onLoadMore?: () => void;
}>;

export declare const FPaginationMore: DefineComponent<{
	size?: PaginationSize;
	hasMore?: boolean;
	disabled?: boolean;
	loading?: boolean;
	onLoadMore?: () => void;
}>;

export interface PaginationMoreRequest {
	page: number;
	direction: 'previous' | 'gap' | 'next';
}

type PaginationMoreLabel = string | ((request: PaginationMoreRequest & { remaining?: number }) => string);

export declare const FPaginationMoreContainer: DefineComponent<{
	size?: PaginationSize;
	pageCount: number;
	loadedPages: readonly number[];
	loadingPages?: readonly number[];
	disabled?: boolean;
	labels?: Partial<Record<PaginationMoreRequest['direction'], PaginationMoreLabel>>;
	onLoadPage?: (request: PaginationMoreRequest) => void;
}>;

interface PaginationRoute {
	path: string;
	hash: string;
	query: Record<string, string | null | (string | null)[] | undefined>;
}

interface PaginationRouter<Result> {
	push(location: PaginationRoute): Result;
	replace(location: PaginationRoute): Result;
}

interface PaginationQueryOptions {
	pageKey?: string;
	pageSizeKey?: string;
	defaultPageSize?: number;
	replace?: boolean;
}

/** Bind page and page size to a reactive Vue Router-compatible route. */
export declare function usePaginationQuery<Result>(
	route: PaginationRoute,
	router: PaginationRouter<Result>,
	options?: PaginationQueryOptions,
): {
	pagination: ComputedRef<PaginationModel>;
	setPagination: (model: PaginationModel) => Result | undefined;
};
