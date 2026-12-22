/**
 * Turns a stored colour (six or three hex digits, with or without the hash, empty or null) into a CSS hex colour,
 * or undefined when none is set. Apps keep user-chosen colours (labels, projects) as hex.
 */
export function toCssHex(color: string | null | undefined): string | undefined {
	if (!color || color === '#') return undefined
	const hex = color.startsWith('#') ? color.slice(1) : color
	return /^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(hex) ? `#${hex}` : undefined
}

const COLOR_FUNCTION = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^()]*\)$/i

/**
 * Turns a stored colour into CSS: hex as `toCssHex` reads it, or a colour function (`oklch(…)`,
 * `rgb(…)`, `hsl(…)`…) as it is. Undefined when none is set or it is not a colour.
 */
export function toCssColor(color: string | null | undefined): string | undefined {
	const trimmed = color?.trim()
	if (!trimmed) return undefined
	return COLOR_FUNCTION.test(trimmed) ? trimmed : toCssHex(trimmed)
}

function linear(channel: number): number {
	const value = channel / 255
	return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function relativeLuminance(color: string): number | undefined {
	const hex = toCssHex(color)
	if (hex) {
		const full = hex.length === 4 ? `#${[...hex.slice(1)].map((digit) => digit + digit).join('')}` : hex
		const rgb = Number.parseInt(full.slice(1, 7), 16)
		return 0.2126 * linear((rgb >> 16) & 0xff) + 0.7152 * linear((rgb >> 8) & 0xff) + 0.0722 * linear(rgb & 0xff)
	}
	// OKLab's lightness is the cube root of luminance (exactly for greys, closely for colours).
	const ok = /^okl(?:ab|ch)\(\s*([\d.]+)(%?)/i.exec(color)
	if (ok) return (Number(ok[1]) / (ok[2] ? 100 : 1)) ** 3
	const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(color)
	if (rgb) return 0.2126 * linear(Number(rgb[1])) + 0.7152 * linear(Number(rgb[2])) + 0.0722 * linear(Number(rgb[3]))
	return undefined
}

/**
 * The ink that reads on a user-chosen background: `black` on light colours, `white` on dark
 * ones, switching at the luminance where both contrast equally (sqrt(1.05 * 0.05) - 0.05), so
 * the pick always has at least 4.58:1. Takes hex, `rgb()`, `oklch()` and `oklab()`; without a
 * colour it can read it answers `black`.
 */
export function contrastInk(background: string | null | undefined): 'black' | 'white' {
	const color = toCssColor(background)
	const luminance = color === undefined ? undefined : relativeLuminance(color)
	if (luminance === undefined) return 'black'
	return luminance > 0.1791 ? 'black' : 'white'
}
