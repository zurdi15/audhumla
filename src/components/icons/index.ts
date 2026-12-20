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
export const BanGlyph = glyph('BanGlyph', [ring, ['path', { d: 'm4.9 4.9 14.2 14.2' }]])
export const PipetteGlyph = glyph('PipetteGlyph', [
	['path', { d: 'm2 22 1-1h3l9-9' }],
	['path', { d: 'M3 21v-3l9-9' }],
	['path', { d: 'm15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z' }],
])
export const ChevronLeftGlyph = glyph('ChevronLeftGlyph', [['path', { d: 'm15 18-6-6 6-6' }]])
export const ChevronRightGlyph = glyph('ChevronRightGlyph', [['path', { d: 'm9 18 6-6-6-6' }]])

export const CalendarGlyph = glyph('CalendarGlyph', [
	['path', { d: 'M8 2v4' }],
	['path', { d: 'M16 2v4' }],
	['path', { d: 'M3 10h18' }],
	['path', { d: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z' }],
])
export const ClockGlyph = glyph('ClockGlyph', [ring, ['path', { d: 'M12 7v5l3 3' }]])

export const EyeGlyph = glyph('EyeGlyph', [
	['path', { d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0' }],
	['circle', { cx: 12, cy: 12, r: 3 }],
])
export const EyeOffGlyph = glyph('EyeOffGlyph', [
	['path', { d: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49' }],
	['path', { d: 'M14.084 14.158a3 3 0 0 1-4.242-4.242' }],
	['path', { d: 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143' }],
	['path', { d: 'm2 2 20 20' }],
])
// Lucide's copy, wrap-text and arrow-down-to-line, for the log view's tools.
export const CopyGlyph = glyph('CopyGlyph', [
	['path', { d: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z' }],
	['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }],
])
export const WrapTextGlyph = glyph('WrapTextGlyph', [
	['path', { d: 'M3 6h18' }],
	['path', { d: 'M3 12h15a3 3 0 1 1 0 6h-4' }],
	['path', { d: 'm16 16-2 2 2 2' }],
	['path', { d: 'M3 18h7' }],
])
export const ArrowDownToLineGlyph = glyph('ArrowDownToLineGlyph', [
	['path', { d: 'M12 17V3' }],
	['path', { d: 'm6 11 6 6 6-6' }],
	['path', { d: 'M19 21H5' }],
])
