<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

const props = withDefaults(
	defineProps<{
		title: string
		/** Mono caption above the title. */
		caption?: string
		count?: number | string
		as?: 'h2' | 'h3' | 'h4'
		tone?: 'default' | 'danger' | 'muted'
		class?: HTMLAttributes['class']
	}>(),
	{ caption: undefined, count: undefined, as: 'h2', tone: 'default', class: undefined },
)

const TONES = {
	default: 'text-ink-strong',
	danger: 'text-danger',
	muted: 'text-ink-muted',
} as const
</script>

<template>
	<div :class="cn('min-w-0', props.class)">
		<p
			v-if="caption"
			class="mb-1 au-caption"
		>
			{{ caption }}
		</p>
		<div class="flex min-h-6 items-center gap-2">
			<component
				:is="as"
				:class="cn('text-sm font-semibold', TONES[tone])"
			>
				{{ title }}
			</component>
			<span
				v-if="count !== undefined"
				class="font-mono text-2xs text-ink-muted tabular-nums"
			>{{ count }}</span>
			<!-- The rule runs to the actions, tying the heading to its section. -->
			<span
				class="h-px min-w-4 flex-1 bg-line"
				aria-hidden="true"
			/>
			<slot name="actions" />
		</div>
	</div>
</template>
