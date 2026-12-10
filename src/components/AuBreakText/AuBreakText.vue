<script setup lang="ts">
import { computed } from 'vue'

/**
 * A long string with no spaces (a camera file name, a path, an id) shown whole, never cut
 * short: it wraps right after its separators first (`PXL_20261210_` / `183245123.jpg`)
 * and, where a piece is still too long for the line, anywhere.
 */
const props = withDefaults(
	defineProps<{
		text: string
		/** The characters a line may break after. */
		after?: string
		as?: string
	}>(),
	{ after: '_-./\\', as: 'span' },
)

const parts = computed(() => {
	if (!props.after) return [props.text]
	const chars = [...props.after].map((char) => char.replace(/[\\\]^-]/g, '\\$&')).join('')
	return props.text.split(new RegExp(`(?<=[${chars}])`))
})
</script>

<template>
	<component
		:is="as"
		class="wrap-anywhere"
	>
		<!-- Inline on purpose: a line break here would put spaces in the text. -->
		<!-- eslint-disable vue/multiline-html-element-content-newline -->
		<template
			v-for="(part, index) in parts"
			:key="index"
		><wbr v-if="index > 0">{{ part }}</template>
		<!-- eslint-enable vue/multiline-html-element-content-newline -->
	</component>
</template>
