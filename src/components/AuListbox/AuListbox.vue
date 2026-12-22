<script setup lang="ts" generic="T, K extends string | number">
import { computed, onScopeDispose, useId, type HTMLAttributes } from 'vue'

import { useListNavigation } from '../../behaviors/useListNavigation'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { matchesSearch, normalizeForSearch } from '../../utils/search'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuSpinner from '../AuSpinner/AuSpinner.vue'
import { CheckGlyph, PlusGlyph, SearchGlyph } from '../icons'

/**
 * A search box over keyboard-navigable options: the body of every picker. It
 * filters locally; with `filter="none"`, watch `v-model:query` and search remotely.
 */
const props = withDefaults(
	defineProps<{
		items: readonly T[]
		itemKey: (item: T) => K
		itemLabel: (item: T) => string
		itemDisabled?: (item: T) => boolean
		/** What the search matches, when an item should be found by more than its label (a synonym, another language). */
		itemSearch?: (item: T) => string
		/** Names the list (and the search box) for assistive tech. */
		label: string
		multiple?: boolean
		searchable?: boolean
		searchPlaceholder?: string
		emptyText?: string
		/** Offers to create what was typed when nothing matches it exactly. */
		creatable?: boolean
		filter?: 'local' | 'none'
		loading?: boolean
		/** Takes the search box when the list opens: off where a keyboard popping up would hide the list. */
		autofocus?: boolean
		/** For the scrolling list, e.g. `max-h-none flex-1` to fill a sheet. */
		listClass?: HTMLAttributes['class']
		class?: HTMLAttributes['class']
	}>(),
	{
		itemDisabled: undefined,
		itemSearch: undefined,
		multiple: false,
		searchable: true,
		searchPlaceholder: undefined,
		emptyText: undefined,
		creatable: false,
		filter: 'local',
		loading: false,
		autofocus: true,
		listClass: undefined,
		class: undefined,
	},
)

const emit = defineEmits<{
	create: [query: string]
	/** Every pick, so a single picker can close at once. */
	select: [key: K]
}>()

const model = defineModel<K | K[] | undefined>({ default: undefined })
const query = defineModel<string>('query', { default: '' })

const messages = useAudhumlaMessages()
const listId = useId()

type Option = { kind: 'item'; key: K; item: T } | { kind: 'create' }

const visible = computed(() =>
	props.filter === 'none' ? props.items : props.items.filter((item) => matchesSearch((props.itemSearch ?? props.itemLabel)(item), query.value)),
)

const canCreate = computed(() => {
	const wanted = normalizeForSearch(query.value)
	return props.creatable && wanted !== '' && !props.items.some((item) => normalizeForSearch(props.itemLabel(item)) === wanted)
})

const options = computed<Option[]>(() => [
	...visible.value.map((item) => ({ kind: 'item' as const, key: props.itemKey(item), item })),
	...(canCreate.value ? [{ kind: 'create' as const }] : []),
])

function isSelected(key: K): boolean {
	return Array.isArray(model.value) ? model.value.includes(key) : model.value === key
}

function isDisabled(option: Option): boolean {
	return option.kind === 'item' && Boolean(props.itemDisabled?.(option.item))
}

function pick(option: Option) {
	if (isDisabled(option)) return
	if (option.kind === 'create') {
		emit('create', query.value.trim())
		return
	}
	if (props.multiple) {
		const current = Array.isArray(model.value) ? model.value : []
		model.value = isSelected(option.key) ? current.filter((key) => key !== option.key) : [...current, option.key]
	} else {
		model.value = option.key
	}
	emit('select', option.key)
}

// Prefixed so no item key can collide with the create option; ids can't hold spaces.
function optionKey(option: Option): string {
	return option.kind === 'create' ? 'create' : `item-${String(option.key).replace(/\s/g, '_')}`
}

const nav = useListNavigation({
	items: options,
	getKey: optionKey,
	onSelect: pick,
	idPrefix: listId,
	// A single picker opens on its current value; typing moves to the top match.
	initialIndex: () =>
		props.multiple || query.value !== ''
			? 0
			: options.value.findIndex((option) => option.kind === 'item' && isSelected(option.key)),
})

// Without a search box the list takes the keys itself: Space picks, like a native
// listbox, and typing jumps to the next option starting with what was typed.
let typed = ''
let typedTimer: ReturnType<typeof setTimeout> | undefined
onScopeDispose(() => clearTimeout(typedTimer))

function typeahead(key: string) {
	clearTimeout(typedTimer)
	typed += key.toLocaleLowerCase()
	typedTimer = setTimeout(() => (typed = ''), 500)
	const list = options.value
	const start = typed.length === 1 ? nav.activeIndex.value + 1 : nav.activeIndex.value
	for (let step = 0; step < list.length; step++) {
		const index = (start + step) % list.length
		const option = list[index]
		if (option?.kind === 'item' && normalizeForSearch(props.itemLabel(option.item)).startsWith(normalizeForSearch(typed))) {
			nav.setActive(index)
			return
		}
	}
}

function onListKeydown(event: KeyboardEvent) {
	if (event.key === ' ' && nav.activeItem.value !== undefined) {
		event.preventDefault()
		pick(nav.activeItem.value)
		return
	}
	if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
		typeahead(event.key)
		return
	}
	nav.onKeydown(event)
}

// Touch has no keyboard cursor to show: a tap only flashes the row it lands on.
const OPTION = [
	'flex min-h-8 cursor-pointer items-center gap-2.5 rounded-ctl px-2 py-1 text-base select-none',
	'pointer-fine:data-highlighted:bg-surface-sunken aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
	'pointer-coarse:min-h-11 pointer-coarse:text-md pointer-coarse:active:bg-surface-sunken',
	// The check alone is easy to miss, above all in a sheet held at arm's length: the chosen row is tinted too.
	'aria-selected:bg-accent-subtle aria-selected:font-medium',
]
</script>

<template>
	<div :class="cn('flex min-h-0 flex-col', props.class)">
		<div
			v-if="searchable"
			class="flex items-center gap-2 border-b border-line px-3"
		>
			<!-- Controls that narrow the list further (a category), on the search box's row; they size themselves. -->
			<slot name="filters" />
			<AuIcon
				:icon="SearchGlyph"
				class="shrink-0 text-ink-muted"
			/>
			<input
				v-model="query"
				:data-autofocus="autofocus ? '' : undefined"
				type="text"
				role="combobox"
				aria-expanded="true"
				aria-autocomplete="list"
				:aria-controls="listId"
				:aria-activedescendant="nav.activeDescendant.value"
				:aria-label="label"
				:placeholder="searchPlaceholder ?? messages.search"
				autocomplete="off"
				spellcheck="false"
				class="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-muted pointer-coarse:h-12 pointer-coarse:text-lg"
				@keydown="nav.onKeydown"
			>
			<AuSpinner
				v-if="loading"
				class="text-ink-muted"
			/>
		</div>
		<div
			:id="listId"
			role="listbox"
			:aria-label="label"
			:aria-multiselectable="multiple || undefined"
			:aria-activedescendant="searchable ? undefined : nav.activeDescendant.value"
			:tabindex="searchable ? undefined : 0"
			:data-autofocus="searchable || !autofocus ? undefined : ''"
			:class="cn('max-h-72 min-h-0 overflow-y-auto p-1 -outline-offset-2 pointer-coarse:max-h-none', listClass)"
			@keydown="searchable || onListKeydown($event)"
		>
			<div
				v-for="(option, index) in options"
				:id="nav.optionId(option)"
				:key="optionKey(option)"
				role="option"
				:aria-selected="option.kind === 'item' && isSelected(option.key)"
				:aria-disabled="isDisabled(option) || undefined"
				:data-highlighted="nav.activeIndex.value === index ? '' : undefined"
				:class="cn(OPTION, option.kind === 'create' ? 'text-accent' : 'text-ink')"
				@mousedown.prevent
				@mousemove="nav.setActive(index)"
				@click="pick(option)"
			>
				<template v-if="option.kind === 'item'">
					<slot
						name="item"
						:item="option.item"
					>
						<span class="min-w-0 flex-1 truncate">{{ itemLabel(option.item) }}</span>
					</slot>
					<!-- Always there, so the check can pop in when the option is picked. -->
					<AuIcon
						:icon="CheckGlyph"
						:class="cn(
							'ms-auto shrink-0 text-accent transition duration-base ease-bounce',
							isSelected(option.key) ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
						)"
					/>
				</template>
				<template v-else>
					<AuIcon :icon="PlusGlyph" />
					<span class="min-w-0 flex-1 truncate">{{ messages.createNamed(query.trim()) }}</span>
				</template>
			</div>
			<p
				v-if="!options.length && !loading"
				class="px-2 py-6 text-center text-sm text-ink-muted"
			>
				{{ emptyText ?? messages.noResults }}
			</p>
		</div>
	</div>
</template>
