<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { useAnimatedNumber } from '../../behaviors/useAnimatedNumber'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'

/**
 * A figure that counts up to its value when it changes. Tabular digits keep the box from
 * jittering while it runs, and a screen reader gets the final value, not the count.
 */
const props = withDefaults(
	defineProps<{
		value: number | null | undefined
		decimals?: number
		duration?: number
		/** Drawn while there is no value. */
		placeholder?: string
		/** BCP 47 tag for digit grouping; the library's language by default. */
		locale?: string
		class?: HTMLAttributes['class']
	}>(),
	{ decimals: 0, duration: undefined, placeholder: '–', locale: undefined, class: undefined },
)

const messages = useAudhumlaMessages()
const display = useAnimatedNumber(() => props.value, { decimals: () => props.decimals, duration: () => props.duration })

const tag = computed(() => props.locale ?? messages.value.locale)
const format = (value: number) =>
	new Intl.NumberFormat(tag.value, { minimumFractionDigits: props.decimals, maximumFractionDigits: props.decimals }).format(value)

const shown = computed(() => (display.value === null ? props.placeholder : format(display.value)))
const spoken = computed(() => (props.value == null ? props.placeholder : format(props.value)))
</script>

<template>
	<slot
		v-if="$slots.default"
		:value="display"
	/>
	<span
		v-else
		:class="cn('tabular-nums', props.class)"
	>
		<span aria-hidden="true">{{ shown }}</span>
		<span class="sr-only">{{ spoken }}</span>
	</span>
</template>
