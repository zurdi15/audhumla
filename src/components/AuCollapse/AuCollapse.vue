<script setup lang="ts">
import { ref, watch, type HTMLAttributes } from 'vue'

/**
 * Content that unfolds and folds away: the body of an expandable card, the details of an
 * `AuDisclosure`. The trigger is the app's own; give it `aria-expanded`, and `aria-controls`
 * with the id passed here. Attributes land on the unfolding element.
 */
const props = withDefaults(
	defineProps<{
		open: boolean
		/** Render the content only once first opened; it then stays mounted, keeping its state. */
		lazy?: boolean
		as?: string
		/** Classes for the content inside the unfolding row. */
		class?: HTMLAttributes['class']
	}>(),
	{ lazy: true, as: 'div', class: undefined },
)

defineOptions({ inheritAttrs: false })

// The row grows from nothing to its content and back (grid-template-rows from 0fr), so the
// content unfolds instead of appearing in place. At rest the row is implicit: only the
// moving frames name its size, or one rule would win both. It clips only while it moves,
// or the focus rings inside would be cut at its edges. Its one column is minmax(0, 1fr): an
// auto column would grow to the longest unbreakable line inside (a scrolling path) and
// push the content past its container.
const rendered = ref(false)
watch(
	() => props.open || !props.lazy,
	(show) => {
		if (show) rendered.value = true
	},
	{ immediate: true },
)
</script>

<template>
	<Transition
		enter-from-class="grid-rows-[0fr] opacity-0"
		enter-active-class="transition-[grid-template-rows,opacity] duration-slow ease-out *:overflow-hidden"
		enter-to-class="grid-rows-[1fr]"
		leave-from-class="grid-rows-[1fr]"
		leave-active-class="transition-[grid-template-rows,opacity] duration-base ease-in-out *:overflow-hidden"
		leave-to-class="grid-rows-[0fr] opacity-0"
	>
		<component
			:is="as"
			v-if="rendered"
			v-show="open"
			v-bind="$attrs"
			class="grid grid-cols-1"
		>
			<div class="min-h-0 min-w-0">
				<div :class="props.class">
					<slot />
				</div>
			</div>
		</component>
	</Transition>
</template>
