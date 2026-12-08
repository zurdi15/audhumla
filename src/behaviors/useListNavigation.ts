import { computed, getCurrentInstance, nextTick, onMounted, ref, watch, type ComputedRef, type Ref } from 'vue'

export interface UseListNavigationOptions<T> {
	items: Readonly<Ref<readonly T[]>>
	getKey: (item: T) => string | number
	onSelect: (item: T) => void
	/** Prefix for the option ids, so `aria-activedescendant` can point at them. */
	idPrefix: string
	/** Where the active option starts, e.g. on the current value of a picker. */
	initialIndex?: () => number
}

export interface ListNavigation<T> {
	activeIndex: Ref<number>
	activeItem: ComputedRef<T | undefined>
	/** For the input's `aria-activedescendant`. */
	activeDescendant: ComputedRef<string | undefined>
	optionId: (item: T) => string
	setActive: (index: number) => void
	onKeydown: (event: KeyboardEvent) => void
}

/**
 * Keyboard navigation for a search box driving a list (the combobox pattern):
 * focus stays in the input, arrows move the active option, Enter picks it. The
 * active option resets whenever the list changes, so typing and then Enter
 * always takes the top match.
 */
export function useListNavigation<T>(options: UseListNavigationOptions<T>): ListNavigation<T> {
	function initial(): number {
		const index = options.initialIndex?.() ?? 0
		return index >= 0 && index < options.items.value.length ? index : 0
	}

	const activeIndex = ref(initial())
	const activeItem = computed(() => options.items.value[activeIndex.value])

	const optionId = (item: T) => `${options.idPrefix}-${options.getKey(item)}`
	const activeDescendant = computed(() => (activeItem.value === undefined ? undefined : optionId(activeItem.value)))

	function reveal(block: ScrollLogicalPosition) {
		void nextTick(() => {
			if (activeDescendant.value) document.getElementById(activeDescendant.value)?.scrollIntoView?.({ block })
		})
	}

	// The keys joined by a unit separator, which no key contains.
	watch(
		() => options.items.value.map(options.getKey).join('\u001F'),
		() => {
			activeIndex.value = initial()
			reveal('center')
		},
	)

	function setActive(index: number) {
		const count = options.items.value.length
		if (count === 0) return
		activeIndex.value = (index + count) % count
		reveal('nearest')
	}

	// A picker opening on its current value shows it, not the top of the list.
	if (getCurrentInstance()) onMounted(() => reveal('center'))

	function onKeydown(event: KeyboardEvent) {
		if (event.isComposing) return
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault()
				setActive(activeIndex.value + 1)
				break
			case 'ArrowUp':
				event.preventDefault()
				setActive(activeIndex.value - 1)
				break
			// In a search box Home and End keep moving the text cursor.
			case 'Home':
			case 'End':
				if (event.target instanceof HTMLInputElement) return
				event.preventDefault()
				setActive(event.key === 'Home' ? 0 : options.items.value.length - 1)
				break
			case 'Enter':
				if (activeItem.value !== undefined) {
					event.preventDefault()
					options.onSelect(activeItem.value)
				}
				break
		}
	}

	return { activeIndex, activeItem, activeDescendant, optionId, setActive, onKeydown }
}
