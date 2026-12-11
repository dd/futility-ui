import FIcon from './FIcon';
import FMpTree from './FMpTree';
import FLoader from './FLoader';
import FButton from './FButton';
import FButtonText from './FButtonText';
import FStack from './FStack';
import FSwitch from './forms/FSwitch';
import FCheckbox from './forms/FCheckbox';
import FInput from './forms/FInput';
import FInputAutocomplete from './forms/FInputAutocomplete';
import FTagInput from './forms/FTagInput';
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
import FModal from './FModal';
import { useFModal } from './FModal/useFModal';
import { useFModalDialog } from './FModal/useFModalDialog';
import FMLayoutDefault from './FModal/layouts/FMLayoutDefault';
import FMLayoutForm from './FModal/layouts/FMLayoutForm';
import FMLayoutDialog from './FModal/layouts/FMLayoutDialog';
import FTooltip from './FTooltip';
import { vTooltip } from './FTooltip/directive';
import FTextarea from './forms/FTextarea';
import FGenericForm from './forms/FGenericForm';
import FTabsContainer from './FTabs/FTabsContainer';
import FTab from './FTabs/FTab';
import FNumberPicker from './forms/FNumberPicker';
import FFormRow from './forms/FFormRow';
import FBooleanFlag from './FBooleanFlag';


const FSelectCustom = FSelect;


export {
	FIcon,
	FMpTree,
	FLoader,
	FButton,
	FButtonText,
	FSwitch,
	FCheckbox,
	FInput,
	FInputAutocomplete,
	FTagInput,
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
	FModal,
	useFModal,
	useFModalDialog,
	FMLayoutDefault,
	FMLayoutForm,
	FMLayoutDialog,
	FTooltip,
	vTooltip,
	FNumberPicker,
	FGenericForm,
	FTabsContainer,
	FTab,
	FFormRow,
	FBooleanFlag,
};

export const version = __VERSION__;


const components = {
	FIcon,
	FMpTree,
	FLoader,
	FButton,
	FButtonText,
	FSwitch,
	FCheckbox,
	FInput,
	FInputAutocomplete,
	FTagInput,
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
	FModal,
	FMLayoutDefault,
	FMLayoutForm,
	FMLayoutDialog,
	FTooltip,
	FNumberPicker,
	FGenericForm,
	FTabsContainer,
	FTab,
	FFormRow,
	FBooleanFlag,
};

export const install = (app) => {
	Object.keys(components).forEach((key) => {
		app.component(key, components[key]);
	});
	app.directive('tooltip', vTooltip);
};
