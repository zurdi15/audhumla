<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuCard from '../AuCard/AuCard.vue'

/**
 * The whole signed-out screen: one card in the middle with the app's icon, name
 * and tagline, and its ways in below.
 */
const props = withDefaults(
	defineProps<{
		/** The app's name, as the page heading. */
		title: string
		description?: string
		/** URL of the app's icon. Decorative: the title already names the app. */
		logo?: string
		class?: HTMLAttributes['class']
	}>(),
	{ description: undefined, logo: undefined, class: undefined },
)
</script>

<template>
	<main :class="cn('flex min-h-dvh items-center justify-center px-4', props.class)">
		<AuCard
			as="div"
			padding="lg"
			class="w-full max-w-sm text-center"
		>
			<img
				v-if="logo"
				:src="logo"
				alt=""
				class="mx-auto size-16"
			>
			<h1 class="mt-4 font-display text-lg font-semibold text-ink-strong">
				{{ title }}
			</h1>
			<p
				v-if="description"
				class="mt-1 text-sm text-pretty text-ink-muted"
			>
				{{ description }}
			</p>
			<div class="mt-6 grid gap-2">
				<slot />
			</div>
		</AuCard>
	</main>
</template>
