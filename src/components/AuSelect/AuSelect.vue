<script setup lang="ts" generic="T extends string | number">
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
 * native `<select>`, whose Android WebView picker ignores the app's theme.
 */
const props = withDefaults(
	defineProps<{
		items: AuSelectItem<T>[]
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

function choose(value: unknown) {
	model.value = value as T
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
					<span :class="cn('truncate', !selected && 'text-ink-muted')">{{ selected?.label ?? placeholder ?? messages.choose }}</span>
				</span>
				<AuIcon
					:icon="ChevronsUpDownGlyph"
					size="sm"
					class="shrink-0 text-ink-muted"
				/>
			</button>
		</template>
		<AuListbox
			:model-value="model"
			:items="items"
			:item-key="(item) => item.value"
			:item-label="(item) => item.label"
			:item-disabled="(item) => Boolean(item.disabled)"
			:label="name"
			:searchable="searchable"
			@update:model-value="choose"
			@select="open = false"
		>
			<template #item="{ item }">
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
			</template>
		</AuListbox>
	</AuAdaptivePopover>
</template>
