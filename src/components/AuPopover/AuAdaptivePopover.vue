<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import type { Align, Side } from '../../behaviors/useAnchoredPosition'
import { useBreakpoints } from '../../behaviors/useMediaQuery'
import AuDialog from '../AuDialog/AuDialog.vue'
import AuPopover from './AuPopover.vue'

/**
 * The picker overlay: an anchored popover from md up, a bottom sheet below.
 * Pickers render their content once in the default slot and it works in both.
 */
const props = withDefaults(
	defineProps<{
		/** Heads the sheet on touch screens; names the popover for assistive tech. */
		title: string
		side?: Side
		align?: Align
		matchWidth?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ side: 'bottom', align: 'start', matchWidth: false, class: undefined },
)

const open = defineModel<boolean>('open', { default: false })
const { isMd } = useBreakpoints()
</script>

<template>
	<AuPopover
		v-if="isMd"
		v-model:open="open"
		:label="title"
		:side="side"
		:align="align"
		:match-width="matchWidth"
		:class="props.class"
	>
		<template
			v-if="$slots.trigger"
			#trigger
		>
			<slot name="trigger" />
		</template>
		<template
			v-else-if="$slots.anchor"
			#anchor
		>
			<slot name="anchor" />
		</template>
		<template #default="{ close }">
			<slot :close="close" />
		</template>
	</AuPopover>
	<template v-else>
		<slot
			v-if="!$slots.trigger"
			name="anchor"
		/>
		<AuDialog
			v-model:open="open"
			:title="title"
			presentation="sheet"
			body-class="px-0 pb-2"
		>
			<template
				v-if="$slots.trigger"
				#trigger
			>
				<slot name="trigger" />
			</template>
			<template #default="{ close }">
				<slot :close="close" />
			</template>
		</AuDialog>
	</template>
</template>
