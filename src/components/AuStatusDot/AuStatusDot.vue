<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import type { AuChipTone } from '../AuChip/AuChip.vue'

/**
 * A status at a glance: a dot in a tone. `label` is required, since the colour alone tells
 * nothing to assistive tech or to people who don't see it; `live` pulses while something is
 * under way.
 */
const props = withDefaults(
	defineProps<{
		label: string
		tone?: AuChipTone
		live?: boolean
		size?: 'sm' | 'md' | 'lg'
		class?: HTMLAttributes['class']
	}>(),
	{ tone: 'neutral', live: false, size: 'md', class: undefined },
)

const TONES: Record<AuChipTone, string> = {
	neutral: 'bg-ink-faint',
	accent: 'bg-accent',
	'accent-2': 'bg-accent-2',
	success: 'bg-success',
	warning: 'bg-warning',
	danger: 'bg-danger',
	info: 'bg-info',
}

const SIZES = { sm: 'size-1.5', md: 'size-2', lg: 'size-2.5' } as const
</script>

<template>
	<span
		role="img"
		:aria-label="label"
		:title="label"
		:class="cn(
			'inline-block shrink-0 rounded-pill transition-colors duration-base ease-out',
			TONES[tone],
			SIZES[size],
			live && 'animate-pulse',
			props.class,
		)"
	/>
</template>
