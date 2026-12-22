<script setup lang="ts">
import { computed, nextTick, useAttrs, type HTMLAttributes } from 'vue'

import { cn } from '../../utils/cn'
import { useFieldAttrs } from '../AuField/field'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CheckGlyph, MinusGlyph } from '../icons'

const props = withDefaults(
	defineProps<{
		disabled?: boolean
		invalid?: boolean
		/** `lg` for a check that is the row's main action (marking a set or a task done). */
		size?: 'md' | 'lg'
		/**
		 * For a check that completes something: the fill springs in, the tick draws itself and the
		 * box glows. Still a transition, so nothing plays on first paint.
		 */
		celebrate?: boolean
		/** Classes for the label; other attributes (name, value…) go to the <input>. */
		class?: HTMLAttributes['class']
	}>(),
	{ disabled: false, invalid: false, size: 'md', celebrate: false, class: undefined },
)

defineOptions({ inheritAttrs: false })

/** 'indeterminate' for a parent of partly checked children; a click makes it true. */
const model = defineModel<boolean | 'indeterminate'>({ default: false })

const attrs = useAttrs()
const fieldAttrs = useFieldAttrs(attrs, () => props.invalid)
const glyph = computed(() => (model.value === 'indeterminate' ? MinusGlyph : CheckGlyph))

function onChange(event: Event) {
	const input = event.target as HTMLInputElement
	model.value = input.checked
	// Controlled: a parent that refuses or defers the change (it deletes the row, or saves first)
	// gets the box back in step with its value, which Vue would not re-render when it did not move.
	void nextTick(() => {
		input.checked = model.value === true
		input.indeterminate = model.value === 'indeterminate'
	})
}
</script>

<template>
	<label
		:class="cn(
			'group inline-flex gap-2.5 text-base pointer-coarse:text-md',
			size === 'lg' ? 'items-center' : 'items-start',
			disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
			props.class,
		)"
	>
		<span
			:class="cn(
				'relative grid shrink-0 place-items-center transition-transform duration-fast ease-out',
				size === 'lg' ? 'size-7' : 'mt-0.5 size-4.5 pointer-coarse:size-5',
				!disabled && 'group-active:scale-90',
			)"
		>
			<input
				v-bind="{ ...attrs, ...fieldAttrs }"
				type="checkbox"
				:checked="model === true"
				:indeterminate.prop="model === 'indeterminate'"
				:disabled="disabled"
				:class="cn(
					`
						peer size-full cursor-pointer appearance-none border border-ink-faint bg-surface
						transition-colors duration-fast ease-out
						checked:border-accent indeterminate:border-accent
						enabled:hover:border-accent
						disabled:cursor-not-allowed
						aria-invalid:border-danger
					`,
					size === 'lg' ? 'rounded-ctl border-2' : 'rounded-inner',
					celebrate ? 'checked:shadow-glow' : 'checked:bg-accent indeterminate:bg-accent',
				)"
				@change="onChange"
			>
			<template v-if="celebrate">
				<!-- The fill springs past the box and settles: the bounce easing is the pop. -->
				<span
					:class="cn(
						`
							pointer-events-none absolute inset-0 scale-50 bg-accent opacity-0 transition duration-base ease-bounce
							peer-checked:scale-100 peer-checked:opacity-100 peer-indeterminate:scale-100 peer-indeterminate:opacity-100
						`,
						size === 'lg' ? 'rounded-ctl' : 'rounded-inner',
					)"
				/>
				<!-- pathLength 1: a dash of 1 offset by 1 hides the tick, offset 0 draws it in, left to right. -->
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="3"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
					:class="cn(
						`
							pointer-events-none absolute text-on-accent
							transition-[stroke-dashoffset] duration-slow ease-out [stroke-dasharray:1] [stroke-dashoffset:1]
							peer-checked:[stroke-dashoffset:0] peer-indeterminate:[stroke-dashoffset:0]
						`,
						size === 'lg' ? 'size-4' : 'size-3',
					)"
				>
					<path
						:d="model === 'indeterminate' ? 'M5 12h14' : 'M4 12l5 5L20 6'"
						pathLength="1"
					/>
				</svg>
			</template>
			<AuIcon
				v-else
				:icon="glyph"
				:stroke="3.25"
				:size="size === 'lg' ? 'md' : 'xs'"
				class="
					pointer-events-none absolute scale-50 text-on-accent opacity-0 transition duration-base ease-bounce
					peer-checked:scale-100 peer-checked:opacity-100 peer-indeterminate:scale-100 peer-indeterminate:opacity-100
				"
			/>
		</span>
		<span
			v-if="$slots.default"
			class="min-w-0"
		><slot /></span>
	</label>
</template>
