<script setup lang="ts">
import { ref, watch, type HTMLAttributes } from 'vue'

/**
 * Text that arrives letter by letter, a short cascade: the textual twin of AuAnimatedNumber's
 * count-up. Every change of `text` replays it, and the element itself never remounts, so nothing
 * around it flickers. Assistive tech reads the word, not the spelling.
 */
const props = withDefaults(
	defineProps<{
		text: string
		/** Milliseconds between one letter and the next; short, so a long name does not make the end wait. */
		step?: number
		class?: HTMLAttributes['class']
	}>(),
	{ step: 26, class: undefined },
)

const generation = ref(0)
watch(
	() => props.text,
	() => generation.value++,
)
</script>

<template>
	<span
		:aria-label="text"
		:class="props.class"
	>
		<span
			v-for="(letter, index) in [...text]"
			:key="`${generation}-${index}`"
			aria-hidden="true"
			class="inline-block animate-letter-in"
			:style="{ animationDelay: `${index * step}ms` }"
		>{{ letter === ' ' ? ' ' : letter }}</span>
	</span>
</template>
