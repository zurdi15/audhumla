<script setup lang="ts">
import { computed, ref, type Component, type ComponentPublicInstance, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { rootElement } from '../../utils/rootElement'
import AuColorDot from '../AuColor/AuColorDot.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuTooltip from '../AuTooltip/AuTooltip.vue'
import { useSidebar } from './context'

/**
 * A row of an AuSidebar: a section of the app, a project, or a button that opens something. In
 * a collapsed sidebar only its icon shows, with the label as its name and its tooltip.
 */
const props = withDefaults(
	defineProps<{
		label: string
		icon?: Component
		/** A colour from the app's data (a project's), shown as a dot instead of an icon. */
		color?: string | null
		/** The page on screen. */
		active?: boolean
		/** 'a', 'button' or a router link component; `href` or `to` pass through as attributes. */
		as?: string | Component
		/** A quiet number at the end: how many there are inside. */
		count?: number
		/** A loud one: how many wait for an answer. A dot on the icon when collapsed. */
		badge?: number | string
		/** Shown in the tooltip of a collapsed item; binding the key is up to the app. */
		shortcut?: string
		/** Default: whether the sidebar around it is collapsed. */
		collapsed?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{
		icon: undefined,
		color: undefined,
		active: false,
		as: 'a',
		count: undefined,
		badge: undefined,
		shortcut: undefined,
		collapsed: undefined,
		class: undefined,
	},
)

// The tooltip around it makes the root a fragment, so what a parent passes (a `to`, a menu
// trigger's handlers) is handed to the row itself.
defineOptions({ inheritAttrs: false })

const sidebar = useSidebar()
const rail = computed(() => props.collapsed ?? sidebar.collapsed.value)
const accent = sidebar.accent

const row = ref<HTMLElement | ComponentPublicInstance | null>(null)
defineExpose({
	/** The row's element, to bind a shortcut to it. */
	element: computed(() => (row.value instanceof HTMLElement ? row.value : rootElement(row.value))),
})
</script>

<template>
	<AuTooltip
		:content="label"
		:shortcut="shortcut"
		side="right"
		:disabled="!rail"
	>
		<component
			:is="as"
			ref="row"
			v-bind="$attrs"
			:type="as === 'button' ? 'button' : undefined"
			:aria-current="active ? 'page' : undefined"
			:aria-label="rail ? label : undefined"
			:class="cn(
				'group relative flex h-8 min-w-0 cursor-pointer items-center gap-2.5 rounded-ctl px-2 text-start text-base text-ink-muted',
				'transition duration-fast ease-out hover:text-ink pointer-coarse:h-10',
				accent
					? `
						before:absolute before:inset-y-1.5 before:inset-s-0 before:w-0.5 before:scale-y-0 before:rounded-pill before:bg-accent
						before:transition-transform before:duration-base before:ease-bounce
						hover:bg-surface-sunken
						aria-[current=page]:bg-accent-subtle aria-[current=page]:font-medium aria-[current=page]:text-accent
						aria-[current=page]:before:scale-y-100
					`
					: `
						ring-line hover:bg-surface
						aria-[current=page]:bg-surface aria-[current=page]:text-ink aria-[current=page]:shadow-raised aria-[current=page]:ring-1
					`,
				rail ? 'w-9 justify-center px-0' : 'w-full',
				props.class,
			)"
		>
			<slot name="leading">
				<AuColorDot
					v-if="color !== undefined"
					:color="color"
					class="mx-1"
				/>
				<AuIcon
					v-else-if="icon"
					:icon="icon"
				/>
			</slot>
			<span
				v-if="!rail"
				class="min-w-0 flex-1 truncate"
			>{{ label }}</span>
			<span
				v-if="!rail && count"
				class="au-metric text-2xs text-ink-faint"
			>{{ count }}</span>
			<span
				v-if="badge"
				:class="cn(
					'rounded-pill bg-accent',
					rail ? 'absolute inset-e-1.5 top-1 size-2' : 'min-w-4.5 px-1 text-center au-metric text-3xs/4 text-on-accent',
				)"
				data-au-nav-badge
			><span :class="rail ? 'sr-only' : undefined">{{ badge }}</span></span>
			<slot name="trailing" />
		</component>
	</AuTooltip>
</template>
