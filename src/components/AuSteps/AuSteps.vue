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
		steps: readonly AuStep<T>[]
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

/** A finished step the user can go back to. */
function revisitable(index: number): boolean {
	return props.navigable && stateOf(index) === 'done'
}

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
		<!--
			Above or below the markers, every step is an equal column of one grid. The labels share
			a row, so a label on two lines does not push its marker out of line with the others.
		-->
		<ol :class="cn(stacked ? 'grid auto-cols-fr grid-flow-col grid-rows-[auto_auto] gap-y-1.5' : 'flex items-center gap-2')">
			<li
				v-for="(step, index) in steps"
				:key="step.value"
				:aria-current="stateOf(index) === 'current' ? 'step' : undefined"
				:class="cn(
					'min-w-0',
					stacked ? 'row-span-2 grid grid-rows-subgrid' : 'flex items-center gap-2',
					!stacked && index < steps.length - 1 && 'flex-1',
				)"
			>
				<!--
					The same elements whatever the state: a finished step that can be revisited gets a
					button laid over it, rather than turning into one. Swapping a span for a button would
					rebuild the marker and its line, and they would jump to their new state instead of
					moving there.
				-->
				<span
					:class="cn(
						'group relative min-w-0 rounded-ctl text-sm',
						stacked
							? 'row-span-2 grid grid-rows-subgrid justify-items-center text-xs sm:text-sm'
							: 'flex shrink-0 flex-row-reverse items-center gap-2',
					)"
				>
					<span
						:aria-hidden="revisitable(index) ? 'true' : undefined"
						:class="cn(
							'transition-colors duration-base',
							stacked
								? cn('max-w-full px-1 text-center text-balance wrap-break-word', labelPosition === 'top' ? 'row-start-1 self-end' : 'row-start-2 self-start')
								: 'truncate',
							TEXT[stateOf(index)],
							revisitable(index) && 'group-hover:text-accent',
							collapsed && stateOf(index) !== 'current' && 'max-sm:sr-only',
						)"
					>
						{{ step.label }}<span
							v-if="stateOf(index) === 'done'"
							class="sr-only"
						>, {{ messages.stepDone }}</span>
					</span>
					<span
						:class="cn(
							'grid place-items-center',
							stacked && cn('relative w-full', labelPosition === 'top' ? 'row-start-2' : 'row-start-1'),
						)"
						aria-hidden="true"
					>
						<span
							:class="cn(
								'relative grid size-6 shrink-0 place-items-center rounded-pill au-metric text-xs',
								'transition duration-base ease-bounce',
								revisitable(index) && 'group-active:scale-90',
								MARKER[stateOf(index)],
							)"
						>
							<!--
								Both stay rendered, so finishing a step swaps the number for the check with a pop.
								They move their scale and opacity only: their colour is the marker's, and lights
								up with it, after the line.
							-->
							<span
								:class="cn(
									'col-start-1 row-start-1 transition-[scale,opacity] duration-base ease-bounce',
									stateOf(index) === 'done' ? 'scale-50 opacity-0' : 'scale-100 opacity-100',
								)"
							>{{ index + 1 }}</span>
							<AuIcon
								:icon="CheckGlyph"
								:stroke="3"
								size="sm"
								:class="cn(
									'col-start-1 row-start-1 transition-[scale,opacity] duration-base ease-bounce',
									stateOf(index) === 'done' ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
								)"
							/>
						</span>
						<!--
							The line to the next marker, whole: from this marker's centre to the next one's
							(the columns are equal), inset to clear both. It fills from this marker in one
							stroke, and the next marker lights up when it arrives.
						-->
						<span
							v-if="stacked && index < steps.length - 1"
							data-au-steps-line
							class="pointer-events-none absolute inset-s-1/2 top-1/2 w-full -translate-y-1/2 px-5"
						>
							<span class="block h-0.5 overflow-hidden rounded-pill bg-line">
								<span
									:class="cn(
										'block h-full origin-left bg-accent transition-transform duration-slow ease-in-out rtl:origin-right',
										filled(index) ? 'scale-x-100' : 'scale-x-0',
									)"
								/>
							</span>
						</span>
					</span>
					<button
						v-if="revisitable(index)"
						type="button"
						class="absolute inset-0 cursor-pointer rounded-ctl"
						@click="emit('select', step.value)"
					>
						<span class="sr-only">{{ step.label }}, {{ messages.stepDone }}</span>
					</button>
				</span>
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
