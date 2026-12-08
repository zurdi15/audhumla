<script setup lang="ts">
import { computed, ref, watch, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

export type AuAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

const props = withDefaults(
	defineProps<{
		name: string
		src?: string | null
		size?: AuAvatarSize
		class?: HTMLAttributes['class']
	}>(),
	{ src: undefined, size: 'md', class: undefined },
)

const SIZES: Record<AuAvatarSize, string> = {
	xs: 'size-4 text-3xs',
	sm: 'size-5 text-3xs',
	md: 'size-6 text-2xs',
	lg: 'size-8 text-xs',
	xl: 'size-12 text-base',
	'2xl': 'size-16 text-2xl',
}

// A broken image falls back to the initials until the source changes.
const failed = ref(false)
watch(
	() => props.src,
	() => (failed.value = false),
)

const initials = computed(() =>
	props.name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join(''),
)
</script>

<template>
	<span
		:class="cn(
			'inline-grid shrink-0 place-items-center overflow-hidden rounded-pill bg-accent-subtle font-semibold text-accent',
			SIZES[size],
			props.class,
		)"
	>
		<img
			v-if="src && !failed"
			:src="src"
			:alt="name"
			class="size-full object-cover"
			@error="failed = true"
		>
		<!-- The slot replaces the initials; `name` stays the accessible name. -->
		<span
			v-else
			role="img"
			:aria-label="name"
		><slot>{{ initials }}</slot></span>
	</span>
</template>
