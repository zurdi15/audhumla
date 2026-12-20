<script lang="ts">
import { ref } from 'vue'

import { inBrowser } from '../../behaviors/internal'

// One clock for every relative time on the page, ticking once a minute while any is mounted.
const now = ref(Date.now())
let users = 0
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(): () => void {
	users += 1
	if (users === 1 && inBrowser) {
		now.value = Date.now()
		timer = setInterval(() => (now.value = Date.now()), 60_000)
	}
	return () => {
		users -= 1
		if (users === 0 && timer !== undefined) {
			clearInterval(timer)
			timer = undefined
		}
	}
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	['year', 365 * 86_400],
	['month', 30 * 86_400],
	['week', 7 * 86_400],
	['day', 86_400],
	['hour', 3_600],
	['minute', 60],
]

/** "3 minutes ago", "in 2 days", "now" under a minute, in `locale`. */
export function formatRelativeTime(date: Date, nowMs: number, locale: string): string {
	const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
	const seconds = Math.round((date.getTime() - nowMs) / 1000)
	for (const [unit, size] of UNITS) {
		if (Math.abs(seconds) >= size) return format.format(Math.trunc(seconds / size), unit)
	}
	return format.format(0, 'second')
}

export function toDate(value: Date | number | string): Date {
	return value instanceof Date ? value : new Date(value)
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'

/**
 * A moment as people say it ("5 minutes ago"), in the components' language, refreshed every
 * minute. The full date is in `datetime` and in the tooltip. A number is milliseconds since
 * the epoch, as `Date` takes it.
 */
const props = withDefaults(
	defineProps<{
		value: Date | number | string
		class?: HTMLAttributes['class']
	}>(),
	{ class: undefined },
)

const messages = useAudhumlaMessages()
onBeforeUnmount(subscribe())

const date = computed(() => toDate(props.value))
const valid = computed(() => !Number.isNaN(date.value.getTime()))
const text = computed(() => (valid.value ? formatRelativeTime(date.value, now.value, messages.value.locale) : ''))
const full = computed(() =>
	valid.value
		? new Intl.DateTimeFormat(messages.value.locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date.value)
		: undefined,
)
</script>

<template>
	<time
		:datetime="valid ? date.toISOString() : undefined"
		:title="full"
		:class="cn('tabular-nums', props.class)"
	>{{ text }}</time>
</template>
