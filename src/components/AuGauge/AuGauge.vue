<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'

/**
 * A reading on a dial: a 270° arc that fills with the value, the number in the middle and a
 * caption under it. Past `warnAt` it turns warning, past `dangerAt` danger; the two marks sit
 * on the track. Size it with `size-*`; the stroke scales with it. The default slot replaces the
 * number.
 */
const props = withDefaults(
	defineProps<{
		value: number
		max?: number
		/** Names the reading; shown under the number unless `hideLabel`. */
		label: string
		hideLabel?: boolean
		unit?: string
		/** Formats the number in the middle; overrides `unit`. */
		format?: (value: number) => string
		tone?: 'accent' | 'success' | 'info'
		/** In the units of `value`; left out, no mark and no change of tone. */
		warnAt?: number
		dangerAt?: number
		class?: HTMLAttributes['class']
	}>(),
	{
		max: 100,
		hideLabel: false,
		unit: '%',
		format: undefined,
		tone: 'accent',
		warnAt: undefined,
		dangerAt: undefined,
		class: undefined,
	},
)

const messages = useAudhumlaMessages()

const RADIUS = 42
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const ARC = CIRCUMFERENCE * 0.75

const fraction = computed(() => (props.max > 0 ? Math.min(1, Math.max(0, props.value / props.max)) : 0))
const activeTone = computed(() => {
	if (props.dangerAt !== undefined && props.value >= props.dangerAt) return 'danger'
	if (props.warnAt !== undefined && props.value >= props.warnAt) return 'warning'
	return props.tone
})
const STROKES = {
	accent: 'stroke-accent',
	success: 'stroke-success',
	info: 'stroke-info',
	warning: 'stroke-warning',
	danger: 'stroke-danger',
} as const

const text = computed(() => {
	if (!Number.isFinite(props.value)) return '–'
	if (props.format) return props.format(props.value)
	return `${new Intl.NumberFormat(messages.value.locale, { maximumFractionDigits: 0 }).format(props.value)}${props.unit}`
})

/** A short radial mark across the track at `at` (value units). */
function mark(at: number | undefined) {
	if (at === undefined || props.max <= 0) return null
	const angle = ((Math.min(1, Math.max(0, at / props.max)) * 270 + 135) * Math.PI) / 180
	const inner = RADIUS - 6
	const outer = RADIUS + 6
	return {
		x1: 50 + inner * Math.cos(angle),
		y1: 50 + inner * Math.sin(angle),
		x2: 50 + outer * Math.cos(angle),
		y2: 50 + outer * Math.sin(angle),
	}
}
const marks = computed(() => [mark(props.warnAt), mark(props.dangerAt)].filter((m) => m !== null))
</script>

<template>
	<div
		role="meter"
		:aria-valuenow="value"
		:aria-valuemin="0"
		:aria-valuemax="max"
		:aria-valuetext="text"
		:aria-label="label"
		:class="cn('relative inline-grid size-24 shrink-0 place-items-center', props.class)"
	>
		<svg
			viewBox="0 0 100 100"
			aria-hidden="true"
			class="absolute inset-0 size-full"
		>
			<g transform="rotate(135 50 50)">
				<circle
					cx="50"
					cy="50"
					:r="RADIUS"
					fill="none"
					class="stroke-surface-sunken"
					stroke-width="8"
					stroke-linecap="round"
					:stroke-dasharray="`${ARC} ${CIRCUMFERENCE}`"
				/>
				<circle
					cx="50"
					cy="50"
					:r="RADIUS"
					fill="none"
					:class="cn('transition-[stroke-dashoffset,stroke] duration-slow ease-spring', STROKES[activeTone])"
					stroke-width="8"
					stroke-linecap="round"
					:stroke-dasharray="`${ARC} ${CIRCUMFERENCE}`"
					:stroke-dashoffset="ARC * (1 - fraction)"
				/>
			</g>
			<line
				v-for="(m, i) in marks"
				:key="i"
				v-bind="m"
				class="stroke-line-strong"
				stroke-width="1.5"
			/>
		</svg>
		<span class="relative grid justify-items-center gap-0.5 leading-none">
			<span class="au-metric text-sm font-semibold text-ink"><slot>{{ text }}</slot></span>
			<span
				v-if="!hideLabel"
				class="text-2xs tracking-wide text-ink-muted uppercase"
			>{{ label }}</span>
		</span>
	</div>
</template>
