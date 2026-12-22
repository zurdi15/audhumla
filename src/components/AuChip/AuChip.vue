<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed, type Component, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CloseGlyph } from '../icons'

export type AuChipTone = 'neutral' | 'accent' | 'accent-2' | 'success' | 'warning' | 'danger' | 'info'

const props = withDefaults(
	defineProps<{
		tone?: AuChipTone
		size?: 'sm' | 'md' | 'lg'
		/** A pill instead of the theme's corners. */
		round?: boolean
		/** 'button' makes a toggle; pass `pressed` with it. */
		as?: string | Component
		/** Pressed chips switch to the accent tone. */
		pressed?: boolean
		/** A colour from the app's data (a label's colour), shown as a dot before the text. */
		color?: string | null
		/** A dot in the tone's colour: a status at a glance. */
		dot?: boolean
		/** The dot pulses: something is under way. */
		live?: boolean
		/** Before the text. The `leading` slot takes anything else (a spinner, a coloured icon). */
		icon?: Component
		/** After the text. The `trailing` slot takes anything else. */
		iconEnd?: Component
		/** Only on a plain chip: a button or link can't hold another button. */
		removable?: boolean
		/** Names the remove button, e.g. "Remove Urgent". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{
		tone: 'neutral',
		size: 'md',
		round: false,
		as: 'span',
		pressed: undefined,
		color: undefined,
		dot: false,
		live: false,
		icon: undefined,
		iconEnd: undefined,
		removable: false,
		label: undefined,
		class: undefined,
	},
)

const emit = defineEmits<{ remove: [] }>()

const messages = useAudhumlaMessages()

const chipVariants = cva(
	'inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-inner border whitespace-nowrap transition duration-fast ease-out',
	{
		variants: {
			tone: {
				neutral: 'border-line bg-surface text-ink',
				accent: 'border-accent/35 bg-accent-subtle text-accent',
				// A theme without a second accent aliases it to the first.
				'accent-2': 'border-accent-2/35 bg-accent-2-subtle text-accent-2',
				success: 'border-success/35 bg-success-subtle text-success',
				warning: 'border-warning/40 bg-warning-subtle text-warning',
				danger: 'border-danger/35 bg-danger-subtle text-danger',
				info: 'border-info/35 bg-info-subtle text-info',
			},
			size: {
				sm: 'h-5 gap-1 px-1.5 text-xs',
				md: 'h-6 px-2 text-sm pointer-coarse:h-7',
				lg: 'h-8 px-3 text-base pointer-coarse:h-9',
			},
			interactive: {
				true: 'cursor-pointer select-none hover:border-line-strong active:scale-95',
			},
		},
	},
)

const DOT_TONES: Record<AuChipTone, string> = {
	neutral: 'bg-ink-faint',
	accent: 'bg-accent',
	'accent-2': 'bg-accent-2',
	success: 'bg-success',
	warning: 'bg-warning',
	danger: 'bg-danger',
	info: 'bg-info',
}

const iconSize = computed(() => (props.size === 'lg' ? 'md' : props.size === 'md' ? 'sm' : 'xs'))
const isButton = computed(() => props.as === 'button')
const interactive = computed(() => props.as !== 'span')
const effectiveTone = computed<AuChipTone>(() => (props.pressed ? 'accent' : props.tone))
const removeLabel = computed(() => (props.label ? messages.value.removeNamed(props.label) : messages.value.remove))
</script>

<template>
	<component
		:is="as"
		:type="isButton ? 'button' : undefined"
		:aria-pressed="pressed === undefined ? undefined : String(pressed)"
		:class="cn(chipVariants({ tone: effectiveTone, size, interactive }), round && 'rounded-pill', props.class)"
	>
		<span
			v-if="color !== undefined"
			class="size-2 shrink-0 rounded-pill bg-ink-faint"
			:style="color ? { backgroundColor: color } : undefined"
			aria-hidden="true"
		/>
		<span
			v-else-if="dot"
			:class="cn('size-1.5 shrink-0 rounded-pill', DOT_TONES[effectiveTone], live && 'animate-pulse')"
			aria-hidden="true"
		/>
		<slot name="leading">
			<AuIcon
				v-if="icon"
				:icon="icon"
				:size="iconSize"
				:class="effectiveTone === 'neutral' ? 'text-ink-muted' : undefined"
			/>
		</slot>
		<span
			v-if="$slots.default"
			class="au-inline-icons min-w-0 truncate"
		><slot /></span>
		<slot name="trailing">
			<AuIcon
				v-if="iconEnd"
				:icon="iconEnd"
				:size="iconSize"
				:class="effectiveTone === 'neutral' ? 'text-ink-muted' : undefined"
			/>
		</slot>
		<button
			v-if="removable && !interactive"
			type="button"
			class="-me-1 grid size-4 cursor-pointer place-items-center rounded-inner text-ink-muted hover:bg-surface-sunken hover:text-ink"
			:aria-label="removeLabel"
			@click.stop="emit('remove')"
		>
			<AuIcon
				:icon="CloseGlyph"
				size="xs"
				:stroke="2.25"
			/>
		</button>
	</component>
</template>
