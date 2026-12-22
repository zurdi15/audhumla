<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'

import { useLongPress } from '../../behaviors/useLongPress'
import { useBreakpoints } from '../../behaviors/useMediaQuery'
import AuMenu from '../AuMenu/AuMenu.vue'
import type { AuMenuEntry } from '../AuMenu/menu'

/**
 * Right-click menu on pointer screens; on touch a long press opens the same actions as an
 * action sheet. Wrap a row or card, and give the wrapped element `select-none` and
 * `touch-callout-none` so the long press isn't taken over by text selection or the native callout.
 */
const props = withDefaults(
	defineProps<{
		items: readonly AuMenuEntry[]
		/** Names the menu, and heads the action sheet. */
		title: string
		/** Turns off the right-click and long-press gestures; `open()` still works for a parent that drives it. */
		disabled?: boolean
	}>(),
	{ disabled: false },
)

const open = defineModel<boolean>('open', { default: false })

const { hasFinePointer } = useBreakpoints()
const root = useTemplateRef<HTMLElement>('root')
const anchor = useTemplateRef<HTMLElement>('anchor')
const point = ref({ x: 0, y: 0 })
const asSheet = ref(false)

function openAt(x: number, y: number, sheet: boolean) {
	point.value = { x, y }
	asSheet.value = sheet
	open.value = true
}

function onContextMenu(event: MouseEvent) {
	event.preventDefault()
	if (!props.disabled && hasFinePointer.value) openAt(event.clientX, event.clientY, false)
}

useLongPress(root, (event) => !props.disabled && openAt(event.clientX, event.clientY, true))

defineExpose({ open: () => openAt(0, 0, true) })
</script>

<template>
	<div
		ref="root"
		class="contents"
		@contextmenu="onContextMenu"
	>
		<slot />
		<span
			ref="anchor"
			class="pointer-events-none fixed size-0"
			:style="{ left: `${point.x}px`, top: `${point.y}px` }"
			aria-hidden="true"
		/>
		<AuMenu
			v-model:open="open"
			:items="items"
			:title="title"
			:anchor="anchor"
			:presentation="asSheet ? 'sheet' : 'auto'"
			align="start"
			:restore-focus="false"
		/>
	</div>
</template>
