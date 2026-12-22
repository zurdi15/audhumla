<script setup lang="ts" generic="T extends string | number, I extends AuSelectItem<T> = AuSelectItem<T>">
import { computed, ref, useAttrs, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import { fieldBoxVariants, useFieldAttrs, useFieldContext } from '../AuField/field'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuListbox from '../AuListbox/AuListbox.vue'
import AuAdaptivePopover from '../AuPopover/AuAdaptivePopover.vue'
import type { AuSelectItem } from '../AuSelect/AuSelect.vue'
import { ChevronsUpDownGlyph, CloseGlyph } from '../icons'

/**
 * Picks several values out of a list. The list stays open while you choose; the trigger shows
 * what is chosen as chips or a comma-separated line, and as a count once more are chosen than
 * `maxLabels`. A popover from md up, a sheet below. The `item` slot draws a row of the list, the
 * `chip` slot a chosen one on the trigger (with `remove` to drop it).
 */
const props = withDefaults(
	defineProps<{
		/** Items may carry more than a value and a label: the `item` and `chip` slots get them back. */
		items: readonly I[]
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
	if (event.target !== event.currentTarget) return
	if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) return
	event.preventDefault()
	open.value = true
}

function remove(item: I) {
	model.value = model.value.filter((value) => value !== item.value)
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
			<div
				role="combobox"
				v-bind="{ 'aria-label': ariaLabel, ...attrs, ...fieldAttrs, required: undefined }"
				:aria-expanded="open"
				:aria-disabled="disabled || undefined"
				:aria-required="field?.required.value || undefined"
				:tabindex="disabled ? -1 : 0"
				:class="cn(
					fieldBoxVariants({ size, invalid: Boolean(fieldAttrs['aria-invalid']) }),
					'h-auto min-h-9 min-w-0 cursor-pointer justify-between py-1 text-start pointer-coarse:h-auto pointer-coarse:min-h-10',
					disabled && 'pointer-events-none cursor-not-allowed opacity-60',
					props.class,
				)"
				@keydown="onTriggerKeydown"
			>
				<span class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
					<span
						v-if="chosen.length === 0"
						class="truncate text-ink-muted"
					>{{ placeholder ?? messages.choose }}</span>
					<span
						v-else-if="!spelledOut"
						class="truncate"
					>{{ messages.selectedCount(chosen.length) }}</span>
					<template v-else-if="display === 'chips'">
						<slot
							v-for="item in chosen"
							:key="item.value"
							name="chip"
							:item="item"
							:remove="() => remove(item)"
						>
							<span class="inline-flex items-center gap-1 rounded-pill border border-line bg-surface-sunken ps-2 pe-1 text-xs">
								{{ item.label }}
								<button
									type="button"
									class="grid size-4 cursor-pointer place-items-center rounded-pill text-ink-muted hover:text-ink"
									:aria-label="messages.removeNamed(item.label)"
									@click.stop="remove(item)"
								>
									<AuIcon
										:icon="CloseGlyph"
										size="xs"
									/>
								</button>
							</span>
						</slot>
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
			</div>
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
				<slot
					name="item"
					:item="item"
				>
					<AuIcon
						v-if="item.icon"
						:icon="item.icon"
						class="shrink-0 text-ink-muted"
					/>
					<span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
				</slot>
			</template>
		</AuListbox>
	</AuAdaptivePopover>
</template>
