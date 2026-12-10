<script setup lang="ts">
import { cva } from 'class-variance-authority'
import { computed, type Component, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIconButton from '../AuButton/AuIconButton.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CloseGlyph, DangerGlyph, InfoGlyph, SuccessGlyph, WarningGlyph } from '../icons'

const props = withDefaults(
	defineProps<{
		tone?: 'info' | 'success' | 'warning' | 'danger'
		title?: string
		/** Shows a close button that emits `dismiss`; the parent removes the alert. */
		dismissible?: boolean
		/** Replaces the tone's glyph. */
		icon?: Component
		class?: HTMLAttributes['class']
	}>(),
	{ tone: 'info', title: undefined, dismissible: false, icon: undefined, class: undefined },
)

const emit = defineEmits<{ dismiss: [] }>()

const messages = useAudhumlaMessages()

const alertVariants = cva('flex items-start gap-2.5 rounded-card border px-3.5 py-3 text-sm text-pretty text-ink', {
	variants: {
		tone: {
			info: 'border-info/35 bg-info-subtle',
			success: 'border-success/35 bg-success-subtle',
			warning: 'border-warning/40 bg-warning-subtle',
			danger: 'border-danger/35 bg-danger-subtle',
		},
	},
})

const ICONS = {
	info: { glyph: InfoGlyph, class: 'text-info' },
	success: { glyph: SuccessGlyph, class: 'text-success' },
	warning: { glyph: WarningGlyph, class: 'text-warning' },
	danger: { glyph: DangerGlyph, class: 'text-danger' },
} as const

// Errors interrupt (role alert); the other tones are polite status updates.
const toneIcon = computed(() => ICONS[props.tone])
</script>

<template>
	<div
		:role="tone === 'danger' ? 'alert' : 'status'"
		:class="cn(alertVariants({ tone }), props.class)"
	>
		<AuIcon
			:icon="props.icon ?? toneIcon.glyph"
			:class="cn('mt-0.5', toneIcon.class)"
		/>
		<div class="min-w-0 flex-1">
			<p
				v-if="title"
				class="mb-0.5 font-semibold text-ink-strong"
			>
				{{ title }}
			</p>
			<slot />
			<div
				v-if="$slots.actions"
				class="mt-2.5 flex flex-wrap items-center gap-2"
			>
				<slot name="actions" />
			</div>
		</div>
		<AuIconButton
			v-if="dismissible"
			:icon="CloseGlyph"
			:label="messages.dismiss"
			size="sm"
			class="-my-1 -me-1.5"
			@click="emit('dismiss')"
		/>
	</div>
</template>
