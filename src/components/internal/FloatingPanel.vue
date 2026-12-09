<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue'

import { useAnchoredPosition, type Align, type Side } from '../../behaviors/useAnchoredPosition'
import { useDismiss, type DismissReason } from '../../behaviors/useDismiss'
import { cn } from '../../utils/cn'
import { usePortalTarget } from './portal'

const props = withDefaults(
	defineProps<{
		anchor: HTMLElement | null | undefined
		side?: Side
		align?: Align
		/** At least as wide as the anchor. */
		matchWidth?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ side: 'bottom', align: 'start', matchWidth: false, class: undefined },
)

const emit = defineEmits<{ dismiss: [reason: DismissReason] }>()

defineOptions({ inheritAttrs: false })

const open = defineModel<boolean>('open', { required: true })
const panel = ref<HTMLElement | null>(null)
const portal = usePortalTarget()
const position = useAnchoredPosition(() => props.anchor, panel, {
	side: () => props.side,
	align: () => props.align,
	matchWidth: () => props.matchWidth,
})

useDismiss({
	open,
	// The anchor counts as inside: its own click toggles the panel.
	inside: () => [panel.value, props.anchor],
	onDismiss: (reason) => {
		open.value = false
		emit('dismiss', reason)
	},
})

// A manual popover sits in the top layer: above dialogs, clear of any ancestor's
// overflow or transform, and still under our own dismiss rules. `appear` runs this
// for a panel mounted open too.
function onEnter(element: Element) {
	;(element as HTMLElement).showPopover?.()
	position.update()
}

defineExpose({ panel })
</script>

<template>
	<Teleport :to="portal">
		<Transition
			appear
			enter-active-class="animate-pop-in"
			leave-active-class="animate-pop-out"
			@enter="onEnter"
		>
			<div
				v-if="open"
				ref="panel"
				popover="manual"
				tabindex="-1"
				:data-side="position.side.value"
				v-bind="$attrs"
				:class="cn(
					'm-0 overflow-y-auto overscroll-contain rounded-card border border-line bg-surface-raised p-0 text-ink shadow-overlay outline-none',
					props.class,
				)"
			>
				<slot />
			</div>
		</Transition>
	</Teleport>
</template>
