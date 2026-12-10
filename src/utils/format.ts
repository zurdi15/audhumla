/*
 * Sizes, speeds and durations in the reader's language, through Intl: "4,8 MB", "12,3 MB/s",
 * "1 h 5 min". Pass the app's locale; without one, the runtime's.
 */

const BYTE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

function scaled(bytes: number): { value: number; unit: (typeof BYTE_UNITS)[number] } {
	let value = bytes
	let index = 0
	// Powers of 1000, as a phone's file manager counts: "MB" then means what it says.
	while (value >= 1000 && index < BYTE_UNITS.length - 1) {
		value /= 1000
		index++
	}
	return { value, unit: BYTE_UNITS[index]! }
}

function amount(value: number, unit: string, locale: string | undefined, whole: boolean): string {
	// One decimal while it says something (4.8 MB, 12.3 MB), none past 100 or for bytes.
	const digits = whole || value >= 100 ? 0 : 1
	return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: digits }).format(value)
}

/** A size: "4,8 MB". A dash for what is not a size. */
export function formatBytes(bytes: number, locale?: string): string {
	if (!Number.isFinite(bytes) || bytes < 0) return '—'
	const { value, unit } = scaled(bytes)
	return amount(value, unit, locale, unit === 'byte')
}

/** A speed from bytes per second: "12,3 MB/s". A dash for what is not a speed. */
export function formatRate(bytesPerSecond: number, locale?: string): string {
	if (!Number.isFinite(bytesPerSecond) || bytesPerSecond < 0) return '—'
	const { value, unit } = scaled(bytesPerSecond)
	return amount(value, `${unit}-per-second`, locale, unit === 'byte')
}

/**
 * A length of time, as precise as it is worth reading: seconds under a minute, minutes under
 * an hour, then hours and minutes ("40 s", "3 min", "1 h 5 min").
 *
 * `estimate`, for a time left: under a minute it goes up in steps of 5 s, so a figure that is
 * only a guess does not tick every second.
 */
export function formatDuration(seconds: number, locale?: string, options: { estimate?: boolean } = {}): string {
	if (!Number.isFinite(seconds) || seconds < 0) return '—'
	const part = (value: number, unit: string) =>
		new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short', maximumFractionDigits: 0 }).format(value)
	const shown = options.estimate ? Math.max(5, Math.ceil(seconds / 5) * 5) : Math.round(seconds)
	if (shown < 60) return part(shown, 'second')
	const minutes = Math.max(1, Math.round(seconds / 60))
	if (minutes < 60) return part(minutes, 'minute')
	const hours = Math.floor(minutes / 60)
	const rest = minutes % 60
	if (rest === 0) return part(hours, 'hour')
	return new Intl.ListFormat(locale, { type: 'unit', style: 'narrow' }).format([part(hours, 'hour'), part(rest, 'minute')])
}
