<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { toCssColor, toCssHex } from '../../utils/color'
import AuIcon from '../AuIcon/AuIcon.vue'
import { BanGlyph, PipetteGlyph } from '../icons'

export interface AuColorSwatch {
	/** `#rrggbb`, or a colour function such as `oklch(…)`. */
	value: string
	/** Names the swatch for screen readers. */
	label: string
}

/** A row of colours to pick from, with an optional "no colour" and a system picker for any other. */
const props = withDefaults(
	defineProps<{
		/** Names the group. */
		label: string
		swatches: readonly AuColorSwatch[]
		/** Offers a swatch that sets the model to ''. */
		clearable?: boolean
		/** Offers the system colour picker for any other colour. */
		custom?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ clearable: true, custom: true, class: undefined },
)

/** The picked swatch's value, `#rrggbb` from the system picker, or '' for no colour. */
const model = defineModel<string>({ default: '' })

const messages = useAudhumlaMessages()

const current = computed(() => toCssColor(model.value)?.toLowerCase() ?? '')
const same = (swatch: AuColorSwatch) => swatch.value.toLowerCase() === current.value
const isCustom = computed(() => current.value !== '' && !props.swatches.some(same))
const BLANK = '#000000' // audhumla-guard-ignore: a colour input needs a literal hex to open on

const SWATCH =
	'relative grid size-7 cursor-pointer place-items-center rounded-ctl ring-offset-2 ring-offset-surface transition-shadow duration-fast pointer-coarse:size-9'
</script>

<template>
	<div
		role="radiogroup"
		:aria-label="label"
		:class="cn('flex flex-wrap gap-2', props.class)"
	>
		<button
			v-if="clearable"
			type="button"
			role="radio"
			:aria-checked="current === ''"
			:aria-label="messages.noColor"
			:class="cn(SWATCH, 'border border-line-strong text-ink-faint', current === '' && 'ring-2 ring-accent')"
			@click="model = ''"
		>
			<AuIcon
				:icon="BanGlyph"
				size="sm"
			/>
		</button>
		<button
			v-for="swatch in swatches"
			:key="swatch.value"
			type="button"
			role="radio"
			:aria-checked="same(swatch)"
			:aria-label="swatch.label"
			:class="cn(SWATCH, same(swatch) && 'ring-2 ring-accent')"
			:style="{ backgroundColor: swatch.value }"
			@click="model = swatch.value"
		/>
		<label
			v-if="custom"
			:class="cn(SWATCH, 'border border-dashed border-line-strong text-ink-muted', isCustom && 'ring-2 ring-accent')"
			:style="isCustom ? { backgroundColor: current, borderStyle: 'solid' } : undefined"
		>
			<AuIcon
				v-if="!isCustom"
				:icon="PipetteGlyph"
				size="sm"
			/>
			<span class="sr-only">{{ messages.customColor }}</span>
			<input
				type="color"
				class="absolute inset-0 cursor-pointer opacity-0"
				:value="toCssHex(current) ?? toCssHex(swatches[0]?.value) ?? BLANK"
				@input="model = ($event.target as HTMLInputElement).value"
			>
		</label>
	</div>
</template>
