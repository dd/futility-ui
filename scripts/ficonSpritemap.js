import VitePluginSvgSpritemap from '@spiriit/vite-plugin-svg-spritemap';

const prefix = 'ficon-';

const configurableStroke = {
	name: 'configurableStroke',
	fn: () => ({
		element: {
			enter({ attributes }) {
				if (!attributes.stroke || attributes.stroke === 'none') return;

				const width = attributes['stroke-width'] ?? '1';
				const effect = attributes['vector-effect'] ?? 'none';
				// The referenced shapes resolve these properties on each <use> instance.
				attributes.style = [
					`stroke-width:var(--fui-icon-stroke-width,${width})`,
					`vector-effect:var(--fui-icon-vector-effect,${effect})`,
					attributes.style,
				].filter(Boolean).join(';');
			},
		},
	}),
};

/**
 * Builds the external SVG sprite referenced by FIcon's `<use>` elements.
 * The SVGO transform lets each stroked shape use the stroke width and scaling
 * mode set by its FIcon instance. The sprite falls back to the source SVG's
 * stroke settings when those values are omitted.
 */
export default function ficonSpritemap() {
	return VitePluginSvgSpritemap('./src/FIcon/icons/*.svg', {
		prefix,
		output: {
			name: 'sprite.svg',
			filename: 'sprite[extname]',
			use: false,
			view: false,
		},
		svgo: {
			plugins: [
				{
					name: 'preset-default',
					params: {
						overrides: {
							removeEmptyAttrs: false,
							moveGroupAttrsToElems: false,
							collapseGroups: false,
							cleanupIds: { preservePrefixes: [prefix] },
						},
					},
				},
				configurableStroke,
			],
		},
	});
}
