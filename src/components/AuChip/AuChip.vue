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
		size?: 'sm' | 'md'
		/** 'button' makes a toggle; pass `pressed` with it. */
		as?: string | Component
		/** Pressed chips switch to the accent tone. */
		pressed?: boolean
		/** A colour from the app's data (a label's colour), shown as a dot before the text. */
		color?: string | null
		icon?: Component
		/** Only on a plain chip: a button or link can't hold another button. */
		removable?: boolean
		/** Names the remove button, e.g. "Remove Urgent". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{
		tone: 'neutral',
		size: 'md',
		as: 'span',
		pressed: undefined,
		color: undefined,
		icon: undefined,
		removable: false,
		label: undefined,
		class: undefined,
	},
)

const emit = defineEmits<{ remove: [] }>()

const messages = useAudhumlaMessages()

const chipVariants = cva(
	'inline-flex max-w-full items-center gap-1.5 rounded-inner border whitespace-nowrap transition-colors duration-fast ease-out',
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
				sm: 'h-5 px-1.5 text-xs',
				md: 'h-6 px-2 text-sm pointer-coarse:h-7',
			},
			interactive: {
				true: 'cursor-pointer hover:border-line-strong',
			},
		},
	},
)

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
		:class="cn(chipVariants({ tone: effectiveTone, size, interactive }), props.class)"
	>
		<span
			v-if="color !== undefined"
			class="size-2 shrink-0 rounded-pill bg-ink-faint"
			:style="color ? { backgroundColor: color } : undefined"
			aria-hidden="true"
		/>
		<AuIcon
			v-else-if="icon"
			:icon="icon"
			size="sm"
			:class="effectiveTone === 'neutral' ? 'text-ink-muted' : undefined"
		/>
		<span class="truncate"><slot /></span>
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
