<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuButton from './AuButton.vue'
import { iconButtonSizes, type ButtonSize, type ButtonTone, type ButtonVariant } from './variants'

const props = withDefaults(
	defineProps<{
		icon: Component
		/** Required: the button's only accessible name. */
		label: string
		variant?: ButtonVariant
		tone?: ButtonTone
		size?: ButtonSize
		as?: string | Component
		type?: 'button' | 'submit' | 'reset'
		disabled?: boolean
		loading?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{
		variant: 'ghost',
		tone: 'default',
		size: 'md',
		as: 'button',
		type: 'button',
		disabled: false,
		loading: false,
		class: undefined,
	},
)

const GLYPH_SIZES = { sm: 'sm', md: 'md', lg: 'lg' } as const
</script>

<template>
	<AuButton
		:as="as"
		:type="type"
		:variant="variant"
		:tone="tone"
		:size="size"
		:disabled="disabled"
		:loading="loading"
		:aria-label="label"
		:class="cn(iconButtonSizes[size], props.class)"
	>
		<template #icon>
			<AuIcon
				:icon="icon"
				:size="GLYPH_SIZES[size]"
			/>
		</template>
		<template
			v-if="$slots.loader"
			#loader
		>
			<slot name="loader" />
		</template>
	</AuButton>
</template>
