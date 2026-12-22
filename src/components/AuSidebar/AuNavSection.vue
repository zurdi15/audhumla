<script setup lang="ts">
import type { HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'

/** A titled group of items in an AuSidebar: the title, a thread, an action, and a list. */
const props = withDefaults(
	defineProps<{
		title: string
		class?: HTMLAttributes['class']
	}>(),
	{ class: undefined },
)

defineSlots<{
	/** The items, each in its `<li>`. */
	default?(): unknown
	/** Replaces the title's text: a link to the whole list. */
	title?(): unknown
	/** After the thread: a button to add one. */
	action?(): unknown
}>()
</script>

<template>
	<section :class="cn('min-w-0', props.class)">
		<h2 class="flex items-center gap-2 px-2 pt-4 pb-1.5 au-caption">
			<slot name="title">
				{{ title }}
			</slot>
			<span
				class="au-thread"
				aria-hidden="true"
			/>
			<slot name="action" />
		</h2>
		<ul class="grid gap-px">
			<slot />
		</ul>
	</section>
</template>
