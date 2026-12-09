<script setup lang="ts">
import { useId, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { useModalDialog } from '../internal/modal'
import { providePortal } from '../internal/portal'
import { Slot } from '../internal/Slot'

/** A panel sliding in from an edge, for navigation on screens without room for a sidebar. */
const props = withDefaults(
	defineProps<{
		/** Names the drawer for assistive tech; the content carries its own visible heading. */
		title: string
		/** The edge it slides from, following the writing direction. */
		side?: 'start' | 'end'
		class?: HTMLAttributes['class']
	}>(),
	{ side: 'start', class: undefined },
)

defineOptions({ inheritAttrs: false })

const open = defineModel<boolean>('open', { default: false })
const titleId = useId()

const { dialog, panel, shown, onAfterLeave, onNativeClose } = useModalDialog(open, { dismissible: true })
providePortal(dialog)

// --au-drawer-from tells the slide keyframes which way is off screen.
const SIDES = {
	start: 'start-0 border-e [--au-drawer-from:-1] rtl:[--au-drawer-from:1]',
	end: 'end-0 border-s [--au-drawer-from:1] rtl:[--au-drawer-from:-1]',
} as const

function close() {
	open.value = false
}
</script>

<template>
	<Slot
		v-if="$slots.trigger"
		aria-haspopup="dialog"
		:aria-expanded="open"
		@click="open = true"
	>
		<slot name="trigger" />
	</Slot>
	<Teleport to="body">
		<dialog
			ref="dialog"
			:aria-labelledby="titleId"
			class="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-ink outline-none backdrop:bg-transparent open:block"
			@cancel.prevent
			@close="onNativeClose"
		>
			<Transition
				enter-active-class="animate-fade-in"
				leave-active-class="animate-fade-out"
			>
				<div
					v-if="shown"
					class="fixed inset-0 bg-scrim"
					aria-hidden="true"
				/>
			</Transition>
			<Transition
				enter-active-class="animate-drawer-in"
				leave-active-class="animate-drawer-out"
				@after-leave="onAfterLeave"
			>
				<div
					v-if="shown"
					ref="panel"
					tabindex="-1"
					v-bind="$attrs"
					:class="cn(
						'fixed inset-y-0 flex w-80 max-w-[85vw] flex-col border-line bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-ink shadow-overlay outline-none',
						SIDES[side],
						props.class,
					)"
				>
					<h2
						:id="titleId"
						class="sr-only"
					>
						{{ title }}
					</h2>
					<slot :close="close" />
				</div>
			</Transition>
		</dialog>
	</Teleport>
</template>
