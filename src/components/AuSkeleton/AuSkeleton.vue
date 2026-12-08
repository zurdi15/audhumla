<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

// Hidden: the loading state is announced once by the container, not by every bone.
const props = defineProps<{
	/** Size it like what it stands in for: `h-4 w-32`, `size-10 rounded-pill`. */
	class?: HTMLAttributes['class']
}>()
</script>

<template>
	<div
		:class="cn('h-4 animate-pulse rounded-ctl bg-line', props.class)"
		aria-hidden="true"
	/>
</template>
