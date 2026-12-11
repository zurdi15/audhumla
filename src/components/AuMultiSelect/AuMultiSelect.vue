<script setup lang="ts" generic="T extends string | number">
import { computed, ref, useAttrs, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { fieldBoxVariants, useFieldAttrs, useFieldContext } from '../AuField/field'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuListbox from '../AuListbox/AuListbox.vue'
import AuAdaptivePopover from '../AuPopover/AuAdaptivePopover.vue'
import type { AuSelectItem } from '../AuSelect/AuSelect.vue'
import { ChevronsUpDownGlyph } from '../icons'

/**
 * Picks several values out of a list. The list stays open while you choose; the trigger shows
 * what is chosen as chips or a comma-separated line, and as a count once more are chosen than
 * `maxLabels`. A popover from md up, a sheet below.
 */
const props = withDefaults(
	defineProps<{
		items: AuSelectItem<T>[]
		label?: string
		placeholder?: string
		size?: 'sm' | 'md'
		disabled?: boolean
		searchable?: boolean
		display?: 'chips' | 'comma'
		/** The most labels the trigger spells out; beyond it, a count. */
		maxLabels?: number
		class?: HTMLAttributes['class']
	}>(),
	{
		label: undefined,
		placeholder: undefined,
		size: 'md',
		disabled: false,
		searchable: false,
		display: 'comma',
		maxLabels: 3,
		class: undefined,
	},
)

defineOptions({ inheritAttrs: false })

const model = defineModel<T[]>({ default: () => [] })

const attrs = useAttrs()
const field = useFieldContext()
const fieldAttrs = useFieldAttrs(attrs, () => false)
const messages = useAudhumlaMessages()

const open = ref(false)
const chosen = computed(() => props.items.filter((item) => model.value.includes(item.value)))
const name = computed(() => props.label ?? field?.label.value ?? '')
const ariaLabel = computed(() => (field ? undefined : props.label))
const spelledOut = computed(() => chosen.value.length <= props.maxLabels)

function onTriggerKeydown(event: KeyboardEvent) {
	if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
	event.preventDefault()
	open.value = true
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
					'h-auto min-h-9 min-w-0 cursor-pointer justify-between py-1 text-start disabled:cursor-not-allowed disabled:opacity-60 pointer-coarse:h-auto pointer-coarse:min-h-11',
					props.class,
				)"
				@keydown="onTriggerKeydown"
			>
				<span class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
					<span
						v-if="chosen.length === 0"
						class="truncate text-ink-muted"
					>{{ placeholder ?? messages.choose }}</span>
					<template v-else-if="!spelledOut">
						<span class="truncate">{{ messages.selectedCount(chosen.length) }}</span>
					</template>
					<template v-else-if="display === 'chips'">
						<span
							v-for="item in chosen"
							:key="item.value"
							class="rounded-pill border border-line bg-surface-sunken px-2 py-0.5 text-xs"
						>{{ item.label }}</span>
					</template>
					<span
						v-else
						class="truncate"
					>{{ chosen.map((item) => item.label).join(', ') }}</span>
				</span>
				<AuIcon
					:icon="ChevronsUpDownGlyph"
					size="sm"
					class="shrink-0 text-ink-muted"
				/>
			</button>
		</template>
		<AuListbox
			v-model="model"
			multiple
			:items="items"
			:item-key="(item) => item.value"
			:item-label="(item) => item.label"
			:item-disabled="(item) => Boolean(item.disabled)"
			:label="name"
			:searchable="searchable"
		>
			<template #item="{ item }">
				<AuIcon
					v-if="item.icon"
					:icon="item.icon"
					class="shrink-0 text-ink-muted"
				/>
				<span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
			</template>
		</AuListbox>
	</AuAdaptivePopover>
</template>
