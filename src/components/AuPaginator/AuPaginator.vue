<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIconButton from '../AuButton/AuIconButton.vue'
import AuSelect from '../AuSelect/AuSelect.vue'
import { ChevronLeftGlyph, ChevronRightGlyph } from '../icons'

/**
 * Previous and next around "page / pages", with an optional choice of rows per page. `first` is
 * the index of the first row shown, so it moves in steps of `rows` and a table can slice with it.
 */
const props = withDefaults(
	defineProps<{
		total: number
		/** Offered sizes; without them the page size is fixed. */
		rowsOptions?: readonly number[]
		class?: HTMLAttributes['class']
	}>(),
	{ rowsOptions: undefined, class: undefined },
)

const first = defineModel<number>('first', { default: 0 })
const rows = defineModel<number>('rows', { default: 50 })

const messages = useAudhumlaMessages()
const pages = computed(() => Math.max(1, Math.ceil(props.total / rows.value)))
const page = computed(() => Math.min(pages.value, Math.floor(first.value / rows.value) + 1))

function go(target: number) {
	first.value = (Math.min(Math.max(target, 1), pages.value) - 1) * rows.value
}

function setRows(value: number | undefined) {
	if (value === undefined) return
	rows.value = value
	first.value = 0
}
</script>

<template>
	<nav
		:class="cn('flex items-center justify-center gap-3 p-2', props.class)"
		:aria-label="messages.rowsPerPage"
	>
		<AuSelect
			v-if="rowsOptions"
			:model-value="rows"
			:items="rowsOptions.map((value) => ({ value, label: String(value) }))"
			:label="messages.rowsPerPage"
			size="sm"
			class="w-20"
			@update:model-value="setRows"
		/>
		<AuIconButton
			:icon="ChevronLeftGlyph"
			:label="messages.previousPage"
			:disabled="page <= 1"
			@click="go(page - 1)"
		/>
		<span class="text-sm text-ink-muted tabular-nums">{{ messages.pageOf(page, pages) }}</span>
		<AuIconButton
			:icon="ChevronRightGlyph"
			:label="messages.nextPage"
			:disabled="page >= pages"
			@click="go(page + 1)"
		/>
	</nav>
</template>
