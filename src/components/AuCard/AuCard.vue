<script setup lang="ts">
import { computed, useId, type Component, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

const props = withDefaults(
	defineProps<{
		title?: string
		/** Mono caption above the title. */
		eyebrow?: string
		titleAs?: 'h2' | 'h3' | 'h4'
		/** 'none' with media that bleeds to the edge: the card's radius clips it. */
		padding?: 'none' | 'sm' | 'md' | 'lg'
		/** 'section' by default; 'a', 'button' or RouterLink for a card that is one big target. */
		as?: string | Component
		class?: HTMLAttributes['class']
	}>(),
	{ title: undefined, eyebrow: undefined, titleAs: 'h2', padding: 'md', as: 'section', class: undefined },
)

const titleId = useId()
const interactive = computed(() => props.as !== 'section' && props.as !== 'div' && props.as !== 'article')

const PADDING = {
	none: 'overflow-hidden',
	sm: 'p-3',
	md: 'p-5',
	lg: 'p-6',
} as const
</script>

<template>
	<component
		:is="as"
		:aria-labelledby="title && !interactive ? titleId : undefined"
		:class="cn(
			'block rounded-card border border-line bg-surface text-ink shadow-raised',
			interactive && 'cursor-pointer text-start transition-colors duration-fast ease-out hover:border-line-strong',
			PADDING[padding],
			props.class,
		)"
	>
		<header
			v-if="title || eyebrow || $slots.actions"
			:class="cn('mb-4 flex items-start justify-between gap-3', padding === 'none' && 'm-0 p-5 pb-0')"
		>
			<div
				v-if="title || eyebrow"
				class="min-w-0"
			>
				<p
					v-if="eyebrow"
					class="mb-1 au-caption"
				>
					{{ eyebrow }}
				</p>
				<component
					:is="titleAs"
					v-if="title"
					:id="titleId"
					class="truncate font-display text-lg font-semibold text-ink-strong"
				>
					{{ title }}
				</component>
			</div>
			<slot name="actions" />
		</header>
		<slot />
		<footer
			v-if="$slots.footer"
			:class="cn('mt-4 flex items-center justify-end gap-2', padding === 'none' && 'm-0 p-5 pt-0')"
		>
			<slot name="footer" />
		</footer>
	</component>
</template>
