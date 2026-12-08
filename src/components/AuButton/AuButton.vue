<script setup lang="ts">
import { computed, type Component, type HTMLAttributes } from 'vue'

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
		/** Busy but still focusable: blocks clicks without dropping focus to <body>. */
		loading?: boolean
		icon?: Component
		iconEnd?: Component
		/** Keyboard hint shown on pointer devices, e.g. "Mod+Enter". Binding the key is up to the app. */
		shortcut?: string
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
		class: undefined,
	},
)

const isNativeButton = computed(() => props.as === 'button')
// Native `disabled` only for a real <button> that is genuinely unavailable; links and
// busy buttons use aria-disabled so they keep focus.
const ariaDisabled = computed(() => props.loading || (props.disabled && !isNativeButton.value))
const iconSize = computed(() => (props.size === 'lg' ? 'lg' : 'md'))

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
		:class="cn(buttonVariants({ variant, tone, size, block }), props.class)"
		@click.capture="onClickCapture"
	>
		<AuSpinner v-if="loading" />
		<AuIcon
			v-else-if="icon"
			:icon="icon"
			:size="iconSize"
		/>
		<slot />
		<AuIcon
			v-if="iconEnd"
			:icon="iconEnd"
			:size="iconSize"
		/>
		<AuKbd
			v-if="shortcut"
			:shortcut="shortcut"
			class="ms-1 hidden pointer-fine:inline-flex"
		/>
	</component>
</template>
