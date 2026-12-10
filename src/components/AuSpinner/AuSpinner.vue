<script lang="ts">
import type { AuIconSize } from '../AuIcon/AuIcon.vue'

export type AuSpinnerSize = AuIconSize | '2xl'
</script>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

const props = withDefaults(
	defineProps<{
		/**
		 * Announces the spinner as a status. Leave it out inside a control that is
		 * already `aria-busy`, like a loading button.
		 */
		label?: string
		/** The icon scale, so it can stand in for an icon; 2xl for a page-level wait. */
		size?: AuSpinnerSize
		class?: HTMLAttributes['class']
	}>(),
	{ label: undefined, size: 'md', class: undefined },
)

const SIZES: Record<AuSpinnerSize, string> = {
	xs: 'size-3',
	sm: 'size-3.5',
	md: 'size-4',
	lg: 'size-5',
	xl: 'size-6',
	'2xl': 'size-9',
}
</script>

<template>
	<svg
		viewBox="0 0 24 24"
		fill="none"
		data-au-motion="essential"
		:class="cn(SIZES[size], 'shrink-0 animate-spin', props.class)"
		:role="label ? 'status' : undefined"
		:aria-label="label"
		:aria-hidden="label ? undefined : 'true'"
	>
		<circle
			cx="12"
			cy="12"
			r="9"
			stroke="currentColor"
			stroke-opacity="0.2"
			stroke-width="2.5"
		/>
		<path
			d="M21 12a9 9 0 0 0-9-9"
			stroke="currentColor"
			stroke-width="2.5"
			stroke-linecap="round"
		/>
	</svg>
</template>
