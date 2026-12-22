<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { toCssColor } from '../../utils/color'

/** A small dot in a colour the user chose; without one it falls back to a neutral line tone. */
const props = withDefaults(
	defineProps<{
		/** Stored colour: hex, with or without the `#`, or a colour function such as `oklch(…)`. */
		color?: string | null
		class?: HTMLAttributes['class']
	}>(),
	{ color: undefined, class: undefined },
)

// The inset ring keeps near-white or near-black user colours visible on either scheme.
const background = computed(() => toCssColor(props.color))
</script>

<template>
	<span
		:class="cn('inline-block size-2 shrink-0 rounded-pill bg-line-strong ring-1 ring-ink/10 ring-inset', props.class)"
		:style="background ? { backgroundColor: background } : undefined"
		aria-hidden="true"
	/>
</template>
