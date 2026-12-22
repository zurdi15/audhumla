<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

export interface AuProgressSegment {
	done: number
	total: number
	/** Names the segment's button. */
	label?: string
}

/**
 * Progress in steps: one segment per block (an exercise, a chapter) with its own fill, and a dot
 * above the current one. Each segment is a button that emits `select`, to jump to that block.
 */
const props = withDefaults(
	defineProps<{
		segments: readonly AuProgressSegment[]
		/** Index of the segment under way. */
		current?: number
		/** Names the bar as a whole. */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ current: undefined, label: undefined, class: undefined },
)

const emit = defineEmits<{ select: [index: number] }>()

const done = computed(() => props.segments.reduce((sum, segment) => sum + segment.done, 0))
const total = computed(() => props.segments.reduce((sum, segment) => sum + segment.total, 0))
const fill = (segment: AuProgressSegment) =>
	segment.total > 0 ? Math.round(Math.min(1, segment.done / segment.total) * 100) : 0
</script>

<template>
	<div
		role="progressbar"
		:aria-label="label"
		:aria-valuemin="0"
		:aria-valuemax="total"
		:aria-valuenow="done"
		:class="cn('flex items-stretch gap-1', props.class)"
	>
		<button
			v-for="(segment, index) in segments"
			:key="index"
			type="button"
			:aria-label="segment.label"
			:aria-current="index === current ? 'step' : undefined"
			:data-segment="index"
			class="flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 py-1.5"
			@click="emit('select', index)"
		>
			<span
				aria-hidden="true"
				:class="cn('size-1.5 rounded-pill bg-accent', index === current ? 'opacity-100' : 'opacity-0')"
			/>
			<span
				aria-hidden="true"
				:class="cn('h-1.5 w-full overflow-hidden rounded-pill bg-line', index === current && 'outline-1 outline-accent/40')"
			>
				<span
					:class="cn('block h-full origin-left rounded-pill transition-transform duration-slow ease-out', index === current ? 'bg-accent' : 'bg-accent/60')"
					:style="{ transform: `scaleX(${fill(segment) / 100})`, width: '100%' }"
				/>
			</span>
		</button>
	</div>
</template>
