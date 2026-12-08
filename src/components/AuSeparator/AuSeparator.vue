<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

const props = withDefaults(
	defineProps<{
		orientation?: 'horizontal' | 'vertical'
		/** Purely visual separators stay out of the accessibility tree. */
		decorative?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ orientation: 'horizontal', decorative: true, class: undefined },
)
</script>

<template>
	<div
		:role="decorative ? 'none' : 'separator'"
		:aria-orientation="decorative || orientation === 'horizontal' ? undefined : 'vertical'"
		:class="cn('shrink-0 bg-line', orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch', props.class)"
	/>
</template>
