<script lang="ts">
/** One line of a log, with the moment it was written when the source knows it. */
export interface AuLogLine {
	text: string
	/** A Date, or milliseconds since the epoch. */
	ts?: Date | number
}

// CSI and OSC escape sequences: colours, cursor moves, window titles.
// eslint-disable-next-line no-control-regex
const ANSI = /\u001B(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007\u001B]*(?:\u0007|\u001B\\))/g

export function stripAnsi(text: string): string {
	return text.replace(ANSI, '')
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIconButton from '../AuButton/AuIconButton.vue'
import { ArrowDownToLineGlyph, CheckGlyph, CopyGlyph, WrapTextGlyph } from '../icons'

/**
 * A stream of log lines: mono, timestamps in tabular figures, ANSI escapes stripped. It
 * follows the tail as lines arrive unless scrolled up, when a button brings it back. Only the
 * newest `max` lines are drawn. `wrap` (v-model) breaks long lines instead of scrolling
 * sideways; the toolbar toggles it and copies the whole log.
 */
const props = withDefaults(
	defineProps<{
		lines: readonly (string | AuLogLine)[]
		/** Names the log region. */
		label: string
		max?: number
		class?: HTMLAttributes['class']
	}>(),
	{ max: 5000, class: undefined },
)

const wrap = defineModel<boolean>('wrap', { default: false })

const messages = useAudhumlaMessages()

const scroller = ref<HTMLElement | null>(null)
const following = ref(true)
const copied = ref(false)

const hidden = computed(() => Math.max(0, props.lines.length - props.max))
const shown = computed(() =>
	props.lines.slice(hidden.value).map((line, index) => {
		const entry = typeof line === 'string' ? { text: line } : line
		return { key: hidden.value + index, text: stripAnsi(entry.text), ts: entry.ts }
	}),
)

const timeFormat = computed(
	() => new Intl.DateTimeFormat(messages.value.locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
)
const stamp = (ts: Date | number) => timeFormat.value.format(ts instanceof Date ? ts : new Date(ts))

function atBottom(element: HTMLElement): boolean {
	return element.scrollHeight - element.scrollTop - element.clientHeight < 8
}

function onScroll() {
	if (scroller.value) following.value = atBottom(scroller.value)
}

function jumpToEnd() {
	const element = scroller.value
	if (!element) return
	element.scrollTop = element.scrollHeight
	following.value = true
}

watch(
	() => props.lines.length,
	async () => {
		if (!following.value) return
		await nextTick()
		jumpToEnd()
	},
	{ immediate: true },
)

async function copy() {
	const text = props.lines.map((line) => stripAnsi(typeof line === 'string' ? line : line.text)).join('\n')
	try {
		await navigator.clipboard.writeText(text)
		copied.value = true
		setTimeout(() => (copied.value = false), 1500)
	} catch {
		// No clipboard (an insecure context): the text stays selectable.
	}
}
</script>

<template>
	<div :class="cn('relative flex min-h-0 flex-col overflow-hidden rounded-card border border-line bg-surface-sunken', props.class)">
		<div class="flex items-center justify-end gap-1 border-b border-line px-2 py-1">
			<span
				v-if="hidden"
				class="me-auto truncate ps-1 text-xs text-ink-faint"
			>{{ messages.earlierLines(hidden) }}</span>
			<AuIconButton
				:icon="WrapTextGlyph"
				:label="messages.wrapLines"
				:aria-pressed="String(wrap)"
				size="sm"
				:variant="wrap ? 'secondary' : 'ghost'"
				@click="wrap = !wrap"
			/>
			<AuIconButton
				:icon="copied ? CheckGlyph : CopyGlyph"
				:label="copied ? messages.copied : messages.copyLog"
				size="sm"
				@click="copy"
			/>
		</div>
		<div
			ref="scroller"
			role="log"
			:aria-label="label"
			tabindex="0"
			class="min-h-0 flex-1 overflow-auto p-2 font-mono text-xs/relaxed text-ink"
			@scroll.passive="onScroll"
		>
			<div
				v-for="line in shown"
				:key="line.key"
				:class="cn('flex gap-3', wrap ? 'break-all whitespace-pre-wrap' : 'whitespace-pre')"
			>
				<span
					v-if="line.ts !== undefined"
					class="shrink-0 text-ink-faint tabular-nums select-none"
				>{{ stamp(line.ts) }}</span>
				<span class="min-w-0">{{ line.text }}</span>
			</div>
		</div>
		<AuIconButton
			:icon="ArrowDownToLineGlyph"
			:label="messages.jumpToEnd"
			variant="secondary"
			size="sm"
			:class="cn(
				'absolute inset-e-3 bottom-3 shadow-raised transition duration-base ease-spring',
				following ? 'pointer-events-none translate-y-2 opacity-0' : 'translate-y-0 opacity-100',
			)"
			:tabindex="following ? -1 : 0"
			@click="jumpToEnd"
		/>
	</div>
</template>
