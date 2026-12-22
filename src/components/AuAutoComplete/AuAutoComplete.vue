<script setup lang="ts" generic="T">
import { computed, ref, useAttrs, useId, useTemplateRef, type ComponentPublicInstance, type HTMLAttributes } from 'vue'

import { useListNavigation } from '../../behaviors/useListNavigation'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { rootElement } from '../../utils/rootElement'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuInput from '../AuInput/AuInput.vue'
import AuSpinner from '../AuSpinner/AuSpinner.vue'
import { ChevronDownGlyph } from '../icons'
import FloatingPanel from '../internal/FloatingPanel.vue'

/**
 * A text box that offers suggestions as you type. The text is the `v-model`; the caller answers
 * `search` with `suggestions` (from a list or a request) and hears `select` when one is picked,
 * which also fills the box with its label. Focus never leaves the input: arrows move through the
 * suggestions and Enter picks.
 */
const props = withDefaults(
	defineProps<{
		suggestions: readonly T[]
		itemLabel: (item: T) => string
		/** A heading shown above the first suggestion of each group. */
		itemGroup?: (item: T) => string
		size?: 'sm' | 'md'
		loading?: boolean
		/** A chevron that offers every suggestion without typing: it searches for an empty text. */
		dropdown?: boolean
		/** Characters typed before the first search. */
		minLength?: number
		class?: HTMLAttributes['class']
	}>(),
	{ itemGroup: undefined, size: 'md', loading: false, dropdown: false, minLength: 1, class: undefined },
)

const emit = defineEmits<{
	search: [query: string]
	select: [item: T]
}>()

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })

const attrs = useAttrs()
const messages = useAudhumlaMessages()
const listId = useId()
const box = useTemplateRef<InstanceType<typeof AuInput>>('box')
const anchor = computed(() => rootElement(box.value as unknown as ComponentPublicInstance | null))
const open = ref(false)
const searched = ref(false)

const nav = useListNavigation({
	items: computed(() => props.suggestions),
	getKey: (item) => props.suggestions.indexOf(item),
	onSelect: pick,
	idPrefix: listId,
})

const rows = computed(() =>
	props.suggestions.map((item, index) => {
		const group = props.itemGroup?.(item)
		const previous = index > 0 ? props.itemGroup?.(props.suggestions[index - 1] as T) : undefined
		return { item, index, heading: group !== undefined && group !== previous ? group : undefined }
	}),
)

function search(query: string) {
	searched.value = true
	open.value = true
	emit('search', query)
}

function onInput(value: string | number | null) {
	const text = String(value ?? '')
	model.value = text
	if (text.length >= props.minLength) search(text)
	else open.value = false
}

function pick(item: T) {
	model.value = props.itemLabel(item)
	open.value = false
	emit('select', item)
}

function onKeydown(event: KeyboardEvent) {
	if (event.key === 'Escape') {
		open.value = false
		return
	}
	if (event.key === 'ArrowDown' && !open.value) {
		event.preventDefault()
		search(model.value)
		return
	}
	if (!open.value || props.suggestions.length === 0) return
	if (event.key === 'Enter') event.preventDefault()
	nav.onKeydown(event)
}

const showPanel = computed({
	get: () => open.value && searched.value && (props.loading || props.suggestions.length > 0 || model.value.length >= props.minLength),
	set: (value) => (open.value = value),
})
</script>

<template>
	<div :class="cn('relative', props.class)">
		<AuInput
			ref="box"
			v-bind="attrs"
			:model-value="model"
			:size="size"
			role="combobox"
			autocomplete="off"
			aria-autocomplete="list"
			:aria-expanded="showPanel"
			:aria-controls="showPanel ? listId : undefined"
			:aria-activedescendant="showPanel ? nav.activeDescendant.value : undefined"
			@update:model-value="onInput"
			@keydown="onKeydown"
		>
			<template
				v-if="loading || dropdown"
				#trailing
			>
				<AuSpinner
					v-if="loading"
					size="sm"
				/>
				<button
					v-else
					type="button"
					tabindex="-1"
					class="grid size-6 cursor-pointer place-items-center rounded-inner text-ink-muted hover:text-ink"
					:aria-label="messages.choose"
					@click="search('')"
				>
					<AuIcon
						:icon="ChevronDownGlyph"
						size="sm"
					/>
				</button>
			</template>
		</AuInput>
		<FloatingPanel
			v-model:open="showPanel"
			:anchor="anchor"
			match-width
			class="max-h-72"
		>
			<ul
				:id="listId"
				role="listbox"
				class="p-1"
			>
				<li
					v-if="!loading && suggestions.length === 0"
					class="px-3 py-2 text-sm text-ink-muted"
				>
					{{ messages.noResults }}
				</li>
				<template
					v-for="row in rows"
					:key="row.index"
				>
					<li
						v-if="row.heading !== undefined"
						role="presentation"
						class="px-3 pt-2 pb-1 text-xs font-semibold text-ink-muted"
					>
						{{ row.heading }}
					</li>
					<li
						:id="nav.optionId(row.item)"
						role="option"
						:aria-selected="nav.activeIndex.value === row.index"
						:class="cn(
							'flex cursor-pointer items-center gap-2 rounded-ctl px-3 py-2 text-sm',
							nav.activeIndex.value === row.index && 'bg-surface-sunken',
						)"
						@mousedown.prevent
						@click="pick(row.item)"
						@mousemove="nav.setActive(row.index)"
					>
						<slot
							name="item"
							:item="row.item"
						>
							<span class="truncate">{{ itemLabel(row.item) }}</span>
						</slot>
					</li>
				</template>
			</ul>
		</FloatingPanel>
	</div>
</template>
