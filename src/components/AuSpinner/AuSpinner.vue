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
		class?: HTMLAttributes['class']
	}>(),
	{ label: undefined, class: undefined },
)
</script>

<template>
	<svg
		viewBox="0 0 24 24"
		fill="none"
		data-au-motion="essential"
		:class="cn('size-4 shrink-0 animate-spin', props.class)"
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
