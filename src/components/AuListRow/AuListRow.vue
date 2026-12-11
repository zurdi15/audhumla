<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { ChevronRightGlyph } from '../icons'

/**
 * A row that is one big target: a leading visual, a label with an optional second line,
 * trailing content and an optional chevron. A button by default; `as` makes it a link or a
 * RouterLink (pass `to` as an attribute). The default slot sits under the label for extra lines.
 */
const props = withDefaults(
	defineProps<{
		label: string
		sublabel?: string
		/** Shows a chevron after the content, the cue that the row leads somewhere. */
		chevron?: boolean
		as?: string | Component
		class?: HTMLAttributes['class']
	}>(),
	{ sublabel: undefined, chevron: false, as: 'button', class: undefined },
)
</script>

<template>
	<component
		:is="as"
		:type="as === 'button' ? 'button' : undefined"
		:class="cn(
			'flex w-full cursor-pointer items-center gap-3 rounded-card border border-line bg-surface p-3.5 text-start',
			'transition-colors duration-fast ease-out hover:bg-surface-sunken',
			props.class,
		)"
	>
		<slot name="leading" />
		<span class="block min-w-0 flex-1">
			<span class="block truncate text-base font-medium text-ink">{{ label }}</span>
			<span
				v-if="sublabel"
				class="block truncate text-sm text-ink-muted"
			>{{ sublabel }}</span>
			<slot />
		</span>
		<slot name="trailing" />
		<AuIcon
			v-if="chevron"
			:icon="ChevronRightGlyph"
			class="shrink-0 text-ink-faint"
		/>
	</component>
</template>
