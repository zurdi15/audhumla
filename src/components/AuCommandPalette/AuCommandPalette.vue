<script lang="ts">
import type { Component } from 'vue'

export interface AuCommand {
	/** Unique across every group. */
	key: string
	label: string
	/** A second, fainter text at the end: where it leads, what it belongs to. */
	hint?: string
	icon?: Component
	/** A colour from the app's data, shown as a dot instead of an icon. */
	color?: string | null
	/** Shown at the end; binding the key is up to the app. */
	shortcut?: string
	/** More words that should find it: "dark light" for the theme switch. */
	keywords?: string
	onSelect: () => void
}

export interface AuCommandGroup {
	key: string
	label: string
	commands: readonly AuCommand[]
}
</script>

<script setup lang="ts">
import { computed, useId, watch } from 'vue'

import { useListNavigation } from '../../behaviors/useListNavigation'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { matchesSearch } from '../../utils/search'
import AuColorDot from '../AuColor/AuColorDot.vue'
import AuDialog from '../AuDialog/AuDialog.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuKbd from '../AuKbd/AuKbd.vue'
import { SearchGlyph } from '../icons'

/**
 * Everything the app can do, one search away. The app gives the commands in groups; typing
 * filters them by label and keywords, the arrows move, Enter runs the one marked and closes.
 * With `v-model:query` the app can answer the empty search on its own (recent projects) or
 * add what it finds elsewhere.
 */
const props = withDefaults(
	defineProps<{
		groups: readonly AuCommandGroup[]
		/** Names the palette for assistive tech. */
		title: string
		placeholder?: string
		/** The most commands a group shows: past a screenful, it is quicker to type more. */
		limit?: number
	}>(),
	{ placeholder: undefined, limit: 8 },
)

defineSlots<{
	/** Nothing matches. */
	empty?(props: { query: string }): unknown
}>()

const open = defineModel<boolean>('open', { default: false })
const query = defineModel<string>('query', { default: '' })

const messages = useAudhumlaMessages()
const id = useId()

// Emptied on the way in, not out: while it closes, the list would change under the eye.
watch(open, (isOpen) => {
	if (isOpen) query.value = ''
})

const shown = computed(() =>
	props.groups
		.map((group) => ({
			...group,
			commands: group.commands
				.filter((command) => matchesSearch(`${command.label} ${command.keywords ?? ''}`, query.value))
				.slice(0, props.limit),
		}))
		.filter((group) => group.commands.length > 0),
)
const commands = computed(() => shown.value.flatMap((group) => group.commands))

function run(command: AuCommand) {
	open.value = false
	command.onSelect()
}

const list = useListNavigation({
	items: commands,
	getKey: (command) => command.key,
	onSelect: run,
	idPrefix: `${id}-option`,
})
</script>

<template>
	<AuDialog
		v-model:open="open"
		:title="title"
		hide-title
		position="top"
		body-class="p-0"
	>
		<div class="flex items-center gap-2.5 border-b border-line px-4">
			<AuIcon
				:icon="SearchGlyph"
				class="text-ink-faint"
			/>
			<input
				v-model="query"
				data-autofocus
				type="text"
				role="combobox"
				aria-expanded="true"
				aria-autocomplete="list"
				:aria-controls="`${id}-list`"
				:aria-activedescendant="list.activeDescendant.value"
				:aria-label="title"
				:placeholder="placeholder ?? messages.search"
				autocomplete="off"
				spellcheck="false"
				class="
					h-12 min-w-0 flex-1 bg-transparent text-md outline-none
					placeholder:text-ink-faint
					pointer-coarse:h-14 pointer-coarse:text-lg
				"
				@keydown="list.onKeydown"
			>
			<AuKbd
				shortcut="Escape"
				class="hidden pointer-fine:inline-flex"
			/>
		</div>
		<div
			:id="`${id}-list`"
			role="listbox"
			:aria-label="title"
			class="max-h-[min(26rem,60dvh)] overflow-y-auto p-1.5"
		>
			<div
				v-for="group in shown"
				:key="group.key"
				role="group"
				:aria-labelledby="`${id}-group-${group.key}`"
				class="pb-1"
			>
				<p
					:id="`${id}-group-${group.key}`"
					class="px-2.5 pt-2 pb-1 au-caption"
				>
					{{ group.label }}
				</p>
				<div
					v-for="command in group.commands"
					:id="list.optionId(command)"
					:key="command.key"
					role="option"
					:aria-selected="list.activeItem.value?.key === command.key"
					:class="cn(
						'flex h-9 cursor-pointer items-center gap-3 rounded-ctl px-2.5 text-base select-none',
						'aria-selected:bg-surface-sunken pointer-coarse:h-12 pointer-coarse:text-md',
					)"
					@click="run(command)"
					@mousemove="list.setActive(commands.indexOf(command))"
				>
					<AuColorDot
						v-if="command.color !== undefined"
						:color="command.color"
						class="mx-1"
					/>
					<AuIcon
						v-else-if="command.icon"
						:icon="command.icon"
						class="text-ink-muted"
					/>
					<span class="min-w-0 flex-1 truncate">{{ command.label }}</span>
					<span
						v-if="command.hint"
						class="max-w-2/5 truncate text-sm text-ink-faint"
					>{{ command.hint }}</span>
					<AuKbd
						v-if="command.shortcut"
						:shortcut="command.shortcut"
						class="hidden pointer-fine:inline-flex"
					/>
				</div>
			</div>
			<p
				v-if="shown.length === 0"
				class="px-3 py-10 text-center text-sm text-ink-faint"
			>
				<slot
					name="empty"
					:query="query"
				>
					{{ messages.noResults }}
				</slot>
			</p>
		</div>
	</AuDialog>
</template>
