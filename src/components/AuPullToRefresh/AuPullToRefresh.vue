<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'

import { listen } from '../../behaviors/internal'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuSpinner from '../AuSpinner/AuSpinner.vue'
import { ChevronDownGlyph } from '../icons'

/**
 * A scroller that reloads when pulled down from its top on a touch screen. `@refresh` may
 * return a promise: the spinner stays until it settles. Only a pull that starts at the top
 * counts, so the list still scrolls; the content follows the finger with a transform.
 * `refresh()` is exposed for a button or a key that does the same.
 */
const props = withDefaults(
	defineProps<{
		onRefresh?: () => unknown
		disabled?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ onRefresh: undefined, disabled: false, class: undefined },
)

const messages = useAudhumlaMessages()

const THRESHOLD = 64
const HOLD = 56
const MAX = 112
const RESISTANCE = 0.5
const DECIDE = 6

const scroller = ref<HTMLElement | null>(null)
const offset = ref(0)
const pulling = ref(false)
const refreshing = ref(false)

let startY = 0
let tracking = false

const armed = computed(() => offset.value >= THRESHOLD)
const progress = computed(() => Math.min(1, offset.value / THRESHOLD))

async function refresh(): Promise<void> {
	if (refreshing.value) return
	refreshing.value = true
	offset.value = HOLD
	try {
		await props.onRefresh?.()
	} finally {
		refreshing.value = false
		offset.value = 0
	}
}

listen(
	scroller,
	'touchstart',
	(event) => {
		const touch = event.touches[0]
		if (props.disabled || refreshing.value || !scroller.value || scroller.value.scrollTop > 0 || event.touches.length !== 1 || !touch) return
		startY = touch.clientY
		tracking = true
	},
	{ passive: true },
)

listen(
	scroller,
	'touchmove',
	(event) => {
		const touch = event.touches[0]
		if (!tracking || !touch) return
		const dy = touch.clientY - startY
		if (!pulling.value) {
			if (dy < -DECIDE) {
				tracking = false
				return
			}
			if (dy < DECIDE) return
			pulling.value = true
		}
		event.preventDefault()
		offset.value = Math.min(MAX, Math.max(0, dy * RESISTANCE))
	},
	{ passive: false },
)

function end() {
	if (!tracking) return
	tracking = false
	if (!pulling.value) return
	pulling.value = false
	if (armed.value) void refresh()
	else offset.value = 0
}

listen(scroller, 'touchend', end)
listen(scroller, 'touchcancel', () => {
	tracking = false
	pulling.value = false
	if (!refreshing.value) offset.value = 0
})

const moving = computed(() => ({
	transform: offset.value ? `translateY(${offset.value}px)` : undefined,
	transition: pulling.value ? 'none' : 'transform var(--au-dur-base) var(--au-ease-spring)',
}))

defineExpose({ refresh })
</script>

<template>
	<div
		:class="cn('relative flex min-h-0 flex-col overflow-hidden', props.class)"
		:aria-busy="refreshing ? 'true' : undefined"
	>
		<div
			class="pointer-events-none absolute inset-x-0 top-0 flex h-14 items-center justify-center"
			:style="moving"
		>
			<span
				class="-mt-28 grid size-9 place-items-center rounded-pill border border-line bg-surface-raised text-ink-muted shadow-raised"
				:style="{ opacity: refreshing ? 1 : progress }"
			>
				<AuSpinner
					v-if="refreshing"
					data-au-motion="essential"
					:label="messages.refreshing"
				/>
				<AuIcon
					v-else
					:icon="ChevronDownGlyph"
					:class="cn('transition-transform duration-base ease-spring', armed && 'rotate-180')"
				/>
			</span>
		</div>
		<div
			ref="scroller"
			class="min-h-0 flex-1 overflow-y-auto overscroll-y-contain"
			:style="moving"
		>
			<slot />
		</div>
	</div>
</template>
