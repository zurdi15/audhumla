<script setup lang="ts">
import { computed, useId, useTemplateRef, type ComponentPublicInstance, type HTMLAttributes } from 'vue'

import type { Align, Side } from '../../behaviors/useAnchoredPosition'
import { useFocusTrap } from '../../behaviors/useFocusTrap'
import { cn } from '../../utils/cn'
import FloatingPanel from '../internal/FloatingPanel.vue'
import { Slot } from '../internal/Slot'
import { rootElement } from '../../utils/rootElement'

/**
 * A panel anchored to its trigger. It opens from the `trigger` slot, or points at
 * an `anchor` that doesn't open it (a text selection).
 */
const props = withDefaults(
	defineProps<{
		/** Names the panel for assistive tech; pickers pass their title. */
		label?: string
		side?: Side
		/** An element outside the component to hang the panel from, for a panel several rows share. */
		anchorTo?: HTMLElement | null
		align?: Align
		/** At least as wide as the trigger, like a select's list. */
		matchWidth?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ label: undefined, anchorTo: undefined, side: 'bottom', align: 'start', matchWidth: false, class: undefined },
)

defineOptions({ inheritAttrs: false })

const open = defineModel<boolean>('open', { default: false })
const panelId = useId()

const trigger = useTemplateRef<ComponentPublicInstance>('trigger')
const anchorSlot = useTemplateRef<ComponentPublicInstance>('anchor')
const anchor = computed(() => props.anchorTo ?? rootElement(trigger.value ?? anchorSlot.value))

const floating = useTemplateRef<InstanceType<typeof FloatingPanel>>('floating')
const panel = computed(() => floating.value?.panel ?? null)

useFocusTrap(panel, open, {
	initialFocus: () => panel.value?.querySelector<HTMLElement>('[autofocus], [data-autofocus]'),
})

function close() {
	open.value = false
}
</script>

<template>
	<Slot
		v-if="$slots.trigger"
		ref="trigger"
		aria-haspopup="dialog"
		:aria-expanded="open"
		:aria-controls="open ? panelId : undefined"
		@click="open = !open"
	>
		<slot name="trigger" />
	</Slot>
	<Slot
		v-else-if="$slots.anchor"
		ref="anchor"
	>
		<slot name="anchor" />
	</Slot>
	<FloatingPanel
		:id="panelId"
		ref="floating"
		v-model:open="open"
		role="dialog"
		:aria-label="label"
		:anchor="anchor"
		:side="side"
		:align="align"
		:match-width="matchWidth"
		v-bind="$attrs"
		:class="cn('w-72', props.class)"
	>
		<slot :close="close" />
	</FloatingPanel>
</template>
