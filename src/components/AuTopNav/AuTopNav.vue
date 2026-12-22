<script lang="ts">
import type { NavItem } from '../internal/navItem'

export type AuTopNavItem<V extends string = string> = NavItem<V>
</script>

<script setup lang="ts" generic="T extends string, I extends AuTopNavItem<T> = AuTopNavItem<T>">
import { computed, nextTick, onMounted, onScopeDispose, ref, watch, type Component, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuMenu from '../AuMenu/AuMenu.vue'
import { navAttrs, navName, navTag, NoMenu } from '../internal/navItem'
import NavTarget from '../internal/NavTarget.vue'

/**
 * The app's main sections in its header, on screens with room for them: the wide counterpart
 * of AuBottomNav, with the same items. An indicator travels to the section on screen, however
 * wide each one is. It leaves when the page belongs to none of them.
 */
const props = withDefaults(
	defineProps<{
		/** Items may carry more than the nav reads (an app's own glyph): the slots get them back. */
		items: readonly I[]
		/** The section on screen. */
		active?: T
		/** Renders the items that go somewhere: a router link component. Without it, an `a`. The rest are buttons. */
		as?: string | Component
		/**
		 * `dash`: a short stroke under the middle of the item. `line`: a stroke as wide as it, to
		 * sit on the header's border. `pill`: a tinted pill behind it, inside a capsule.
		 */
		indicator?: 'dash' | 'line' | 'pill'
		/** Off, only the icons show, with the labels as their names and tooltips. */
		labels?: boolean
		/** Names the navigation. Default: "Navigation". */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ active: undefined, as: undefined, indicator: 'dash', labels: true, label: undefined, class: undefined },
)

const emit = defineEmits<{ select: [value: T] }>()

defineSlots<{
	/** Replaces an item whole, link included: for sections drawn the app's own way. */
	item?(props: { item: I; active: boolean }): unknown
	/** Replaces an item's icon. */
	icon?(props: { item: I; active: boolean }): unknown
}>()

const messages = useAudhumlaMessages()

const list = ref<HTMLElement | null>(null)
const spot = ref<{ x: number; width: number } | null>(null)
/** Off, the indicator jumps: the first time and when the layout moves under it, only a change of section travels. */
const travels = ref(false)

const style = computed(() => {
	if (!spot.value) return undefined
	const { x, width } = spot.value
	return props.indicator === 'dash' ? { translate: `calc(${x + width / 2}px - 50%)` } : { translate: `${x}px`, width: `${width}px` }
})
const shown = computed(() => spot.value !== null && props.items.some((item) => item.value === props.active))

function measure() {
	const index = props.items.findIndex((item) => item.value === props.active)
	const element = list.value?.children[index] as HTMLElement | undefined
	// Outside the nav it fades where it was, instead of sliding off to nowhere.
	if (element) spot.value = { x: element.offsetLeft, width: element.offsetWidth }
}

let frame = 0
function jump() {
	travels.value = false
	measure()
	cancelAnimationFrame(frame)
	frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => (travels.value = true))))
}

watch(() => props.active, measure, { flush: 'post' })
watch(() => [props.items.map((item) => item.label).join(), props.labels, props.indicator], jump, { flush: 'post' })

let observer: ResizeObserver | undefined
onMounted(() => {
	void nextTick(jump)
	if (typeof ResizeObserver === 'undefined' || !list.value) return
	let width = list.value.offsetWidth
	observer = new ResizeObserver(() => {
		if (!list.value || list.value.offsetWidth === width) return
		width = list.value.offsetWidth
		jump()
	})
	observer.observe(list.value)
})
onScopeDispose(() => {
	observer?.disconnect()
	cancelAnimationFrame(frame)
})
</script>

<template>
	<nav
		:aria-label="label ?? messages.navigation"
		data-au-top-nav
		:class="cn('w-fit', indicator === 'pill' && 'rounded-pill border border-line bg-surface p-1', props.class)"
	>
		<div class="relative">
			<span
				:class="cn(
					'pointer-events-none absolute inset-s-0',
					indicator === 'dash' && '-bottom-1 h-0.5 w-8 rounded-pill bg-accent',
					indicator === 'line' && 'bottom-0 h-0.5 rounded-pill bg-accent',
					indicator === 'pill' && 'inset-y-0 rounded-pill bg-accent-subtle',
					travels && 'transition-[translate,width,opacity] duration-slow ease-spring',
					!shown && 'opacity-0',
				)"
				:style="style"
				data-au-top-nav-indicator
				aria-hidden="true"
			/>
			<ul
				ref="list"
				:class="cn('flex', indicator === 'line' ? 'items-end' : 'items-center', indicator !== 'pill' && 'gap-1')"
			>
				<li
					v-for="item in items"
					:key="item.value"
					class="flex"
				>
					<slot
						name="item"
						:item="item"
						:active="item.value === active"
					>
						<component
							:is="item.menu ? AuMenu : NoMenu"
							v-bind="item.menu ? { items: item.menu, title: item.label, align: 'center' } : {}"
						>
							<template #trigger>
								<NavTarget
									:is="navTag(item, as)"
									v-bind="navAttrs(item, as)"
									:tip="labels ? undefined : item.label"
									:aria-current="!item.menu && item.value === active ? 'page' : undefined"
									:aria-label="labels ? undefined : navName(item)"
									:data-active="item.value === active ? '' : undefined"
									:class="cn(
										'relative flex cursor-pointer items-center justify-center gap-1.5 text-base font-medium whitespace-nowrap',
										'transition duration-fast ease-out active:scale-97',
										indicator === 'pill' ? 'rounded-pill' : 'rounded-ctl',
										labels ? 'h-9 px-3.5' : 'h-8.5 w-12',
										item.value === active
											? indicator === 'pill' ? 'text-accent' : 'text-ink-strong'
											: ['text-ink-muted hover:text-ink', indicator !== 'pill' && 'hover:bg-surface-sunken'],
									)"
									data-au-top-nav-item
									@click="item.menu ? undefined : emit('select', item.value)"
								>
									<slot
										name="icon"
										:item="item"
										:active="item.value === active"
									>
										<AuIcon
											v-if="item.icon"
											:icon="item.icon"
											:size="labels ? 'md' : 'lg'"
										/>
									</slot>
									<span v-if="labels">{{ item.label }}</span>
									<span
										v-if="item.badge !== undefined && item.badge !== false"
										:class="cn(
											'animate-pop-in rounded-pill bg-accent',
											item.badge === true ? 'size-2' : 'grid h-4 min-w-4 place-items-center px-1 au-metric text-3xs text-on-accent',
											!labels && 'absolute inset-e-1.5 top-0.5',
										)"
										data-au-top-nav-badge
										aria-hidden="true"
									>{{ item.badge === true ? '' : item.badge }}</span>
									<span
										v-if="labels && item.badgeLabel && item.badge !== undefined && item.badge !== false"
										class="sr-only"
									>, {{ item.badgeLabel }}</span>
								</NavTarget>
							</template>
						</component>
					</slot>
				</li>
			</ul>
		</div>
	</nav>
</template>
