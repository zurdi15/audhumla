<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { useRadioGroup, type RadioValue } from './radio'

const props = withDefaults(
	defineProps<{
		value: RadioValue
		disabled?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ disabled: false, class: undefined },
)

const group = useRadioGroup()
const isDisabled = computed(() => props.disabled || group.disabled.value)
</script>

<template>
	<label
		:class="cn(
			'group inline-flex items-start gap-2.5 text-base pointer-coarse:text-md',
			isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
			props.class,
		)"
	>
		<span
			:class="cn(
				'relative mt-0.5 grid size-4.5 shrink-0 place-items-center transition-transform duration-fast ease-out pointer-coarse:size-5',
				!isDisabled && 'group-active:scale-90',
			)"
		>
			<input
				type="radio"
				:name="group.name.value"
				:value="value"
				:checked="group.value.value === value"
				:disabled="isDisabled"
				:aria-describedby="group.describedBy.value"
				class="
					peer size-full cursor-pointer appearance-none rounded-pill border border-ink-faint bg-surface
					transition-colors duration-fast ease-out
					checked:border-accent
					enabled:hover:border-accent
					disabled:cursor-not-allowed
				"
				@change="group.select(value)"
			>
			<span
				class="
					pointer-events-none absolute size-2 scale-0 rounded-pill bg-accent opacity-0 transition duration-base ease-bounce
					peer-checked:scale-100 peer-checked:opacity-100
				"
			/>
		</span>
		<span class="min-w-0"><slot /></span>
	</label>
</template>
