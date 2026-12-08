<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'

const props = withDefaults(
	defineProps<{
		title: string
		description?: string
		/** Shown in a soft disc. The `illustration` slot replaces it for an app's own art. */
		icon?: Component
		class?: HTMLAttributes['class']
	}>(),
	{ description: undefined, icon: undefined, class: undefined },
)
</script>

<template>
	<div :class="cn('flex flex-col items-center px-6 py-12 text-center', props.class)">
		<slot name="illustration">
			<span
				v-if="icon"
				class="grid size-12 place-items-center rounded-pill bg-surface-sunken text-ink-muted"
			>
				<AuIcon
					:icon="icon"
					size="xl"
				/>
			</span>
		</slot>
		<p class="mt-5 text-md font-semibold text-balance text-ink-strong">
			{{ title }}
		</p>
		<p
			v-if="description"
			class="mt-1.5 max-w-sm text-sm text-pretty text-ink-muted"
		>
			{{ description }}
		</p>
		<div
			v-if="$slots.actions"
			class="mt-5 flex flex-wrap justify-center gap-2"
		>
			<slot name="actions" />
		</div>
	</div>
</template>
