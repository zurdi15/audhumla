<script setup lang="ts" generic="Row extends object, K extends string | number">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuCheckbox from '../AuCheckbox/AuCheckbox.vue'
import AuPaginator from '../AuPaginator/AuPaginator.vue'

export interface AuDataColumn {
	/** Names the column's cell slot (`cell-<key>`) and, without one, the property shown. */
	key: string
	header?: string
	align?: 'start' | 'center' | 'end'
	/** Classes for the header and every cell of the column. */
	class?: HTMLAttributes['class']
}

/**
 * A table: header, striped rows, optional checkbox selection and paging. Cells show the row's
 * property named by the column's `key`, or whatever the `cell-<key>` slot draws from `{ row }`.
 * Paging is by rows (`pageSize`), with `first` as the index of the first row on screen.
 */
const props = withDefaults(
	defineProps<{
		rows: readonly Row[]
		columns: readonly AuDataColumn[]
		rowKey: (row: Row) => K
		/** Classes for one row, by its data. */
		rowClass?: (row: Row) => HTMLAttributes['class']
		striped?: boolean
		selectable?: boolean
		pageSizes?: readonly number[]
		/** Rows that share this key sit under one heading drawn by the `group` slot; sort them first. */
		groupBy?: (row: Row) => string
		/** A scrolling body of this height (CSS), with the header pinned. */
		scrollHeight?: string
		minWidth?: string
		class?: HTMLAttributes['class']
	}>(),
	{
		rowClass: undefined,
		striped: true,
		selectable: false,
		pageSizes: undefined,
		groupBy: undefined,
		scrollHeight: undefined,
		minWidth: undefined,
		class: undefined,
	},
)

const selection = defineModel<Row[]>('selection', { default: () => [] })
const first = defineModel<number>('first', { default: 0 })
/** Rows per page; without it, every row shows. */
const pageSize = defineModel<number | undefined>('pageSize', { default: undefined })
const size = computed({
	get: () => pageSize.value ?? 0,
	set: (value: number) => (pageSize.value = value),
})

const paged = computed(() => pageSize.value !== undefined && props.rows.length > size.value)
const visible = computed(() => (paged.value ? props.rows.slice(first.value, first.value + size.value) : props.rows))
const selectedKeys = computed(() => new Set(selection.value.map(props.rowKey)))
const allSelected = computed(() => visible.value.length > 0 && visible.value.every((row) => selectedKeys.value.has(props.rowKey(row))))

function toggle(row: Row, on: boolean) {
	const key = props.rowKey(row)
	selection.value = on ? [...selection.value, row] : selection.value.filter((chosen) => props.rowKey(chosen) !== key)
}

function toggleAll(on: boolean) {
	const keys = new Set(visible.value.map(props.rowKey))
	selection.value = on
		? [...selection.value.filter((row) => !keys.has(props.rowKey(row))), ...visible.value]
		: selection.value.filter((row) => !keys.has(props.rowKey(row)))
}

function alignment(align: AuDataColumn['align']): string {
	if (align === 'center') return 'text-center'
	return align === 'end' ? 'text-end' : 'text-start'
}
</script>

<template>
	<div :class="cn('overflow-hidden rounded-card border border-line bg-surface', props.class)">
		<div
			class="overflow-auto"
			:style="scrollHeight ? { maxHeight: scrollHeight } : undefined"
		>
			<table
				class="w-full border-collapse text-sm"
				:style="minWidth ? { minWidth } : undefined"
			>
				<thead class="sticky top-0 z-1 bg-surface-sunken text-ink-muted">
					<tr>
						<th
							v-if="selectable"
							class="w-10 px-3 py-2"
						>
							<AuCheckbox
								:model-value="allSelected"
								@update:model-value="toggleAll(Boolean($event))"
							/>
						</th>
						<th
							v-for="column in columns"
							:key="column.key"
							scope="col"
							:class="cn('px-3 py-2 font-semibold', alignment(column.align), column.class)"
						>
							<slot
								:name="`header-${column.key}`"
								:column="column"
							>
								{{ column.header }}
							</slot>
						</th>
					</tr>
				</thead>
				<tbody>
					<template
						v-for="(row, index) in visible"
						:key="rowKey(row)"
					>
						<tr
							v-if="groupBy && (index === 0 || groupBy(visible[index - 1] as Row) !== groupBy(row))"
							class="border-t border-line bg-surface-sunken"
						>
							<td
								:colspan="columns.length + (selectable ? 1 : 0)"
								class="px-3 py-2"
							>
								<slot
									name="group"
									:row="row"
								>
									{{ groupBy(row) }}
								</slot>
							</td>
						</tr>
						<tr
							:class="cn(
								'border-t border-line',
								striped && index % 2 === 1 && 'bg-surface-sunken/50',
								rowClass?.(row),
							)"
						>
							<td
								v-if="selectable"
								class="px-3 py-2"
							>
								<AuCheckbox
									:model-value="selectedKeys.has(rowKey(row))"
									@update:model-value="toggle(row, Boolean($event))"
								/>
							</td>
							<td
								v-for="column in columns"
								:key="column.key"
								:class="cn('px-3 py-2', alignment(column.align), column.class)"
							>
								<slot
									:name="`cell-${column.key}`"
									:row="row"
								>
									{{ (row as Record<string, unknown>)[column.key] }}
								</slot>
							</td>
						</tr>
					</template>
				</tbody>
			</table>
		</div>
		<AuPaginator
			v-if="paged"
			v-model:first="first"
			v-model:rows="size"
			:total="rows.length"
			:rows-options="pageSizes"
			class="border-t border-line"
		/>
	</div>
</template>
