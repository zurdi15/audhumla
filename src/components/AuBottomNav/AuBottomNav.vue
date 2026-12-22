<script setup lang="ts" generic="T extends string">
import { computed, onMounted, onScopeDispose, ref, watch, type Component, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import { publishHeight } from '../internal/publishHeight'

export interface AuBottomNavItem<V extends string = string> {
	value: V
	label: string
	icon: Component
	/** Handed to the `as` component: a router link's `to`. */
	to?: unknown
	/** Renders the item as a plain link when there is no `as`. */
	href?: string
	/** On the icon: a dot (`true`) or a short count. */
	badge?: boolean | number | string
	/** What the badge means, read after the label: "uploads in progress". */
	badgeLabel?: string
}

/**
 * The app's main sections on a phone: a bar of equal items at the bottom of the screen. A
 * pill slides behind the icon of the section on screen, so moving between sections travels
 * instead of blinking.
 *
 * In an app frame that fills the screen (`fixed inset-0 flex flex-col`), put it in the flow
 * after the scroller with `:fixed="false"`: the scroller then ends exactly where the nav
 * starts, so a sticky AuActionBar sits on it by construction. Fixed over a page sized in
 * `dvh`, the two can disagree on a phone while the browser's toolbar slides (or with the
 * address bar at the bottom), and the bar slips behind the nav.
 */
const props = withDefaults(
	defineProps<{
		items: readonly AuBottomNavItem<T>[]
		/** The section on screen; none of the items when it is outside the nav. */
		active?: T
		/** Renders every item: a router link component. Without it, `a` with `href`, else `button`. */
		as?: string | Component
		/**
		 * Pinned over the bottom of the viewport. Off, it stays in the flow where the app puts
		 * it (the end of a full-screen flex column), which is the steadier layout on phones.
		 */
		fixed?: boolean
		/**
		 * Publishes its height as `--au-dock-height`, so toasts clear it and the home indicator
		 * is left to it; fixed, also as `--au-dock-bottom`, the part of the page it covers, so
		 * the content and a sticky action bar clear it. Hidden (`display: none` at a
		 * breakpoint), it publishes nothing.
		 */
		dock?: boolean
		/** Names the navigation. Default: "Navigation". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ active: undefined, as: undefined, fixed: true, dock: true, label: undefined, class: undefined },
)

const emit = defineEmits<{ select: [value: T] }>()

defineSlots<{
	/** Replaces an item's icon: a glyph that changes when active, an avatar. */
	icon?(props: { item: AuBottomNavItem<T>; active: boolean }): unknown
}>()

const messages = useAudhumlaMessages()

const activeIndex = computed(() => props.items.findIndex((item) => item.value === props.active))

function tagOf(item: AuBottomNavItem<T>): string | Component {
	return props.as ?? (item.href ? 'a' : 'button')
}

function linkAttrs(item: AuBottomNavItem<T>): Record<string, unknown> {
	if (props.as) return Object.fromEntries(Object.entries({ to: item.to, href: item.href }).filter(([, value]) => value !== undefined))
	return item.href ? { href: item.href } : { type: 'button' }
}

const root = ref<HTMLElement | null>(null)
let releases: (() => void)[] = []
function track() {
	for (const release of releases) release()
	releases = []
	if (!props.dock || !root.value) return
	releases.push(publishHeight('--au-dock-height', root.value))
	if (props.fixed) releases.push(publishHeight('--au-dock-bottom', root.value))
}
onMounted(track)
watch(() => [props.dock, props.fixed], track, { flush: 'post' })
onScopeDispose(() => {
	for (const release of releases) release()
})
</script>

<template>
	<nav
		ref="root"
		:aria-label="label ?? messages.navigation"
		data-au-bottom-nav
		:class="cn(
			'border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]',
			fixed ? 'fixed inset-x-0 bottom-0 z-nav' : 'shrink-0',
			props.class,
		)"
	>
		<div class="relative">
			<!-- One pill for the whole bar, travelling to the active item: each item is 1/n wide. -->
			<span
				:class="cn(
					'pointer-events-none absolute inset-y-0 inset-s-0 flex justify-center pt-2',
					'translate-x-(--au-nav-shift) transition duration-slow ease-spring rtl:-translate-x-(--au-nav-shift)',
					activeIndex < 0 && 'scale-75 opacity-0',
				)"
				:style="{ width: `${100 / Math.max(items.length, 1)}%`, '--au-nav-shift': `${Math.max(activeIndex, 0) * 100}%` }"
				data-au-bottom-nav-indicator
				aria-hidden="true"
			>
				<span class="h-8 w-14 rounded-pill bg-accent-subtle" />
			</span>
			<ul class="relative flex h-16">
				<li
					v-for="item in items"
					:key="item.value"
					class="flex min-w-0 flex-1"
				>
					<component
						:is="tagOf(item)"
						v-bind="linkAttrs(item)"
						:aria-current="item.value === active ? 'page' : undefined"
						:data-active="item.value === active ? '' : undefined"
						class="
							group flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 pt-2 pb-1.5
							-outline-offset-2 transition-transform duration-fast ease-out
							active:scale-95
						"
						data-au-bottom-nav-item
						@click="emit('select', item.value)"
					>
						<span class="relative grid h-8 w-14 place-items-center">
							<slot
								name="icon"
								:item="item"
								:active="item.value === active"
							>
								<AuIcon
									:icon="item.icon"
									size="lg"
									:class="cn(
										'transition duration-base ease-bounce',
										item.value === active ? '-translate-y-px scale-110 text-accent' : 'text-ink-muted',
									)"
								/>
							</slot>
							<span
								v-if="item.badge === true"
								class="absolute inset-e-3 top-0.5 size-2 animate-pop-in rounded-pill bg-accent ring-2 ring-surface"
								data-au-bottom-nav-badge
								aria-hidden="true"
							/>
							<span
								v-else-if="item.badge !== undefined && item.badge !== false"
								class="
									absolute inset-e-1 -top-0.5 grid h-4 min-w-4 animate-pop-in place-items-center rounded-pill bg-accent px-1
									au-metric text-3xs text-on-accent ring-2 ring-surface
								"
								data-au-bottom-nav-badge
								aria-hidden="true"
							>{{ item.badge }}</span>
						</span>
						<span
							:class="cn(
								'max-w-full truncate px-1 text-2xs tracking-wide transition duration-base ease-bounce',
								item.value === active ? 'font-medium text-accent' : 'text-ink-muted',
							)"
						>
							{{ item.label }}<span
								v-if="item.badgeLabel && item.badge !== undefined && item.badge !== false"
								class="sr-only"
							>, {{ item.badgeLabel }}</span>
						</span>
					</component>
				</li>
			</ul>
		</div>
	</nav>
</template>
