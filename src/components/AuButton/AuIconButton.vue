<script setup lang="ts">
import { computed, type Component, type FunctionalComponent, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuTooltip from '../AuTooltip/AuTooltip.vue'
import AuButton from './AuButton.vue'
import { iconButtonSizes, type ButtonSize, type ButtonTone, type ButtonVariant } from './variants'

const props = withDefaults(
	defineProps<{
		/** Without it, the `icon` slot draws the glyph: an icon font, say. */
		icon?: Component
		/** Required: the button's only accessible name. */
		label: string
		variant?: ButtonVariant
		tone?: ButtonTone
		size?: ButtonSize
		/** A circle instead of the theme's corners: arrows over a picture, a carousel. */
		round?: boolean
		as?: string | Component
		type?: 'button' | 'submit' | 'reset'
		disabled?: boolean
		loading?: boolean
		/** Shows the label as a tooltip on hover and focus, with the shortcut if there is one. */
		tooltip?: boolean
		tooltipSide?: 'top' | 'right' | 'bottom' | 'left'
		/** A hint for the tooltip; binding the key is up to the app. */
		shortcut?: string
		/** Makes it a toggle: sets `aria-pressed`, and a pressed button takes the accent. */
		pressed?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{
		icon: undefined,
		variant: 'ghost',
		tone: 'default',
		size: 'md',
		round: false,
		as: 'button',
		type: 'button',
		disabled: false,
		loading: false,
		tooltip: false,
		tooltipSide: 'top',
		shortcut: undefined,
		pressed: undefined,
		class: undefined,
	},
)

// With a tooltip the root is a fragment, so what a parent passes (a menu trigger's handlers and
// aria attributes) is forwarded to the button by hand.
defineOptions({ inheritAttrs: false })

/** Without a tooltip the button is the root, not a fragment around it. */
const Passthrough: FunctionalComponent = (_, { slots }) => slots.default?.()[0]

const tip = computed(() =>
	props.tooltip ? { content: props.label, shortcut: props.shortcut, side: props.tooltipSide } : {},
)

const GLYPH_SIZES = { sm: 'sm', md: 'md', lg: 'lg' } as const
</script>

<template>
	<component
		:is="tooltip ? AuTooltip : Passthrough"
		v-bind="tip"
	>
		<AuButton
			v-bind="$attrs"
			:as="as"
			:type="type"
			:variant="variant"
			:tone="tone"
			:size="size"
			:disabled="disabled"
			:loading="loading"
			:pressed="pressed"
			:aria-label="label"
			:class="cn(iconButtonSizes[size], round && 'rounded-pill', props.class)"
		>
			<template #icon>
				<slot name="icon">
					<AuIcon
						v-if="icon"
						:icon="icon"
						:size="GLYPH_SIZES[size]"
					/>
				</slot>
			</template>
			<template
				v-if="$slots.loader"
				#loader
			>
				<slot name="loader" />
			</template>
		</AuButton>
	</component>
</template>
