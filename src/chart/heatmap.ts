export interface MonthCell {
	date: string
	count: number
	/** Week within the block, 0-based. */
	row: number
	/** Weekday, 0 Monday to 6 Sunday. */
	col: number
}

export interface MonthBlock {
	month: number
	rowCount: number
	/** Only the days of this month: a week that straddles two months shows up split, each block knowing only its own days. */
	cells: MonthCell[]
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Weeks start on Monday. */
export function monthBlocksFor(year: number, data: { date: string; count: number }[]): MonthBlock[] {
	const byDate = new Map(data.map((entry) => [entry.date, entry.count]))
	const blocks: MonthBlock[] = []
	for (let month = 1; month <= 12; month++) {
		const daysInMonth = new Date(year, month, 0).getDate()
		const firstRow = (new Date(year, month - 1, 1).getDay() + 6) % 7
		const cells: MonthCell[] = []
		for (let day = 1; day <= daysInMonth; day++) {
			const iso = `${year}-${pad(month)}-${pad(day)}`
			const position = firstRow + day - 1
			cells.push({ date: iso, count: byDate.get(iso) ?? 0, row: Math.floor(position / 7), col: position % 7 })
		}
		blocks.push({ month, rowCount: Math.floor((firstRow + daysInMonth - 1) / 7) + 1, cells })
	}
	return blocks
}
