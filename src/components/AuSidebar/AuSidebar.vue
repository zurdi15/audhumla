<script setup lang="ts">
import { computed, toRef, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { provideSidebar } from './context'

/**
 * The app's sections down the side: a header, items that stay in place, a part that scrolls
 * and a foot. Collapsed it is a rail of icons, and the AuNavItems inside follow by themselves.
 */
const props = withDefaults(
	defineProps<{
		/** A rail of icons; the labels become tooltips. */
		collapsed?: boolean
		/** Inside a drawer: it fills it, with no border of its own, and never collapses. */
		embedded?: boolean
		/** Marks the page on screen in the accent, with an edge, instead of as a raised card. */
		accent?: boolean
		/** Names the navigation. Default: "Navigation". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ collapsed: false, embedded: false, accent: false, label: undefined, class: undefined },
)

defineSlots<{
	/** The brand and the collapse button. */
	header?(props: { collapsed: boolean }): unknown
	/** Items above the part that scrolls. */
	top?(props: { collapsed: boolean }): unknown
	/** The part that scrolls: sections of items. */
	default?(props: { collapsed: boolean }): unknown
	/** Pinned to the bottom: the account, the settings. */
	footer?(props: { collapsed: boolean }): unknown
}>()

const messages = useAudhumlaMessages()
const rail = computed(() => props.collapsed && !props.embedded)
provideSidebar({ collapsed: rail, accent: toRef(() => props.accent) })
</script>

<template>
	<nav
		:aria-label="label ?? messages.navigation"
		:data-collapsed="rail ? '' : undefined"
		:class="cn(
			'flex h-full flex-col bg-surface-sunken',
			embedded ? 'w-full' : rail ? 'w-14 border-e border-line' : 'w-64 border-e border-line',
			props.class,
		)"
	>
		<div
			v-if="$slots.header"
			:class="cn('flex h-14 shrink-0 items-center gap-2 px-3', rail && 'justify-center px-0')"
		>
			<slot
				name="header"
				:collapsed="rail"
			/>
		</div>
		<div
			v-if="$slots.top"
			:class="cn('grid shrink-0 gap-px px-2', rail && 'justify-items-center')"
		>
			<slot
				name="top"
				:collapsed="rail"
			/>
		</div>
		<div :class="cn('min-h-0 flex-1 overflow-y-auto px-2 pb-2', rail && 'grid content-start justify-items-center gap-px')">
			<slot :collapsed="rail" />
		</div>
		<div
			v-if="$slots.footer"
			class="shrink-0 border-t border-line au-safe-bottom"
		>
			<div :class="cn('grid gap-px p-2', rail && 'justify-items-center')">
				<slot
					name="footer"
					:collapsed="rail"
				/>
			</div>
		</div>
	</nav>
</template>
