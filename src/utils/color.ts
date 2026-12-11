/**
 * Turns a stored colour (six or three hex digits, with or without the hash, empty or null) into a CSS hex colour,
 * or undefined when none is set. Apps keep user-chosen colours (labels, projects) as hex.
 */
export function toCssHex(color: string | null | undefined): string | undefined {
	if (!color || color === '#') return undefined
	const hex = color.startsWith('#') ? color.slice(1) : color
	return /^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(hex) ? `#${hex}` : undefined
}

function linear(channel: number): number {
	const value = channel / 255
	return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

/**
 * The ink that reads on a user-chosen background: `black` on light colours, `white` on dark
 * ones, switching at the luminance where both contrast equally (sqrt(1.05 * 0.05) - 0.05), so
 * the pick always has at least 4.58:1. Without a usable colour it answers `black`.
 */
export function contrastInk(background: string | null | undefined): 'black' | 'white' {
	const hex = toCssHex(background)
	if (!hex) return 'black'
	const full = hex.length === 4 ? `#${[...hex.slice(1)].map((digit) => digit + digit).join('')}` : hex
	const rgb = Number.parseInt(full.slice(1, 7), 16)
	const luminance = 0.2126 * linear((rgb >> 16) & 0xff) + 0.7152 * linear((rgb >> 8) & 0xff) + 0.0722 * linear(rgb & 0xff)
	return luminance > 0.1791 ? 'black' : 'white'
}
