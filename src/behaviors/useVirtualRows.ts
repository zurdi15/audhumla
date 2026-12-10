import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

export interface UseVirtualRowsOptions {
	/** Estimated height of a row in px, borders included: used for rows not yet measured. */
	rowHeight: number
	/** Extra rows rendered above and below the viewport, so a fast fling shows no blank gap. */
	overscan?: number
	/** Below this many rows the whole list renders, with no spacers. */
	threshold?: number
	/** The key of the row at an index, to remember its measured height. Default: the index. */
	keyOf?: (index: number) => string | number
}

export interface VirtualRows {
	/** Bind to the list element (`ref="listEl"`); its children must be the rendered rows, in order. */
	listEl: Ref<HTMLElement | null>
	/** The rows to render: `items.slice(start, end)`. */
	start: Ref<number>
	end: Ref<number>
	/** Padding to put above and below the rendered rows, standing in for the rest. */
	padTop: Readonly<Ref<number>>
	padBottom: Readonly<Ref<number>>
	/** Whether the list is long enough to be windowed. */
	virtual: Readonly<Ref<boolean>>
	/** The height counted for rows not measured yet: the estimate, then the mean of the measured. */
	rowHeight: Readonly<Ref<number>>
	/** Recomputes the window now. */
	measure: () => void
}

/**
 * Renders only the rows of a long list that are on screen, plus a margin: a queue of 2000
 * uploads mounts about twenty. Padding above and below stands in for the rows left out, so
 * the scrollbar and the position under the finger stay those of the whole list.
 * `content-visibility` saves layout and paint off screen, but not creating the components
 * and their DOM, which is the expensive part and what stays in memory.
 *
 * Rows may differ in height (a name that wraps, an error underneath): each one is measured
 * once painted and remembered by key; rows never painted count as the mean of those that
 * were. The scroller is the nearest ancestor that scrolls vertically, or the window.
 */
export function useVirtualRows(count: Ref<number>, options: UseVirtualRowsOptions): VirtualRows {
	const { overscan = 6, threshold = 60, keyOf = (index: number) => index } = options
	const rowHeight = ref(options.rowHeight)
	// Measured heights by key. Not reactive (there may be thousands): `version` changes
	// when they do, and that is what invalidates the offsets.
	const sizes = new Map<string | number, number>()
	const version = ref(0)

	const listEl = ref<HTMLElement | null>(null)
	const start = ref(0)
	const end = ref(0)

	const virtual = computed(() => count.value > threshold)
	// offsets[i] is the height of every row before row i; offsets[count] the whole list.
	// O(n), recomputed only when a height or the row count changes.
	const offsets = computed(() => {
		void version.value
		const list = Array.from<number>({ length: count.value + 1 })
		list[0] = 0
		for (let i = 0; i < count.value; i++) list[i + 1] = list[i]! + (sizes.get(keyOf(i)) ?? rowHeight.value)
		return list
	})
	const padTop = computed(() => (virtual.value ? (offsets.value[start.value] ?? 0) : 0))
	const padBottom = computed(() =>
		virtual.value ? Math.max(0, (offsets.value[count.value] ?? 0) - (offsets.value[end.value] ?? 0)) : 0,
	)

	let scroller: HTMLElement | null = null
	let scheduled = false
	let frame = 0

	function measureRows(element: HTMLElement) {
		let changed = false
		Array.from(element.children).forEach((row, i) => {
			const height = row.getBoundingClientRect().height
			const key = keyOf(start.value + i)
			if (height > 0 && Math.abs((sizes.get(key) ?? -1) - height) > 0.5) {
				sizes.set(key, height)
				changed = true
			}
		})
		if (!changed) return
		let total = 0
		for (const height of sizes.values()) total += height
		rowHeight.value = total / sizes.size
		version.value++
	}

	function measure() {
		if (!virtual.value) {
			start.value = 0
			end.value = count.value
			return
		}
		const element = listEl.value
		if (!element) return
		measureRows(element)
		// The list's top edge does not move when its padding changes (padding is inside).
		const top = element.getBoundingClientRect().top
		const viewTop = scroller ? scroller.getBoundingClientRect().top : 0
		const viewHeight = scroller ? scroller.clientHeight : window.innerHeight
		const scrolled = viewTop - top
		const first = indexAt(offsets.value, scrolled)
		const last = indexAt(offsets.value, scrolled + viewHeight - 1)
		start.value = Math.min(Math.max(0, first - overscan), Math.max(0, count.value - 1))
		end.value = Math.min(count.value, last + 1 + overscan)
	}

	// At most once a frame: scrolling fires dozens of events a second and each measure reads
	// layout. The lock is a flag, not the frame id, so a synchronous requestAnimationFrame
	// cannot leave it set forever.
	function schedule() {
		if (scheduled) return
		scheduled = true
		frame = requestAnimationFrame(() => {
			scheduled = false
			measure()
		})
	}

	// The list resizes when a row grows or the width changes. At another width (a phone
	// turned) text wraps differently and the measured heights no longer hold: they are
	// forgotten and measured again as rows are painted.
	let width = -1
	const resizeObserver =
		typeof ResizeObserver === 'undefined'
			? undefined
			: new ResizeObserver(() => {
				const current = listEl.value?.clientWidth ?? 0
				if (width >= 0 && current !== width) {
					sizes.clear()
					version.value++
				}
				width = current
				schedule()
			})

	let listening: EventTarget | null = null
	function attach() {
		detach()
		if (listEl.value) resizeObserver?.observe(listEl.value)
		scroller = findScroller(listEl.value)
		listening = scroller ?? window
		listening.addEventListener('scroll', schedule, { passive: true })
	}
	function detach() {
		resizeObserver?.disconnect()
		listening?.removeEventListener('scroll', schedule)
		listening = null
	}

	// The scroller is found whenever the list appears, not only on mount: the list may sit
	// behind a v-if that has nothing to show yet.
	watch(
		listEl,
		(element) => {
			if (!element) return detach()
			attach()
			measure()
		},
		{ flush: 'post' },
	)

	onMounted(() => {
		window.addEventListener('resize', schedule, { passive: true })
		if (listEl.value) {
			attach()
			measure()
		}
	})

	onBeforeUnmount(() => {
		detach()
		window.removeEventListener('resize', schedule)
		if (scheduled) cancelAnimationFrame(frame)
		scheduled = false
	})

	// The list grows or shrinks: the window follows without waiting for a scroll.
	watch(count, measure, { flush: 'post' })
	// The window moved: the rows just painted are measured in the next frame.
	watch([start, end], schedule, { flush: 'post' })

	return { listEl, start, end, padTop, padBottom, virtual, rowHeight, measure }
}

function findScroller(element: HTMLElement | null): HTMLElement | null {
	let node = element?.parentElement ?? null
	while (node) {
		const overflowY = getComputedStyle(node).overflowY
		if (overflowY === 'auto' || overflowY === 'scroll') return node
		node = node.parentElement
	}
	return null
}

// The last index i with offsets[i] <= px (offsets only grow).
function indexAt(offsets: number[], px: number): number {
	let low = 0
	let high = offsets.length - 1
	while (low < high) {
		const mid = (low + high + 1) >> 1
		if (offsets[mid]! <= px) low = mid
		else high = mid - 1
	}
	return low
}
