<script setup lang="ts">
import { computed, useSlots, type Component, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuKbd from '../AuKbd/AuKbd.vue'
import AuSpinner from '../AuSpinner/AuSpinner.vue'
import { buttonVariants, type ButtonSize, type ButtonTone, type ButtonVariant } from './variants'

const props = withDefaults(
	defineProps<{
		variant?: ButtonVariant
		tone?: ButtonTone
		size?: ButtonSize
		block?: boolean
		/** 'button', 'a', or a component such as RouterLink (pass `to` as an attribute). */
		as?: string | Component
		type?: 'button' | 'submit' | 'reset'
		disabled?: boolean
		/**
		 * Busy but still focusable: blocks clicks without dropping focus to <body>.
		 * The spinner takes the place of the icon (the leading one, else the trailing
		 * one); a button without icons keeps its width and shows it over the label.
		 */
		loading?: boolean
		/** Before the label. The `icon` slot takes anything else. */
		icon?: Component
		/** After the label. The `icon-end` slot takes anything else. */
		iconEnd?: Component
		/** Keyboard hint shown on pointer devices, e.g. "Mod+Enter". Binding the key is up to the app. */
		shortcut?: string
		/** Below this width only the icon shows; the label stays as the accessible name. `true` means below `sm`. */
		collapseLabel?: boolean | 'sm' | 'md'
		/** Makes it a toggle: sets `aria-pressed`, and a pressed button takes the accent. */
		pressed?: boolean
		/** A number after the label, such as the filters in use. It stays when the label collapses. */
		count?: number | string
		class?: HTMLAttributes['class']
	}>(),
	{
		variant: 'secondary',
		tone: 'default',
		size: 'md',
		block: false,
		as: 'button',
		type: 'button',
		disabled: false,
		loading: false,
		icon: undefined,
		iconEnd: undefined,
		shortcut: undefined,
		collapseLabel: false,
		pressed: undefined,
		count: undefined,
		class: undefined,
	},
)

const isNativeButton = computed(() => props.as === 'button')
// Native `disabled` only for a real <button> that is genuinely unavailable; links and
// busy buttons use aria-disabled so they keep focus.
const ariaDisabled = computed(() => props.loading || (props.disabled && !isNativeButton.value))
const iconSize = computed(() => (props.size === 'lg' ? 'lg' : 'md'))

const slots = useSlots()
const hasIcon = computed(() => Boolean(props.icon || slots.icon))
const hasIconEnd = computed(() => Boolean(props.iconEnd || slots['icon-end']))
/** Where the spinner goes while loading: in an icon's place, or over the whole label. */
const loaderAt = computed(() => (hasIcon.value ? 'start' : hasIconEnd.value ? 'end' : 'over'))

// Over the variant's own hover, so a pressed button stays pressed under the pointer.
const PRESSED = 'border-accent/35 bg-accent-subtle text-accent hover:bg-accent-subtle hover:text-accent'

const collapseClass = computed(() => (props.collapseLabel === 'md' ? 'max-md:sr-only' : props.collapseLabel ? 'max-sm:sr-only' : undefined))

function onClickCapture(event: MouseEvent) {
	if (!ariaDisabled.value) return
	// Capture runs first at the target, so this also stops the parent's @click.
	event.preventDefault()
	event.stopImmediatePropagation()
}
</script>

<template>
	<component
		:is="as"
		:type="isNativeButton ? type : undefined"
		:disabled="isNativeButton ? disabled : undefined"
		:aria-disabled="ariaDisabled ? 'true' : undefined"
		:aria-busy="loading ? 'true' : undefined"
		:aria-pressed="pressed === undefined ? undefined : String(pressed)"
		:class="cn(buttonVariants({ variant, tone, size, block }), pressed && PRESSED, props.class)"
		v-bind="ariaDisabled ? { onClickCapture } : {}"
	>
		<slot
			v-if="loading && loaderAt === 'start'"
			name="loader"
		>
			<AuSpinner :size="iconSize" />
		</slot>
		<slot
			v-else-if="hasIcon"
			name="icon"
		>
			<AuIcon
				:icon="icon!"
				:size="iconSize"
			/>
		</slot>
		<span
			v-if="loading && loaderAt === 'over'"
			class="absolute inset-0 grid place-items-center"
		>
			<slot name="loader"><AuSpinner :size="iconSize" /></slot>
		</span>
		<!-- Transparent, not hidden: the label keeps the width and stays the accessible name. -->
		<span
			v-if="loading && loaderAt === 'over'"
			class="inline-flex items-center gap-2 opacity-0"
		><slot /></span>
		<span
			v-else-if="collapseLabel"
			:class="collapseClass"
		><slot /></span>
		<slot v-else />
		<slot
			v-if="loading && loaderAt === 'end'"
			name="loader"
		>
			<AuSpinner :size="iconSize" />
		</slot>
		<slot
			v-else-if="hasIconEnd"
			name="icon-end"
		>
			<AuIcon
				:icon="iconEnd!"
				:size="iconSize"
			/>
		</slot>
		<span
			v-if="count !== undefined && count !== ''"
			:class="cn(
				'grid h-4.5 min-w-4.5 place-items-center rounded-pill px-1 au-metric text-2xs font-semibold',
				variant === 'primary' ? 'bg-on-accent text-accent' : 'bg-accent text-on-accent',
			)"
		>{{ count }}</span>
		<AuKbd
			v-if="shortcut"
			:shortcut="shortcut"
			class="ms-1 hidden pointer-fine:inline-flex"
		/>
	</component>
</template>
