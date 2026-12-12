<script setup lang="ts">
import { computed, ref, useId, watch, type Component, type HTMLAttributes } from 'vue'

import { useKeyboardInset } from '../../behaviors/useKeyboardInset'
import { useBreakpoints } from '../../behaviors/useMediaQuery'
import { useSwipeDismiss } from '../../behaviors/useSwipeDismiss'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIconButton from '../AuButton/AuIconButton.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CloseGlyph } from '../icons'
import { useModalDialog } from '../internal/modal'
import { providePortal } from '../internal/portal'
import { Slot } from '../internal/Slot'

const props = withDefaults(
	defineProps<{
		/** Required: names the dialog for assistive tech, even when hidden. */
		title: string
		description?: string
		/** A glyph in a tinted badge before the title: what the question is about at a glance. */
		icon?: Component
		iconTone?: 'accent' | 'danger'
		hideTitle?: boolean
		/** auto: a centred panel from md up, a bottom sheet below. */
		presentation?: 'auto' | 'sheet' | 'center'
		/** Centred panels: `top` keeps it near the top, for palettes whose height changes while typing. */
		position?: 'middle' | 'top'
		size?: 'sm' | 'md' | 'lg'
		/** Escape, a press outside and dragging the sheet down close it. */
		dismissible?: boolean
		class?: HTMLAttributes['class']
		bodyClass?: HTMLAttributes['class']
	}>(),
	{
		description: undefined,
		icon: undefined,
		iconTone: 'accent',
		hideTitle: false,
		presentation: 'auto',
		position: 'middle',
		size: 'md',
		dismissible: true,
		class: undefined,
		bodyClass: undefined,
	},
)

defineOptions({ inheritAttrs: false })

const open = defineModel<boolean>('open', { default: false })

const messages = useAudhumlaMessages()
const { isMd } = useBreakpoints()
const keyboardInset = useKeyboardInset()
const titleId = useId()
const descriptionId = useId()

const asSheet = computed(() => props.presentation === 'sheet' || (props.presentation === 'auto' && !isMd.value))

const { dialog, panel, shown, onAfterLeave, onNativeClose } = useModalDialog(open, { dismissible: () => props.dismissible })
providePortal(dialog)

const handle = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const swipe = useSwipeDismiss({
	sheet: panel,
	handle,
	scroller,
	enabled: computed(() => asSheet.value && props.dismissible),
	onDismiss: () => (open.value = false),
})
watch(open, (isOpen) => {
	if (isOpen) swipe.reset()
})

// iOS lays its keyboard over the page: the sheet rises above it.
const panelStyle = computed(() => (asSheet.value ? [swipe.style.value, { marginBottom: `${keyboardInset.value}px` }] : undefined))

const SIZES = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' } as const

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
			:aria-describedby="description ? descriptionId : undefined"
			:class="cn(
				'fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-ink outline-none backdrop:bg-transparent open:grid',
				asSheet ? 'items-end' : position === 'top' ? 'items-start justify-items-center p-4 pt-[12dvh]' : 'place-items-center p-4',
			)"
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
				:enter-active-class="asSheet ? 'animate-sheet-in' : 'animate-pop-in'"
				:leave-active-class="asSheet ? 'animate-sheet-out' : 'animate-pop-out'"
				@after-leave="onAfterLeave"
			>
				<div
					v-if="shown"
					ref="panel"
					tabindex="-1"
					v-bind="$attrs"
					:style="panelStyle"
					:class="cn(
						'relative flex min-h-0 w-full flex-col border-line bg-surface-raised text-ink shadow-overlay outline-none',
						asSheet
							? 'max-h-[92dvh] rounded-t-sheet border-t pb-[env(safe-area-inset-bottom)]'
							: ['rounded-card border', position === 'top' ? 'max-h-[76dvh]' : 'max-h-[85dvh]', SIZES[size]],
						props.class,
					)"
				>
					<div
						ref="handle"
						:class="asSheet && 'touch-none select-none'"
					>
						<div
							v-if="asSheet"
							class="mx-auto mt-2 mb-1 h-1 w-9 rounded-pill bg-line-strong"
							aria-hidden="true"
						/>
						<header
							:class="cn(
								'flex items-start gap-3 px-5 pt-3',
								!asSheet && 'pt-5',
								$slots.default ? 'pb-2' : 'pb-4',
								hideTitle && 'sr-only',
							)"
						>
							<span
								v-if="icon"
								:class="cn('grid size-9 shrink-0 place-items-center rounded-pill', iconTone === 'danger' ? 'bg-danger-subtle text-danger' : 'bg-accent-subtle text-accent')"
							>
								<AuIcon
									:icon="icon"
									size="lg"
								/>
							</span>
							<div class="min-w-0 flex-1">
								<h2
									:id="titleId"
									class="text-lg font-semibold text-balance"
								>
									{{ title }}
								</h2>
								<p
									v-if="description"
									:id="descriptionId"
									class="mt-1 text-sm text-pretty text-ink-muted"
								>
									{{ description }}
								</p>
							</div>
							<AuIconButton
								v-if="!asSheet && dismissible"
								:icon="CloseGlyph"
								:label="messages.close"
								size="sm"
								class="-me-2 -mt-1"
								@click="close"
							/>
						</header>
					</div>
					<div
						v-if="$slots.default"
						ref="scroller"
						:class="cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5', props.bodyClass)"
					>
						<slot :close="close" />
					</div>
					<footer
						v-if="$slots.footer"
						:class="cn('flex flex-wrap items-center justify-end gap-2 px-5 py-3', $slots.default && 'border-t border-line')"
					>
						<slot
							name="footer"
							:close="close"
						/>
					</footer>
				</div>
			</Transition>
		</dialog>
	</Teleport>
</template>
