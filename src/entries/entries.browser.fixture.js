import * as core from '../index.js';
import * as forms from './forms.js';
import * as generic from './generic.js';
import * as tables from './tables.js';
import * as navigation from './navigation.js';
import * as overlays from './overlays.js';
import * as modal from './modal.js';
import { install } from './plugin.js';

window.entryFixture = () => {
	const registered = {};
	const directives = {};
	install({
		component: (name, component) => { registered[name] = component; },
		directive: (name, directive) => { directives[name] = directive; },
	});

	const { version, ...coreComponents } = core;
	const grouped = { ...coreComponents, ...forms, ...tables, ...navigation, ...overlays, FGenericForm: generic.FGenericForm };
	return {
		rootNames: Object.keys(core).sort(),
		groupNames: Object.keys(grouped).sort(),
		registeredNames: Object.keys(registered).sort(),
		sameComponents: Object.entries(registered).every(([name, component]) => grouped[name] === component),
		tooltip: directives.tooltip === overlays.vTooltip && Object.keys(directives).length === 1,
		modalNames: Object.keys(modal).sort(),
		genericNames: Object.keys(generic).sort(),
		genericDefaults: generic.getFormDefaults([{ type: 'text', fields: [{ fieldName: 'name' }] }], generic.DEFAULT_WIDGETS),
	};
};
