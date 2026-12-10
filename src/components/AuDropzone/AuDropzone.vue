<script setup lang="ts">
import { computed, ref, type Component, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { UploadGlyph } from '../icons'

/**
 * Where files come in: a large target that opens the system picker and takes files dropped
 * on it. Pressed, or with files dragged over it, it lights up with the accent instead of
 * shrinking under the thumb as a small control does: a whole card giving way reads as the
 * layout moving.
 *
 * `compact` makes it one row, for when the files are in and it only adds more.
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
		class?: HTMLAttributes['class']
	}>(),
	{ hint: undefined, accept: undefined, multiple: true, compact: false, disabled: false, icon: undefined, class: undefined },
)

const emit = defineEmits<{ files: [files: File[]] }>()

const input = ref<HTMLInputElement | null>(null)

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
	if (props.disabled) return
	const files = Array.from(event.dataTransfer?.files ?? [])
	if (files.length > 0) emit('files', files)
}

function onPick(event: Event) {
	const field = event.target as HTMLInputElement
	const files = Array.from(field.files ?? [])
	if (files.length > 0) emit('files', files)
	// Cleared every time: picking the same file again would otherwise fire no change.
	field.value = ''
}

function open() {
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
		>
		<button
			type="button"
			:disabled="disabled"
			:data-au-lit="dragging || undefined"
			:class="cn(
				'flex w-full items-center justify-center rounded-card border-2 border-dashed au-accent-press border-line-strong text-ink-muted',
				'hover:border-accent hover:text-ink disabled:cursor-not-allowed disabled:opacity-50',
				compact ? 'gap-2 px-4 py-3' : 'min-h-48 flex-col gap-3 p-6 text-center',
			)"
			@click="open"
		>
			<AuIcon
				:icon="icon ?? UploadGlyph"
				:size="compact ? 'lg' : 'md'"
				:class="!compact && 'size-12'"
			/>
			<span :class="cn('font-display font-semibold', compact && 'text-sm')">{{ label }}</span>
			<span
				v-if="hint && !compact"
				class="hidden text-sm text-ink-faint pointer-fine:block"
			>{{ hint }}</span>
		</button>
	</div>
</template>
