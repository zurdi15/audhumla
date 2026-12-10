<script setup lang="ts" generic="T extends string">
import { computed, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CheckGlyph } from '../icons'

export interface AuStep<V extends string> {
	value: V
	label: string
}

/**
 * Where a multi-step flow stands: the steps behind (done), the one at hand,
 * the ones ahead. Finished steps can take the user back when `navigable`.
 */
const props = withDefaults(
	defineProps<{
		steps: AuStep<T>[]
		/** The step at hand; every step before it counts as done. */
		current: T
		/** The whole flow is finished: every step shows as done. */
		complete?: boolean
		/** Done steps become buttons that emit `select`, to go back to them. */
		navigable?: boolean
		/**
		 * Where each label sits. Above or below its marker, the line between two markers
		 * spans the whole gap, so moving between steps reads at a glance; at the end, the
		 * labels take the room and the lines shrink to what is left.
		 */
		labelPosition?: 'top' | 'bottom' | 'end'
		/**
		 * Below `sm`, only the current step keeps its label on screen.
		 * Default: on when the labels sit at the end, off above or below.
		 */
		collapse?: boolean
		/** Names the indicator. Default: "Steps". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ complete: false, navigable: false, labelPosition: 'top', collapse: undefined, label: undefined, class: undefined },
)

const emit = defineEmits<{ select: [value: T] }>()

const messages = useAudhumlaMessages()

const currentIndex = computed(() => props.steps.findIndex((step) => step.value === props.current))

const collapsed = computed(() => props.collapse ?? props.labelPosition === 'end')
const stacked = computed(() => props.labelPosition !== 'end')

function stateOf(index: number): 'done' | 'current' | 'upcoming' {
	if (props.complete || index < currentIndex.value) return 'done'
	return index === currentIndex.value ? 'current' : 'upcoming'
}

// Moving on happens in two beats: the line fills, then the next marker lights up. The
// delay sits on the current state only, so leaving it is immediate.
const MARKER = {
	done: 'bg-accent text-on-accent',
	current: 'bg-accent-subtle text-accent ring-2 ring-accent scale-110 delay-slow',
	upcoming: 'bg-surface text-ink-muted ring-1 ring-line-strong',
} as const

const TEXT = {
	done: 'text-ink',
	current: 'font-medium text-ink-strong delay-slow',
	upcoming: 'text-ink-muted',
} as const

/** Whether the line leaving the step at `index` is filled. */
function filled(index: number): boolean {
	return stateOf(index) === 'done'
}
</script>

<template>
	<nav
		:aria-label="label ?? messages.steps"
		:class="cn('min-w-0', props.class)"
	>
		<ol :class="cn('flex', stacked ? 'items-start' : 'items-center gap-2')">
			<li
				v-for="(step, index) in steps"
				:key="step.value"
				:aria-current="stateOf(index) === 'current' ? 'step' : undefined"
				:class="cn(
					'flex min-w-0',
					stacked ? 'flex-1 basis-0' : 'items-center gap-2',
					!stacked && index < steps.length - 1 && 'flex-1',
				)"
			>
				<component
					:is="navigable && stateOf(index) === 'done' ? 'button' : 'span'"
					:type="navigable && stateOf(index) === 'done' ? 'button' : undefined"
					:class="cn(
						'group flex min-w-0 rounded-ctl text-sm',
						stacked
							? cn('w-full items-center gap-1.5 text-xs sm:text-sm', labelPosition === 'top' ? 'flex-col' : 'flex-col-reverse')
							: 'shrink-0 flex-row-reverse items-center gap-2',
						navigable && stateOf(index) === 'done' && 'cursor-pointer hover:text-accent',
					)"
					@click="navigable && stateOf(index) === 'done' && emit('select', step.value)"
				>
					<span
						:class="cn(
							'transition-colors duration-base',
							stacked ? 'max-w-full px-1 text-center text-balance wrap-break-word' : 'truncate',
							TEXT[stateOf(index)],
							collapsed && stateOf(index) !== 'current' && 'max-sm:sr-only',
						)"
					>
						{{ step.label }}<span
							v-if="stateOf(index) === 'done'"
							class="sr-only"
						>, {{ messages.stepDone }}</span>
					</span>
					<!--
						Above or below the labels, each marker carries the two halves of the lines that
						meet it. The halves are square where they meet, so the line reads as one.
					-->
					<span
						:class="cn('flex items-center', stacked && 'w-full gap-1')"
						aria-hidden="true"
					>
						<span
							v-if="stacked"
							:class="cn('h-0.5 flex-1 overflow-hidden rounded-pill rounded-s-none bg-line', index === 0 && 'invisible')"
						>
							<!-- The second half of the line from the previous step: it fills after the first. -->
							<span
								:class="cn(
									'block h-full origin-right bg-accent transition-transform duration-base ease-linear rtl:origin-left',
									index > 0 && filled(index - 1) ? 'scale-x-100 delay-base' : 'scale-x-0',
								)"
							/>
						</span>
						<span
							:class="cn(
								'relative grid size-6 shrink-0 place-items-center rounded-pill au-metric text-xs',
								'transition duration-base ease-bounce group-active:scale-90',
								MARKER[stateOf(index)],
							)"
						>
							<!-- Both stay rendered, so finishing a step swaps the number for the check with a pop. -->
							<span
								:class="cn(
									'col-start-1 row-start-1 transition duration-base ease-bounce',
									stateOf(index) === 'done' ? 'scale-50 opacity-0' : 'scale-100 opacity-100',
								)"
							>{{ index + 1 }}</span>
							<AuIcon
								:icon="CheckGlyph"
								:stroke="3"
								size="sm"
								:class="cn(
									'col-start-1 row-start-1 transition duration-base ease-bounce',
									stateOf(index) === 'done' ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
								)"
							/>
						</span>
						<span
							v-if="stacked"
							:class="cn('h-0.5 flex-1 overflow-hidden rounded-pill rounded-e-none bg-line', index === steps.length - 1 && 'invisible')"
						>
							<!-- The first half of the line to the next step; emptying, it waits for the second. -->
							<span
								:class="cn(
									'block h-full origin-left bg-accent transition-transform duration-base ease-linear rtl:origin-right',
									filled(index) ? 'scale-x-100' : 'scale-x-0 delay-base',
								)"
							/>
						</span>
					</span>
				</component>
				<!-- At the end of the labels, one line between two steps fills as the step behind it is done. -->
				<span
					v-if="!stacked && index < steps.length - 1"
					class="h-0.5 min-w-3 flex-1 overflow-hidden rounded-pill bg-line"
					aria-hidden="true"
				>
					<span
						:class="cn(
							'block h-full origin-left bg-accent transition-transform duration-slow ease-spring rtl:origin-right',
							filled(index) ? 'scale-x-100' : 'scale-x-0',
						)"
					/>
				</span>
			</li>
		</ol>
	</nav>
</template>
