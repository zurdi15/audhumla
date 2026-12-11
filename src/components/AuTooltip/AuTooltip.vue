<script setup lang="ts">
import { computed, onScopeDispose, ref, useId, watch } from 'vue'

import { inBrowser, listen } from '../../behaviors/internal'
import { useAnchoredPosition, type Side } from '../../behaviors/useAnchoredPosition'
import { claimDismissEvent } from '../../behaviors/useDismiss'
import { useBreakpoints } from '../../behaviors/useMediaQuery'
import AuKbd from '../AuKbd/AuKbd.vue'
import { usePortalTarget } from '../internal/portal'
import { Slot } from '../internal/Slot'
import { tooltipTiming } from './timing'

const props = withDefaults(
	defineProps<{
		content?: string
		shortcut?: string
		side?: Side
		disabled?: boolean
		/** A tap opens it, and a tap elsewhere closes it: for a trigger whose only job is to explain itself, on touch screens too. */
		tap?: boolean
	}>(),
	{ content: undefined, shortcut: undefined, side: 'top', disabled: false, tap: false },
)

// Touch screens have no hover: without `tap`, a tooltip there would only appear after a tap, over the target.
const { hasFinePointer } = useBreakpoints()
const active = computed(() => (hasFinePointer.value || props.tap) && !props.disabled && Boolean(props.content))

const id = useId()
const open = ref(false)
const anchor = ref<HTMLElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const portal = usePortalTarget()
const position = useAnchoredPosition(anchor, panel, { side: () => props.side, align: 'center' })

let timer: ReturnType<typeof setTimeout> | undefined
let pointerType = ''

function show(target: HTMLElement, immediate: boolean) {
	clearTimeout(timer)
	anchor.value = target
	if (immediate || tooltipTiming.isWarm()) open.value = true
	else timer = setTimeout(() => (open.value = true), tooltipTiming.openDelay)
}

function hide(grace: boolean) {
	clearTimeout(timer)
	if (!open.value) return
	// The grace lets the pointer cross onto the tooltip to read or select it.
	if (grace) timer = setTimeout(hide, tooltipTiming.closeGrace, false)
	else {
		open.value = false
		tooltipTiming.markClosed()
	}
}

const triggerAttrs = computed(() => ({
	'aria-describedby': open.value ? id : undefined,
	onPointerenter: (event: PointerEvent) => {
		if (event.pointerType !== 'touch') show(event.currentTarget as HTMLElement, false)
	},
	onPointerleave: () => hide(true),
	onPointerdown: (event: PointerEvent) => {
		pointerType = event.pointerType
		if (!props.tap) hide(false)
	},
	onClick: (event: MouseEvent) => {
		if (!props.tap || pointerType === 'mouse') return
		if (open.value) hide(false)
		else show(event.currentTarget as HTMLElement, true)
	},
	// Keyboard focus shows it at once; a click focuses too, but the pointer is already there.
	onFocusin: (event: FocusEvent) => {
		const target = event.target as HTMLElement
		if (target.matches(':focus-visible')) show(event.currentTarget as HTMLElement, true)
	},
	onFocusout: () => hide(false),
}))

// Escape hides the tooltip alone, before the dialog around it sees the key.
listen(
	() => (inBrowser && open.value ? document : null),
	'keydown',
	(event) => {
		if (event.key !== 'Escape') return
		claimDismissEvent(event)
		hide(false)
	},
	{ capture: true },
)

listen(
	() => (inBrowser && props.tap && open.value ? document : null),
	'pointerdown',
	(event) => {
		const target = event.target as Node
		if (!anchor.value?.contains(target) && !panel.value?.contains(target)) hide(false)
	},
)

watch(active, (isActive) => {
	if (!isActive) hide(false)
})
onScopeDispose(() => clearTimeout(timer))

function keepOpen() {
	clearTimeout(timer)
}

function onEnter(element: Element) {
	;(element as HTMLElement).showPopover?.()
	position.update()
}
</script>

<template>
	<Slot
		v-if="active"
		v-bind="triggerAttrs"
	>
		<slot />
	</Slot>
	<slot v-else />
	<Teleport
		v-if="active"
		:to="portal"
	>
		<Transition
			enter-active-class="animate-fade-in"
			leave-active-class="animate-fade-out"
			@enter="onEnter"
		>
			<div
				v-if="open"
				:id="id"
				ref="panel"
				role="tooltip"
				popover="manual"
				class="m-0 flex max-w-xs items-center gap-2 rounded-ctl border-0 bg-ink px-2 py-1 text-xs text-canvas shadow-overlay"
				@pointerenter="keepOpen"
				@pointerleave="hide(true)"
			>
				{{ content }}
				<AuKbd
					v-if="shortcut"
					:shortcut="shortcut"
				/>
			</div>
		</Transition>
	</Teleport>
</template>
