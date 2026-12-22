<script setup lang="ts" generic="T extends string | number | null, I extends AuSelectItem<T> = AuSelectItem<T>">
import { computed, ref, useAttrs, type Component, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { fieldBoxVariants, useFieldAttrs, useFieldContext } from '../AuField/field'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuListbox from '../AuListbox/AuListbox.vue'
import AuAdaptivePopover from '../AuPopover/AuAdaptivePopover.vue'
import { ChevronsUpDownGlyph } from '../icons'

export interface AuSelectItem<V> {
	value: V
	label: string
	/** A second, muted line in the list: an id, a path, what the option does. */
	description?: string
	icon?: Component
	disabled?: boolean
}

/**
 * Picks one value out of a list: a popover from md up, a sheet below. Never a
 * native `<select>`, whose Android WebView picker ignores the app's theme. `null` can be an
 * option's value ("none"). The `item` slot draws a row of the list; the `value` slot the trigger, with the chosen item (none when the value matches no item).
 */
const props = withDefaults(
	defineProps<{
		/** Items may carry more than the select reads (a colour, an owner): the `item` and `value` slots get them back. */
		items: readonly I[]
		/** Names the list, the sheet on touch screens and, outside an AuField, the trigger. Default: the field's label. */
		label?: string
		placeholder?: string
		size?: 'sm' | 'md'
		disabled?: boolean
		/** A search box over the list, for long ones. */
		searchable?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ label: undefined, placeholder: undefined, size: 'md', disabled: false, searchable: false, class: undefined },
)

defineOptions({ inheritAttrs: false })

const model = defineModel<T | undefined>({ default: undefined })

const attrs = useAttrs()
const field = useFieldContext()
const fieldAttrs = useFieldAttrs(attrs, () => false)
const messages = useAudhumlaMessages()

const open = ref(false)
const selected = computed(() => props.items.find((item) => item.value === model.value))
const name = computed(() => props.label ?? field?.label.value ?? '')
// Inside a field the <label> names the trigger; alone, only `label` can.
const ariaLabel = computed(() => (field ? undefined : props.label))

function onTriggerKeydown(event: KeyboardEvent) {
	if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
	event.preventDefault()
	open.value = true
}

// A list key is a string or a number: a null value gets one no real value can have.
const NULL_KEY = '\u0000null'
const keyOf = (value: T): string | number => (value === null ? NULL_KEY : value)

function choose(value: unknown) {
	model.value = (value === NULL_KEY ? null : value) as T
}
</script>

<template>
	<AuAdaptivePopover
		v-model:open="open"
		:title="name"
		match-width
		class="w-auto max-w-sm"
	>
		<template #trigger>
			<button
				type="button"
				v-bind="{ 'aria-label': ariaLabel, ...attrs, ...fieldAttrs, required: undefined }"
				:aria-required="field?.required.value || undefined"
				:disabled="disabled"
				:class="cn(
					fieldBoxVariants({ size, invalid: Boolean(fieldAttrs['aria-invalid']) }),
					'min-w-0 cursor-pointer justify-between text-start disabled:cursor-not-allowed disabled:opacity-60',
					props.class,
				)"
				@keydown="onTriggerKeydown"
			>
				<span class="flex min-w-0 items-center gap-2">
					<AuIcon
						v-if="selected?.icon"
						:icon="selected.icon"
						class="shrink-0 text-ink-muted"
					/>
					<slot
						name="value"
						:item="selected"
						:value="model"
						:placeholder="placeholder ?? messages.choose"
					>
						<span
							v-if="selected"
							class="truncate"
						>{{ selected.label }}</span>
						<span
							v-else
							class="truncate text-ink-muted"
						>{{ placeholder ?? messages.choose }}</span>
					</slot>
				</span>
				<AuIcon
					:icon="ChevronsUpDownGlyph"
					size="sm"
					class="shrink-0 text-ink-muted"
				/>
			</button>
		</template>
		<AuListbox
			:model-value="model === undefined ? undefined : keyOf(model)"
			:items="items"
			:item-key="(item) => keyOf(item.value)"
			:item-label="(item) => item.label"
			:item-disabled="(item) => Boolean(item.disabled)"
			:label="name"
			:searchable="searchable"
			@update:model-value="choose"
			@select="open = false"
		>
			<template #item="{ item }">
				<slot
					name="item"
					:item="item"
				>
					<AuIcon
						v-if="item.icon"
						:icon="item.icon"
						class="shrink-0 text-ink-muted"
					/>
					<span class="flex min-w-0 flex-1 flex-col">
						<span class="truncate">{{ item.label }}</span>
						<span
							v-if="item.description"
							class="truncate text-xs text-ink-muted"
						>{{ item.description }}</span>
					</span>
				</slot>
			</template>
		</AuListbox>
	</AuAdaptivePopover>
</template>
