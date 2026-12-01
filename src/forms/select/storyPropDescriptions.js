// Storybook's Vue docgen skips defineModel and props imported through a spread.
export function readPropDescriptions(source) {
	const definitions = /\/\*\*((?:[^*]|\*(?!\/))*)\*\/\s*(?:(\w+):|const \w+ = defineModel\((?:'(\w+)'|\{))/g;

	return Object.fromEntries(Array.from(source.matchAll(definitions), ([, comment, prop, model]) => [
		prop ?? model ?? 'modelValue',
		{ description: comment.replace(/^\s*\* ?/gm, '').trim() },
	]));
}
