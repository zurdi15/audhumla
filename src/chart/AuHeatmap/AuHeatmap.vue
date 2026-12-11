<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { monthBlocksFor } from '../heatmap'

/**
 * A year of activity as twelve small month grids, weeks as rows starting on Monday. One day
 * trained is clearly brighter than none, and a second session earns one more step. The cells
 * sweep in from left to right over about a second, however many there are.
 */
const props = withDefaults(
	defineProps<{
		/** One entry per day that has activity: ISO date and how many. */
		data: { date: string; count: number }[]
		year: number
		/** Longest the reveal may take, in milliseconds. */
		sweep?: number
		class?: HTMLAttributes['class']
	}>(),
	{ sweep: 1000, class: undefined },
)

const messages = useAudhumlaMessages()
const blocks = computed(() => monthBlocksFor(props.year, props.data))
const COLUMNS_PER_BLOCK = 7
const step = computed(() => props.sweep / Math.max(1, blocks.value.length * COLUMNS_PER_BLOCK - 1))

function level(count: number): string {
	if (count <= 0) return 'bg-accent/8'
	return count === 1 ? 'bg-accent/70' : 'bg-accent'
}

function monthName(month: number): string {
	return new Intl.DateTimeFormat(messages.value.locale, { month: 'short' }).format(new Date(props.year, month - 1, 1))
}
</script>

<template>
	<div :class="cn('grid grid-cols-4 items-start justify-items-center gap-3', props.class)">
		<div
			v-for="(block, blockIndex) in blocks"
			:key="block.month"
			class="flex flex-col items-center gap-1"
		>
			<span class="text-xs whitespace-nowrap text-ink-faint">{{ monthName(block.month) }}</span>
			<div
				class="grid grid-cols-[repeat(7,auto)] gap-0.5 sm:gap-1"
				:style="{ gridTemplateRows: `repeat(${block.rowCount}, auto)` }"
			>
				<div
					v-for="cell in block.cells"
					:key="cell.date"
					:title="`${cell.date}: ${cell.count}`"
					:class="cn('size-2 animate-fade-in rounded-inner sm:size-2.5', level(cell.count))"
					:style="{
						gridColumn: cell.col + 1,
						gridRow: cell.row + 1,
						animationDelay: `${(blockIndex * COLUMNS_PER_BLOCK + cell.col) * step}ms`,
					}"
				/>
			</div>
		</div>
	</div>
</template>
