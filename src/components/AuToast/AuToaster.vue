<script setup lang="ts">
import { computed, onMounted, ref, watch, type Component } from 'vue'

import { IGNORE_OUTSIDE_ATTRIBUTE } from '../../behaviors/useDismiss'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuButton from '../AuButton/AuButton.vue'
import AuIconButton from '../AuButton/AuIconButton.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import { CloseGlyph, DangerGlyph, InfoGlyph, SuccessGlyph, WarningGlyph } from '../icons'
import { openModals } from '../internal/portal'
import { dismissToast, pauseToast, resumeToast, toasts, type Toast, type ToastTone } from './toast'

const messages = useAudhumlaMessages()
const region = ref<HTMLElement | null>(null)

// Everything outside an open modal dialog is inert, so the region moves into the
// top one: its toasts stay readable and their buttons keep working.
const target = computed(() => openModals.value.at(-1) ?? 'body')

// The region is a popover so it shows above open dialogs. A dialog opened later
// lands above it, and moving the region closes it, so it is raised again.
function raise() {
	const element = region.value
	if (!element?.showPopover) return
	if (element.matches(':popover-open')) element.hidePopover()
	element.showPopover()
}
onMounted(raise)
watch(target, raise, { flush: 'post' })

const ICONS: Partial<Record<ToastTone, { icon: Component; class: string }>> = {
	info: { icon: InfoGlyph, class: 'text-info' },
	success: { icon: SuccessGlyph, class: 'text-success' },
	warning: { icon: WarningGlyph, class: 'text-warning' },
	danger: { icon: DangerGlyph, class: 'text-danger' },
}

function act(item: Toast) {
	item.action?.onClick()
	dismissToast(item.id)
}
</script>

<template>
	<Teleport :to="target">
		<section
			ref="region"
			popover="manual"
			:aria-label="messages.notifications"
			v-bind="{ [IGNORE_OUTSIDE_ATTRIBUTE]: '' }"
			class="
				pointer-events-none fixed inset-x-3 top-3 bottom-auto m-0 mt-[env(safe-area-inset-top)] w-auto overflow-visible border-0
				bg-transparent p-0
				md:inset-x-auto md:inset-e-6 md:au-float-bottom md:top-auto md:mt-0 md:w-sm
			"
		>
			<TransitionGroup
				tag="ol"
				aria-live="polite"
				aria-relevant="additions text"
				class="flex flex-col items-center gap-2 md:items-end"
				enter-active-class="animate-rise-in"
				leave-active-class="animate-fade-out"
			>
				<li
					v-for="item in toasts"
					:key="item.id"
					:class="cn(
						'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-card border border-line bg-surface-raised py-3 ps-3.5 pe-2 text-sm shadow-overlay',
					)"
					@pointerenter="pauseToast(item.id)"
					@pointerleave="resumeToast(item.id)"
					@focusin="pauseToast(item.id)"
					@focusout="resumeToast(item.id)"
				>
					<AuIcon
						v-if="ICONS[item.tone]"
						:icon="ICONS[item.tone]!.icon"
						:class="cn('mt-0.5 shrink-0', ICONS[item.tone]!.class)"
					/>
					<div class="min-w-0 flex-1 py-0.5">
						<p class="font-medium text-pretty text-ink-strong">
							{{ item.title }}
						</p>
						<p
							v-if="item.description"
							class="mt-0.5 text-pretty text-ink-muted"
						>
							{{ item.description }}
						</p>
					</div>
					<AuButton
						v-if="item.action"
						size="sm"
						variant="ghost"
						class="shrink-0 text-accent"
						@click="act(item)"
					>
						{{ item.action.label }}
					</AuButton>
					<AuIconButton
						:icon="CloseGlyph"
						:label="messages.dismiss"
						size="sm"
						class="shrink-0"
						@click="dismissToast(item.id)"
					/>
				</li>
			</TransitionGroup>
		</section>
	</Teleport>
</template>
