<script setup lang="ts">
import { computed, onBeforeUnmount, ref, type Component, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuSpinner from '../AuSpinner/AuSpinner.vue'
import { UploadGlyph } from '../icons'

/**
 * Where files come in: a large target that opens the system picker and takes files dropped
 * on it. Pressed, or with files dragged over it, it lights up with the accent instead of
 * shrinking under the thumb as a small control does: a whole card giving way reads as the
 * layout moving.
 *
 * `compact` makes it one row, for when the files are in and it only adds more.
 *
 * From the moment the picker opens until the files arrive it says it is getting them ready:
 * with hundreds of photos a phone takes a while to hand them over, and the page hears nothing
 * until it has them all. A cancelled picker ends the wait (the input's `cancel` event).
 */
const props = withDefaults(
	defineProps<{
		/** The call to action, and the target's accessible name: "Add photos and videos". */
		label: string
		/** A second line, shown with a fine pointer only (where dragging happens): "or drop them here". */
		hint?: string
		/** Handed to the picker as is; leave it out for any file. */
		accept?: string
		multiple?: boolean
		compact?: boolean
		disabled?: boolean
		/** Default: an upload arrow. */
		icon?: Component
		/** Shown while the picked files are on their way. Default: "Getting the files ready…". */
		waitingLabel?: string
		class?: HTMLAttributes['class']
	}>(),
	{
		hint: undefined,
		accept: undefined,
		multiple: true,
		compact: false,
		disabled: false,
		icon: undefined,
		waitingLabel: undefined,
		class: undefined,
	},
)

const emit = defineEmits<{ files: [files: File[]] }>()

const input = ref<HTMLInputElement | null>(null)
const messages = useAudhumlaMessages()

// Between opening the picker and getting the files. A browser without the input's `cancel`
// event (Safari before 16.4) never says the picker was dismissed: a drop or the ceiling end
// the wait, and a press opens the picker afresh. Handing over hundreds of videos can take
// minutes, hence a ceiling that long.
const WAIT_CEILING_MS = 10 * 60 * 1000
const waiting = ref(false)
let ceiling: ReturnType<typeof setTimeout> | undefined

function stopWaiting() {
	waiting.value = false
	clearTimeout(ceiling)
}

onBeforeUnmount(() => clearTimeout(ceiling))

// Every child the pointer crosses fires its own enter and leave: a count, or the light flickers.
const depth = ref(0)
const dragging = computed(() => depth.value > 0)

function carriesFiles(event: DragEvent): boolean {
	return Array.from(event.dataTransfer?.types ?? []).includes('Files')
}

function onEnter(event: DragEvent) {
	if (props.disabled || !carriesFiles(event)) return
	depth.value++
}

function onLeave(event: DragEvent) {
	if (!carriesFiles(event)) return
	depth.value = Math.max(0, depth.value - 1)
}

function onDrop(event: DragEvent) {
	depth.value = 0
	stopWaiting()
	if (props.disabled) return
	const files = Array.from(event.dataTransfer?.files ?? [])
	if (files.length > 0) emit('files', files)
}

function onPick(event: Event) {
	stopWaiting()
	const field = event.target as HTMLInputElement
	const files = Array.from(field.files ?? [])
	if (files.length > 0) emit('files', files)
	// Cleared every time: picking the same file again would otherwise fire no change.
	field.value = ''
}

function open() {
	if (props.disabled) return
	waiting.value = true
	clearTimeout(ceiling)
	ceiling = setTimeout(stopWaiting, WAIT_CEILING_MS)
	input.value?.click()
}

defineExpose({ open })
</script>

<template>
	<div
		data-au-dropzone
		:data-dragging="dragging || undefined"
		:class="cn('grid', props.class)"
		@dragenter.prevent="onEnter"
		@dragover.prevent
		@dragleave="onLeave"
		@drop.prevent="onDrop"
	>
		<input
			ref="input"
			type="file"
			class="hidden"
			tabindex="-1"
			aria-hidden="true"
			:accept="accept"
			:multiple="multiple"
			:disabled="disabled"
			@change="onPick"
			@cancel="stopWaiting"
		>
		<button
			type="button"
			:disabled="disabled"
			:data-au-lit="dragging || waiting || undefined"
			:aria-busy="waiting || undefined"
			:class="cn(
				'flex w-full items-center justify-center rounded-card border-2 border-dashed au-accent-press border-line-strong text-ink-muted',
				'hover:border-accent hover:text-ink disabled:cursor-not-allowed disabled:opacity-50',
				compact ? 'gap-2 px-4 py-3' : 'min-h-48 flex-col gap-3 p-6 text-center',
			)"
			@click="open"
		>
			<AuSpinner
				v-if="waiting"
				:size="compact ? 'lg' : 'md'"
				:class="cn('text-accent', !compact && 'size-12')"
			/>
			<AuIcon
				v-else
				:icon="icon ?? UploadGlyph"
				:size="compact ? 'lg' : 'md'"
				:class="!compact && 'size-12'"
			/>
			<span :class="cn('font-display font-semibold', compact && 'text-sm')">{{
				waiting ? (waitingLabel ?? messages.preparingFiles) : label
			}}</span>
			<span
				v-if="hint && !compact && !waiting"
				class="hidden text-sm text-ink-faint pointer-fine:block"
			>{{ hint }}</span>
		</button>
	</div>
</template>
