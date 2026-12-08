import { blend, formatRgb, parse, rgb as toRgb, wcagContrast, type Color } from 'culori'

/** Parses a CSS color, failing loudly: a token that doesn't parse can't be measured. */
export function color(value: string): Color {
	const parsed = parse(value)
	if (!parsed) throw new Error(`Not a literal CSS color: ${value}`)
	return parsed
}

/**
 * A (possibly translucent) colour as it actually renders over an opaque
 * background, as an opaque CSS color.
 */
export function flatten(foreground: string, background: string): string {
	return formatRgb(blend([color(background), color(foreground)], 'normal'))
}

/** WCAG 2.x contrast of a foreground rendered over an opaque background. */
export function contrast(foreground: string, background: string): number {
	return wcagContrast(flatten(foreground, background), color(background))
}

/** Largest gap between the 0-255 RGB channels of a colour (0 = perfectly neutral). */
export function channelSpread(value: string): number {
	const { r, g, b } = toRgb(color(value))
	const channels = [r, g, b].map((channel) => Math.round(channel * 255))
	return Math.max(...channels) - Math.min(...channels)
}
