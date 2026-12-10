<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { ref, useId, watch, type Component, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuCollapse from '../AuCollapse/AuCollapse.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import { ChevronDownGlyph } from '../icons'

/**
 * A summary row that opens onto its details: a warning with the list of
 * affected files, a group of results, an advanced section.
 */
const props = withDefaults(
	defineProps<{
		/** The summary. The `summary` slot replaces it for richer content. */
		title?: string
		tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
		icon?: Component
		/** Shown at the end of the summary, in mono: how many items the details hold. */
		count?: number | string
		/** Render the details only once first opened; they then stay mounted. */
		lazy?: boolean
		disabled?: boolean
		class?: HTMLAttributes['class']
		/** Classes for the details panel. */
		panelClass?: HTMLAttributes['class']
	}>(),
	{
		title: undefined,
		tone: 'neutral',
		icon: undefined,
		count: undefined,
		lazy: true,
		disabled: false,
		class: undefined,
		panelClass: undefined,
	},
)

const open = defineModel<boolean>('open', { default: false })

const id = useId()
// Mirrors AuCollapse: the panel exists, and can be named by aria-controls, once first rendered.
const rendered = ref(false)
watch(
	() => open.value || !props.lazy,
	(show) => {
		if (show) rendered.value = true
	},
	{ immediate: true },
)

const disclosureVariants = cva('overflow-hidden rounded-ctl border', {
	variants: {
		tone: {
			neutral: 'border-line bg-surface text-ink',
			accent: 'border-accent/35 bg-accent-subtle text-accent',
			success: 'border-success/35 bg-success-subtle text-success',
			warning: 'border-warning/40 bg-warning-subtle text-warning',
			danger: 'border-danger/35 bg-danger-subtle text-danger',
			info: 'border-info/35 bg-info-subtle text-info',
		},
	},
})

const PANEL_BORDER = {
	neutral: 'border-line',
	accent: 'border-accent/35',
	success: 'border-success/35',
	warning: 'border-warning/40',
	danger: 'border-danger/35',
	info: 'border-info/35',
} as const
</script>

<template>
	<div
		:class="cn(disclosureVariants({ tone }), props.class)"
		:data-open="open ? '' : undefined"
	>
		<button
			:id="`${id}-summary`"
			type="button"
			:aria-expanded="open ? 'true' : 'false'"
			:aria-controls="rendered ? `${id}-panel` : undefined"
			:disabled="disabled"
			class="
				flex min-h-10 w-full cursor-pointer items-center gap-2 px-3 py-2 text-start text-sm -outline-offset-2
				disabled:cursor-not-allowed disabled:opacity-60
				pointer-coarse:min-h-11
			"
			@click="open = !open"
		>
			<AuIcon
				v-if="icon"
				:icon="icon"
			/>
			<span class="min-w-0 flex-1">
				<slot name="summary">{{ title }}</slot>
			</span>
			<span
				v-if="count !== undefined"
				class="shrink-0 au-metric text-xs opacity-80"
			>{{ count }}</span>
			<AuIcon
				:icon="ChevronDownGlyph"
				size="sm"
				:class="cn('transition-transform duration-base ease-bounce', open && 'rotate-180')"
			/>
		</button>
		<AuCollapse
			:id="`${id}-panel`"
			:open="open"
			:lazy="lazy"
			role="region"
			:aria-labelledby="`${id}-summary`"
			:class="cn('border-t px-3 py-2', PANEL_BORDER[tone], props.panelClass)"
		>
			<slot />
		</AuCollapse>
	</div>
</template>
