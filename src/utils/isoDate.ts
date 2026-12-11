/** `YYYY-MM-DD` for a local date: no timezone shifts the day, unlike `toISOString()`. */
export function toIsoDate(date: Date): string {
	const pad = (value: number) => String(value).padStart(2, '0')
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** The local date at midnight for a `YYYY-MM-DD` string, or null when it isn't one. */
export function parseIsoDate(value: string | null | undefined): Date | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '')
	if (!match) return null
	const [, year, month, day] = match
	const date = new Date(Number(year), Number(month) - 1, Number(day))
	return date.getMonth() === Number(month) - 1 ? date : null
}
