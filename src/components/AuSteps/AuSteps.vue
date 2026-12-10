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
		/** Below `sm`, only the current step keeps its label on screen. */
		collapse?: boolean
		/** Names the indicator. Default: "Steps". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ complete: false, navigable: false, collapse: true, label: undefined, class: undefined },
)

const emit = defineEmits<{ select: [value: T] }>()

const messages = useAudhumlaMessages()

const currentIndex = computed(() => props.steps.findIndex((step) => step.value === props.current))

function stateOf(index: number): 'done' | 'current' | 'upcoming' {
	if (props.complete || index < currentIndex.value) return 'done'
	return index === currentIndex.value ? 'current' : 'upcoming'
}

const MARKER = {
	done: 'bg-accent text-on-accent',
	current: 'bg-accent-subtle text-accent ring-2 ring-accent scale-110',
	upcoming: 'bg-surface text-ink-muted ring-1 ring-line-strong',
} as const

const TEXT = {
	done: 'text-ink',
	current: 'font-medium text-ink-strong',
	upcoming: 'text-ink-muted',
} as const
</script>

<template>
	<nav
		:aria-label="label ?? messages.steps"
		:class="cn('min-w-0', props.class)"
	>
		<ol class="flex items-center gap-2">
			<li
				v-for="(step, index) in steps"
				:key="step.value"
				:aria-current="stateOf(index) === 'current' ? 'step' : undefined"
				:class="cn('flex min-w-0 items-center gap-2', index < steps.length - 1 && 'flex-1')"
			>
				<component
					:is="navigable && stateOf(index) === 'done' ? 'button' : 'span'"
					:type="navigable && stateOf(index) === 'done' ? 'button' : undefined"
					:class="cn(
						'group flex min-w-0 shrink-0 items-center gap-2 rounded-ctl text-sm',
						navigable && stateOf(index) === 'done' && 'cursor-pointer hover:text-accent',
					)"
					@click="navigable && stateOf(index) === 'done' && emit('select', step.value)"
				>
					<span
						:class="cn(
							'relative grid size-6 shrink-0 place-items-center rounded-pill au-metric text-xs',
							'transition duration-base ease-bounce group-active:scale-90',
							MARKER[stateOf(index)],
						)"
						aria-hidden="true"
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
						:class="cn(
							'truncate transition-colors duration-base',
							TEXT[stateOf(index)],
							collapse && stateOf(index) !== 'current' && 'max-sm:sr-only',
						)"
					>
						{{ step.label }}<span
							v-if="stateOf(index) === 'done'"
							class="sr-only"
						>, {{ messages.stepDone }}</span>
					</span>
				</component>
				<!-- The connector fills as the step behind it is done. -->
				<span
					v-if="index < steps.length - 1"
					class="h-0.5 min-w-3 flex-1 overflow-hidden rounded-pill bg-line"
					aria-hidden="true"
				>
					<span
						:class="cn(
							'block h-full origin-left bg-accent transition-transform duration-slow ease-spring rtl:origin-right',
							stateOf(index) === 'done' ? 'scale-x-100' : 'scale-x-0',
						)"
					/>
				</span>
			</li>
		</ol>
	</nav>
</template>
