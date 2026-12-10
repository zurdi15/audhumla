import { h, type FunctionalComponent, type SVGAttributes } from 'vue'

type Shape = ['path', { d: string }] | ['circle', { cx: number; cy: number; r: number }]

/**
 * The few glyphs the components draw themselves, so the library needs no icon
 * package. Same contract as lucide icons (24-unit viewBox, currentColor stroke,
 * `stroke-width` attribute), so they sit next to an app's own icons unnoticed.
 */
function glyph(name: string, shapes: Shape[]): FunctionalComponent<SVGAttributes> {
	const component: FunctionalComponent<SVGAttributes> = (_, { attrs }) =>
		h(
			'svg',
			{
				xmlns: 'http://www.w3.org/2000/svg',
				viewBox: '0 0 24 24',
				fill: 'none',
				stroke: 'currentColor',
				'stroke-width': 1.75,
				'stroke-linecap': 'round',
				'stroke-linejoin': 'round',
				...attrs,
			},
			shapes.map(([tag, props]) => h(tag, props)),
		)
	component.displayName = name
	return component
}

const ring: Shape = ['circle', { cx: 12, cy: 12, r: 9 }]

export const CheckGlyph = glyph('CheckGlyph', [['path', { d: 'M20 6 9 17l-5-5' }]])
export const MinusGlyph = glyph('MinusGlyph', [['path', { d: 'M5 12h14' }]])
export const CloseGlyph = glyph('CloseGlyph', [
	['path', { d: 'M18 6 6 18' }],
	['path', { d: 'm6 6 12 12' }],
])
export const InfoGlyph = glyph('InfoGlyph', [ring, ['path', { d: 'M12 16v-4' }], ['path', { d: 'M12 8h.01' }]])
export const SuccessGlyph = glyph('SuccessGlyph', [ring, ['path', { d: 'm8.5 12 2.5 2.5 4.5-5' }]])
export const WarningGlyph = glyph('WarningGlyph', [
	['path', { d: 'M10.3 4.2 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z' }],
	['path', { d: 'M12 9.5v3.5' }],
	['path', { d: 'M12 16.8h.01' }],
])
export const DangerGlyph = glyph('DangerGlyph', [ring, ['path', { d: 'M12 7.5v5' }], ['path', { d: 'M12 16h.01' }]])
export const ChevronDownGlyph = glyph('ChevronDownGlyph', [['path', { d: 'm6 9 6 6 6-6' }]])
export const ChevronsUpDownGlyph = glyph('ChevronsUpDownGlyph', [
	['path', { d: 'm7 15 5 5 5-5' }],
	['path', { d: 'm7 9 5-5 5 5' }],
])
export const SearchGlyph = glyph('SearchGlyph', [
	['circle', { cx: 11, cy: 11, r: 8 }],
	['path', { d: 'm21 21-4.3-4.3' }],
])
export const PlusGlyph = glyph('PlusGlyph', [
	['path', { d: 'M5 12h14' }],
	['path', { d: 'M12 5v14' }],
])
export const UploadGlyph = glyph('UploadGlyph', [
	['path', { d: 'M12 15V3' }],
	['path', { d: 'm7 8 5-5 5 5' }],
	['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
])
