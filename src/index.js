import FIcon from './FIcon';
import FLoader from './FLoader';
import FButton from './FButton';
import FButtonText from './FButtonText';
import FCopyButton from './FCopyButton';
import FStack from './FStack';
import FSwitch from './forms/FSwitch';
import FCheckbox from './forms/FCheckbox';
import FFileSelect from './forms/FFileSelect';
import FFileSelectArea from './forms/FFileSelectArea';
import FInput from './forms/FInput';
import FInputAutocomplete from './forms/FInputAutocomplete';
import FTagInput from './forms/FTagInput';
import FTagPanel from './forms/FTagPanel';
import FMultiSelect from './forms/select/FMultiSelect';
import FMultiSelectCombo from './forms/select/FMultiSelectCombo';
import FSelect from './forms/select/FSelect';
import FSelectCombo from './forms/select/FSelectCombo';
import FRadioButton from './forms/FRadioButton';
import FControlLabel from './forms/FControlLabel';
import FDropdown from './FDropdown';
import FHeader from './FHeader';
import FHeaderNav from './FHeader/FHeaderNav.vue';
import FHeaderBurger from './FHeader/FHeaderBurger.vue';
import { useTranslatedNavigation } from './FHeader/useTranslatedNavigation';
import FTooltip from './FTooltip';
import { vTooltip } from './FTooltip/directive';
import FTextarea from './forms/FTextarea';
import FGenericForm from './forms/FGenericForm';
import FTabsContainer from './FTabs/FTabsContainer';
import FTab from './FTabs/FTab';
import FNumberPicker from './forms/FNumberPicker';
import FFormRow from './forms/FFormRow';
import FBooleanFlag from './FBooleanFlag';
import FPaginationNumbered from './FPaginationNumbered';
import FPaginationMore from './FPaginationMore';
import FPaginationPrevNext from './FPaginationPrevNext';
import FPaginationRow from './FPaginationRow';
import FPaginationMoreContainer from './FPaginationMoreContainer';
import { usePaginationQuery } from './FPaginationNumbered/usePaginationQuery';


const FSelectCustom = FSelect;


export {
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
	FMultiSelect,
	FMultiSelectCombo,
	FRadioButton,
	FSelect,
	FSelectCombo,
	FSelectCustom,
	FStack,
	FControlLabel,
	FTextarea,
	FDropdown,
	FHeader,
	FHeaderNav,
	FHeaderBurger,
	useTranslatedNavigation,
	FTooltip,
	vTooltip,
	FNumberPicker,
	FGenericForm,
	FTabsContainer,
	FTab,
	FFormRow,
	FBooleanFlag,
	FPaginationNumbered,
	FPaginationMore,
	FPaginationPrevNext,
	FPaginationRow,
	FPaginationMoreContainer,
	usePaginationQuery,
};

export const version = __VERSION__;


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
	FMultiSelect,
	FMultiSelectCombo,
	FRadioButton,
	FSelect,
	FSelectCombo,
	FSelectCustom,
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
	FPaginationNumbered,
	FPaginationMore,
	FPaginationPrevNext,
	FPaginationRow,
	FPaginationMoreContainer,
};

/** Register the components provided by the root entry. */
export const install = (app) => {
	Object.keys(components).forEach((key) => {
		app.component(key, components[key]);
	});
	app.directive('tooltip', vTooltip);
};
