<script setup lang="ts">
import { ref, type HTMLAttributes } from 'vue'

import { useBreakpoints } from '../../behaviors/useMediaQuery'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuDrawer from '../AuDrawer/AuDrawer.vue'

/**
 * The frame every page sits in: a link to skip the navigation, the sidebar (beside the page
 * from lg up, in a drawer below), the page, a panel beside it, and the bottom nav. The page
 * scrolls with the document, and ends clear of a docked bottom nav.
 */
const props = withDefaults(
	defineProps<{
		/** The id of the main landmark, for the app's own anchors. */
		mainId?: string
		mainClass?: HTMLAttributes['class']
		class?: HTMLAttributes['class']
	}>(),
	{ mainId: 'main-content', mainClass: undefined, class: undefined },
)

/** The drawer the sidebar lives in below lg. */
const drawer = defineModel<boolean>('drawer', { default: false })

defineSlots<{
	/** The page. */
	default?(): unknown
	/** An AuSidebar; pass it `:embedded="inDrawer"`. */
	sidebar?(props: { inDrawer: boolean }): unknown
	/** A panel beside the page, such as the detail of what was picked in it. */
	aside?(): unknown
	/** An AuBottomNav. */
	nav?(): unknown
}>()

const messages = useAudhumlaMessages()
const { isLg } = useBreakpoints()
const main = ref<HTMLElement | null>(null)

function skip() {
	// Following the link only scrolls: the focus has to be moved. A frame later, because a
	// focus() in the same tick does not stick in Safari.
	requestAnimationFrame(() => main.value?.focus())
}
</script>

<template>
	<div :class="cn('flex min-h-dvh', props.class)">
		<a
			:href="`#${mainId}`"
			class="
				sr-only
				focus:not-sr-only focus:fixed focus:inset-s-3 focus:top-3 focus:z-nav focus:rounded-ctl
				focus:bg-surface-raised focus:px-3 focus:py-2 focus:shadow-overlay
			"
			@click.prevent="skip"
		>{{ messages.skipToContent }}</a>
		<template v-if="$slots.sidebar">
			<div
				v-if="isLg"
				class="sticky top-0 h-dvh shrink-0"
			>
				<slot
					name="sidebar"
					:in-drawer="false"
				/>
			</div>
			<AuDrawer
				v-else
				v-model:open="drawer"
				:title="messages.navigation"
			>
				<slot
					name="sidebar"
					:in-drawer="true"
				/>
			</AuDrawer>
		</template>
		<main
			:id="mainId"
			ref="main"
			tabindex="-1"
			:class="cn('min-w-0 flex-1 pb-(--au-dock-bottom) outline-none', mainClass)"
		>
			<slot />
		</main>
		<slot name="aside" />
		<slot name="nav" />
	</div>
</template>
