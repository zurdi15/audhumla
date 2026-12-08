<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

export type AuIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const props = withDefaults(
	defineProps<{
		/** lucide, an app's own SVG components, anything that takes `stroke-width`. */
		icon: Component
		size?: AuIconSize
		/** Only for icons that mean something on their own; decorative ones stay hidden. */
		label?: string
		/** In viewBox units. The default is a hairline; glyphs like a check go heavier. */
		stroke?: number
		class?: HTMLAttributes['class']
	}>(),
	{ size: 'md', label: undefined, stroke: 1.75, class: undefined },
)

const SIZES: Record<AuIconSize, string> = {
	xs: 'size-3',
	sm: 'size-3.5',
	md: 'size-4',
	lg: 'size-5',
	xl: 'size-6',
}
</script>

<template>
	<component
		:is="icon"
		:class="cn(SIZES[size], 'shrink-0', props.class)"
		:stroke-width="stroke"
		:aria-hidden="label ? undefined : 'true'"
		:aria-label="label"
		:role="label ? 'img' : undefined"
	/>
</template>
