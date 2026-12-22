<script setup lang="ts">
import { computed, useId, useTemplateRef, type ComponentPublicInstance } from 'vue'

import type { Align, Side } from '../../behaviors/useAnchoredPosition'
import { useFocusTrap } from '../../behaviors/useFocusTrap'
import { useBreakpoints } from '../../behaviors/useMediaQuery'
import { useRovingFocus } from '../../behaviors/useRovingFocus'
import { cn } from '../../utils/cn'
import AuDialog from '../AuDialog/AuDialog.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuKbd from '../AuKbd/AuKbd.vue'
import { CheckGlyph } from '../icons'
import FloatingPanel from '../internal/FloatingPanel.vue'
import { Slot } from '../internal/Slot'
import { rootElement } from '../../utils/rootElement'
import type { AuMenuAction, AuMenuEntry } from './menu'

/** A dropdown menu from md up; an action sheet with large touch rows below. */
const props = withDefaults(
	defineProps<{
		items: readonly AuMenuEntry[]
		/** Names the menu, and heads the action sheet on touch screens. */
		title: string
		/** Under the title of the action sheet. */
		description?: string
		side?: Side
		align?: Align
		/** Give the focus back to the trigger after an action. Off when the action moves it elsewhere. */
		restoreFocus?: boolean
		/** Opens beside this element instead of the trigger (a context menu's pointer). */
		anchor?: HTMLElement | null
		/** `sheet` is an action sheet at any width. */
		presentation?: 'auto' | 'sheet'
	}>(),
	{ description: undefined, side: 'bottom', align: 'end', restoreFocus: true, anchor: undefined, presentation: 'auto' },
)

const open = defineModel<boolean>('open', { default: false })
const { isMd: wide } = useBreakpoints()
const asPopup = computed(() => props.presentation === 'auto' && wide.value)
const menuId = useId()

const trigger = useTemplateRef<ComponentPublicInstance>('trigger')
const triggerElement = computed(() => props.anchor ?? rootElement(trigger.value))
const floating = useTemplateRef<InstanceType<typeof FloatingPanel>>('floating')
const panel = computed(() => floating.value?.panel ?? null)

const ITEM_SELECTOR = '[role^="menuitem"]:not(:disabled)'
const menuItems = () => [...(panel.value?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? [])]

// Opened with ArrowUp, the menu starts at its last item.
let startAtEnd = false

useFocusTrap(
	panel,
	computed(() => open.value && asPopup.value),
	{
		initialFocus: () => (startAtEnd ? menuItems().at(-1) : menuItems()[0]),
		restoreFocus: () => props.restoreFocus,
	},
)

const roving = useRovingFocus(panel, { selector: ITEM_SELECTOR, orientation: 'vertical' })

function isAction(entry: AuMenuEntry): entry is AuMenuAction {
	return entry.type === undefined || entry.type === 'item'
}

function run(action: AuMenuAction) {
	if (action.disabled) return
	if (action.href) {
		// A link: closing now would take the anchor out before the browser follows it.
		setTimeout(() => (open.value = false))
		action.onSelect?.()
		return
	}
	open.value = false
	// Before the action runs: a dialog it opens then hands the focus back here when it closes.
	if (props.restoreFocus && asPopup.value) triggerElement.value?.focus({ preventScroll: true })
	action.onSelect?.()
}

function onTriggerKeydown(event: KeyboardEvent) {
	if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
	event.preventDefault()
	startAtEnd = event.key === 'ArrowUp'
	open.value = true
}

function onTriggerClick() {
	startAtEnd = false
	open.value = !open.value
}

function onMenuKeydown(event: KeyboardEvent) {
	if (event.key === 'Tab') {
		// Tab leaves a menu rather than cycling inside it.
		event.preventDefault()
		open.value = false
		return
	}
	// Typing a letter jumps to the next item that starts with it.
	if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
		const list = menuItems()
		const current = list.indexOf(document.activeElement as HTMLElement)
		const key = event.key.toLocaleLowerCase()
		const next = [...list.slice(current + 1), ...list.slice(0, current + 1)].find((item) =>
			item.textContent?.trim().toLocaleLowerCase().startsWith(key),
		)
		next?.focus()
		return
	}
	roving.onKeydown(event)
}

function focusItem(event: PointerEvent) {
	const item = event.currentTarget as HTMLElement
	if (event.pointerType !== 'touch' && document.activeElement !== item) item.focus({ preventScroll: true })
}

const ITEM =
	'flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-ctl px-2 text-start text-base outline-none select-none focus:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:h-11 pointer-coarse:text-md'
// With a hint the row grows to two lines, the icon level with the first.
const HINTED = 'h-auto min-h-8 items-start py-1.5 pointer-coarse:h-auto [&>svg]:mt-0.5'
const SHEET_ITEM =
	'flex h-12 w-full cursor-pointer items-center gap-3.5 px-5 text-start text-md active:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-50'

// A link item is an <a>; a disabled link is not, since an anchor cannot be disabled.
const isLink = (entry: AuMenuAction) => Boolean(entry.href) && !entry.disabled

function itemAttrs(entry: AuMenuAction) {
	return isLink(entry)
		? { href: entry.href, download: entry.download === true ? '' : entry.download || undefined }
		: { type: 'button', disabled: entry.disabled }
}

const SHEET_HINTED = 'h-auto min-h-12 items-start py-2.5 [&>svg]:mt-0.5'

const toneText = (entry: AuMenuAction) =>
	entry.tone === 'accent' ? 'text-accent' : entry.tone === 'danger' ? 'text-danger' : 'text-ink'
</script>

<template>
	<Slot
		v-if="$slots.trigger"
		ref="trigger"
		:aria-haspopup="asPopup ? 'menu' : 'dialog'"
		:aria-expanded="open"
		:aria-controls="open && asPopup ? menuId : undefined"
		@click="onTriggerClick"
		@keydown="onTriggerKeydown"
	>
		<slot name="trigger" />
	</Slot>
	<FloatingPanel
		v-if="asPopup"
		:id="menuId"
		ref="floating"
		v-model:open="open"
		role="menu"
		:aria-label="title"
		:anchor="triggerElement"
		:side="side"
		:align="align"
		class="min-w-52 p-1"
		@keydown="onMenuKeydown"
	>
		<template
			v-for="(entry, index) in items"
			:key="index"
		>
			<div
				v-if="entry.type === 'separator'"
				role="separator"
				class="-mx-1 my-1 h-px bg-line"
			/>
			<div
				v-else-if="entry.type === 'label'"
				role="presentation"
				:class="cn('px-2 pt-2 pb-1', !entry.plain && 'au-caption')"
			>
				<span :class="cn('block truncate', entry.plain && 'text-base font-medium text-ink-strong')">{{ entry.label }}</span>
				<span
					v-if="entry.hint"
					class="block truncate font-body text-xs tracking-normal text-ink-faint normal-case"
				>{{ entry.hint }}</span>
			</div>
			<component
				:is="isLink(entry) ? 'a' : 'button'"
				v-else-if="isAction(entry)"
				v-bind="itemAttrs(entry)"
				:role="entry.checked === undefined ? 'menuitem' : 'menuitemradio'"
				:aria-checked="entry.checked"
				tabindex="-1"
				:class="cn(ITEM, entry.hint && HINTED, toneText(entry))"
				@click="run(entry)"
				@pointermove="focusItem"
			>
				<AuIcon
					v-if="entry.icon"
					:icon="entry.icon"
					:class="entry.tone && entry.tone !== 'default' ? undefined : 'text-ink-muted'"
				/>
				<span class="flex min-w-0 flex-1 flex-col">
					<span class="truncate">{{ entry.label }}</span>
					<span
						v-if="entry.hint"
						class="max-w-64 text-xs text-ink-muted"
					>{{ entry.hint }}</span>
				</span>
				<span
					v-if="entry.count !== undefined"
					class="au-metric text-2xs text-ink-muted"
				>{{ entry.count }}</span>
				<AuIcon
					v-if="entry.checked"
					:icon="CheckGlyph"
					class="text-accent"
				/>
				<AuKbd
					v-if="entry.shortcut"
					:shortcut="entry.shortcut"
				/>
			</component>
		</template>
	</FloatingPanel>
	<AuDialog
		v-else
		v-model:open="open"
		:title="title"
		:description="description"
		presentation="sheet"
		body-class="px-0 pb-2"
	>
		<template
			v-for="(entry, index) in items"
			:key="index"
		>
			<div
				v-if="entry.type === 'separator'"
				role="separator"
				class="my-1 h-px bg-line"
			/>
			<p
				v-else-if="entry.type === 'label'"
				:class="cn('px-5 pt-3 pb-1', !entry.plain && 'au-caption')"
			>
				<span :class="cn('block truncate', entry.plain && 'text-md font-medium text-ink-strong')">{{ entry.label }}</span>
				<span
					v-if="entry.hint"
					class="block truncate font-body text-sm tracking-normal text-ink-faint normal-case"
				>{{ entry.hint }}</span>
			</p>
			<component
				:is="isLink(entry) ? 'a' : 'button'"
				v-else-if="isAction(entry)"
				v-bind="itemAttrs(entry)"
				:aria-pressed="entry.checked"
				:class="cn(SHEET_ITEM, entry.hint && SHEET_HINTED, toneText(entry))"
				@click="run(entry)"
			>
				<AuIcon
					v-if="entry.icon"
					:icon="entry.icon"
					size="lg"
					:class="entry.tone && entry.tone !== 'default' ? undefined : 'text-ink-muted'"
				/>
				<span class="flex min-w-0 flex-1 flex-col">
					<span>{{ entry.label }}</span>
					<span
						v-if="entry.hint"
						class="text-sm text-ink-muted"
					>{{ entry.hint }}</span>
				</span>
				<span
					v-if="entry.count !== undefined"
					class="au-metric text-xs text-ink-muted"
				>{{ entry.count }}</span>
				<AuIcon
					v-if="entry.checked"
					:icon="CheckGlyph"
					size="lg"
					class="text-accent"
				/>
			</component>
		</template>
	</AuDialog>
</template>
