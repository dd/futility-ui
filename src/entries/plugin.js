import {
	FIcon,
	FLoader,
	FButton,
	FButtonText,
	FCopyButton,
	FStack,
	FBooleanFlag,
} from '../index.js';
import {
	FSwitch,
	FCheckbox,
	FFileSelect,
	FFileSelectArea,
	FInput,
	FInputAutocomplete,
	FTagInput,
	FTagPanel,
	FTagFilter,
	FMultiSelect,
	FMultiSelectCombo,
	FRadioButton,
	FSelect,
	FSelectCombo,
	FControlLabel,
	FTextarea,
	FNumberPicker,
	FFormRow,
} from './forms.js';
import {
	FDataToolbar,
	FPaginationNumbered,
	FPaginationMore,
	FPaginationPrevNext,
	FPaginationRow,
	FPaginationMoreContainer,
} from './tables.js';
import {
	FHeader,
	FHeaderNav,
	FHeaderBurger,
	FTabsContainer,
	FTab,
} from './navigation.js';
import {
	FDropdown,
	FTooltip,
	vTooltip,
} from './overlays.js';
import FGenericForm from '../forms/FGenericForm';


const components = {
	FIcon,
	FLoader,
	FButton,
	FButtonText,
	FCopyButton,
	FSwitch,
	FCheckbox,
	FFileSelect,
	FFileSelectArea,
	FInput,
	FInputAutocomplete,
	FTagInput,
	FTagPanel,
	FTagFilter,
	FMultiSelect,
	FMultiSelectCombo,
	FRadioButton,
	FSelect,
	FSelectCombo,
	FStack,
	FControlLabel,
	FTextarea,
	FDropdown,
	FHeader,
	FHeaderNav,
	FHeaderBurger,
	FTooltip,
	FNumberPicker,
	FGenericForm,
	FTabsContainer,
	FTab,
	FFormRow,
	FBooleanFlag,
	FDataToolbar,
	FPaginationNumbered,
	FPaginationMore,
	FPaginationPrevNext,
	FPaginationRow,
	FPaginationMoreContainer,
};

/** Register the components provided by the global plugin. */
export const install = (app) => {
	Object.keys(components).forEach((key) => {
		app.component(key, components[key]);
	});
	app.directive('tooltip', vTooltip);
};
