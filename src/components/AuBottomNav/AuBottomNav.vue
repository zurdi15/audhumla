<script setup lang="ts" generic="T extends string">
import { computed, onMounted, onScopeDispose, ref, watch, type Component, type FunctionalComponent, type HTMLAttributes } from 'vue'

import { useKeyboardOpen } from '../../behaviors/useKeyboardOpen'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuMenu from '../AuMenu/AuMenu.vue'
import type { AuMenuEntry } from '../AuMenu/menu'
import { publishHeight } from '../internal/publishHeight'

export interface AuBottomNavItem<V extends string = string> {
	value: V
	label: string
	icon: Component
	/** Handed to the `as` component: a router link's `to`. */
	to?: unknown
	/** A plain address, for an app without a router. */
	href?: string
	/** On the icon: a dot (`true`) or a short count. */
	badge?: boolean | number | string
	/** What the badge means, read after the label: "uploads in progress". */
	badgeLabel?: string
	/** The bar's main action (create something), filled in the accent: it emits `select` and is never the section on screen. */
	primary?: boolean
	/** Opens these over the bar instead of going somewhere: the sections that don't fit. */
	menu?: readonly AuMenuEntry[]
}

/**
 * The app's main sections on a phone: a bar of equal items at the bottom of the screen. A
 * pill slides behind the icon of the section on screen, so moving between sections travels
 * instead of blinking. While the on-screen keyboard is up the bar goes away: it would sit
 * on top of the field being typed in.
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
		/** Renders the items that go somewhere: a router link component. Without it, an `a`. The rest are buttons. */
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
		/** A card floating over the edge instead of a bar across it; the pill fills the whole item. */
		floating?: boolean
		/** Off, only the icons show and the labels stay as their names: for more sections than words fit. */
		labels?: boolean
		/** Names the navigation. Default: "Navigation". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ active: undefined, as: undefined, fixed: true, dock: true, floating: false, labels: true, label: undefined, class: undefined },
)

const emit = defineEmits<{ select: [value: T] }>()

defineSlots<{
	/** Replaces an item's icon: a glyph that changes when active, an avatar. */
	icon?(props: { item: AuBottomNavItem<T>; active: boolean }): unknown
}>()

const messages = useAudhumlaMessages()

const activeIndex = computed(() => props.items.findIndex((item) => item.value === props.active))

const keyboardOpen = useKeyboardOpen()

/** A menu around the item, or nothing: the item itself is the same either way. */
const Plain: FunctionalComponent = (_, { slots }) => slots.trigger?.()

function goesSomewhere(item: AuBottomNavItem<T>): boolean {
	return !item.primary && !item.menu
}

/** An item with nowhere to go (a search, a sheet) is a button, also among router links. */
function isLink(item: AuBottomNavItem<T>): boolean {
	return goesSomewhere(item) && (item.to !== undefined || item.href !== undefined)
}

/** With no label on screen the name is an attribute, and what the badge means goes in it. */
function nameOf(item: AuBottomNavItem<T>): string | undefined {
	if (props.labels && !item.primary) return undefined
	return item.badgeLabel && item.badge ? `${item.label}, ${item.badgeLabel}` : item.label
}

function tagOf(item: AuBottomNavItem<T>): string | Component {
	if (!isLink(item)) return 'button'
	return props.as ?? 'a'
}

function linkAttrs(item: AuBottomNavItem<T>): Record<string, unknown> {
	if (!isLink(item)) return { type: 'button' }
	if (props.as) return Object.fromEntries(Object.entries({ to: item.to, href: item.href }).filter(([, value]) => value !== undefined))
	return { href: item.href }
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
		v-show="!keyboardOpen"
		ref="root"
		:aria-label="label ?? messages.navigation"
		data-au-bottom-nav
		:class="cn(
			floating
				? 'pointer-events-none px-3 pb-[max(--spacing(3),env(safe-area-inset-bottom))]'
				: 'border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]',
			fixed ? 'fixed inset-x-0 bottom-0 z-nav' : 'shrink-0',
			props.class,
		)"
	>
		<div
			:class="cn(
				floating && 'pointer-events-auto mx-auto border border-line bg-surface p-1.5 shadow-overlay',
				floating && (labels ? 'max-w-sm rounded-card' : 'w-fit max-w-full rounded-pill'),
			)"
		>
			<div class="relative">
				<!-- One pill for the whole bar, travelling to the active item: each item is 1/n wide. -->
				<span
					:class="cn(
						'pointer-events-none absolute inset-y-0 inset-s-0 flex justify-center',
						!floating && (labels ? 'pt-2' : 'items-center'),
						'translate-x-(--au-nav-shift) transition duration-slow ease-spring rtl:-translate-x-(--au-nav-shift)',
						activeIndex < 0 && 'scale-75 opacity-0',
					)"
					:style="{ width: `${100 / Math.max(items.length, 1)}%`, '--au-nav-shift': `${Math.max(activeIndex, 0) * 100}%` }"
					data-au-bottom-nav-indicator
					aria-hidden="true"
				>
					<span :class="cn('bg-accent-subtle', !floating ? 'h-8 w-14 rounded-pill' : labels ? 'size-full rounded-ctl' : 'size-full rounded-pill')" />
				</span>
				<ul :class="cn('relative flex', labels ? (floating ? 'h-13' : 'h-16') : (floating ? 'h-11' : 'h-14'))">
					<li
						v-for="item in items"
						:key="item.value"
						:class="cn('flex min-w-0', floating && !labels ? 'w-12 shrink' : 'flex-1')"
					>
						<component
							:is="item.menu ? AuMenu : Plain"
							v-bind="item.menu ? { items: item.menu, title: item.label, side: 'top', align: 'center' } : {}"
						>
							<template #trigger>
								<component
									:is="tagOf(item)"
									v-bind="linkAttrs(item)"
									:aria-current="goesSomewhere(item) && item.value === active ? 'page' : undefined"
									:aria-label="nameOf(item)"
									:data-active="item.value === active ? '' : undefined"
									:class="cn(
										'group flex min-w-0 flex-1 cursor-pointer flex-col items-center -outline-offset-2',
										'transition-transform duration-fast ease-out active:scale-95',
										labels && !item.primary ? (floating ? 'justify-center gap-0.5' : 'gap-1 pt-2 pb-1.5') : 'justify-center',
									)"
									data-au-bottom-nav-item
									@click="item.menu ? undefined : emit('select', item.value)"
								>
									<span
										v-if="item.primary"
										class="grid h-10 w-12 place-items-center rounded-ctl bg-accent text-on-accent"
									>
										<slot
											name="icon"
											:item="item"
											:active="false"
										>
											<AuIcon
												:icon="item.icon"
												size="xl"
											/>
										</slot>
									</span>
									<span
										v-else
										:class="cn('relative grid place-items-center', floating && labels ? 'h-5 w-14' : 'h-8 w-14 max-w-full')"
									>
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
													item.value === active ? 'scale-110 text-accent' : 'text-ink-muted',
													item.value === active && !floating && '-translate-y-px',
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
												absolute inset-e-1 -top-0.5 grid h-4 min-w-4 animate-pop-in place-items-center rounded-pill bg-accent
												px-1 au-metric text-3xs text-on-accent ring-2 ring-surface
											"
											data-au-bottom-nav-badge
											aria-hidden="true"
										>{{ item.badge }}</span>
									</span>
									<span
										v-if="labels && !item.primary"
										:class="cn(
											'max-w-full truncate px-1 text-2xs tracking-wide transition duration-base ease-bounce',
											item.value === active ? 'font-medium text-accent' : 'text-ink-muted',
										)"
									>{{ item.label }}</span>
									<span
										v-if="item.badgeLabel && item.badge !== undefined && item.badge !== false"
										class="sr-only"
									>, {{ item.badgeLabel }}</span>
								</component>
							</template>
						</component>
					</li>
				</ul>
			</div>
		</div>
	</nav>
</template>
