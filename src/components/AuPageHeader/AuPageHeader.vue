<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { useBreakpoints } from '../../behaviors/useMediaQuery'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuIconButton from '../AuButton/AuIconButton.vue'
import { ChevronLeftGlyph } from '../icons'

/**
 * The top of a page, in the same place on every one: the way back, the title and what can be
 * done here. It stays at the top while the page scrolls under it. `large` is for the root
 * screens: on a phone, a big title below the bar.
 */
const props = withDefaults(
	defineProps<{
		title: string
		/** A small label over the title: where this page hangs from. */
		caption?: string
		/** Shows the back button, which emits `back`: where it leads is the router's business. */
		back?: boolean
		/** Names the back button. Default: "Back". */
		backLabel?: string
		large?: boolean
		/** Off, it scrolls away with the page. */
		sticky?: boolean
		/** The row's width and padding, to line it up with the page's column. */
		innerClass?: HTMLAttributes['class']
		class?: HTMLAttributes['class']
	}>(),
	{ caption: undefined, back: false, backLabel: undefined, large: false, sticky: true, innerClass: undefined, class: undefined },
)

const emit = defineEmits<{ back: [] }>()

defineSlots<{
	/** Before the back button: the menu button, the brand. */
	leading?(): unknown
	/** Replaces the title's text: a colour dot beside it. */
	title?(): unknown
	/** Under the big title of a `large` header, on a phone. */
	subtitle?(): unknown
	actions?(): unknown
	/** A second row that stays with the header: tabs, filters. */
	below?(): unknown
}>()

const messages = useAudhumlaMessages()
const { isMd } = useBreakpoints()
const big = computed(() => props.large && !isMd.value)
</script>

<template>
	<header
		:class="cn(
			'border-b border-line bg-canvas/90 au-safe-top backdrop-blur-md',
			sticky && 'sticky top-0 z-sticky',
			props.class,
		)"
	>
		<div :class="cn('flex h-13 items-center gap-1 px-2 md:h-14 md:px-4 lg:px-6', innerClass)">
			<slot name="leading" />
			<AuIconButton
				v-if="back"
				tooltip
				:icon="ChevronLeftGlyph"
				:label="backLabel ?? messages.back"
				class="-ms-1"
				@click="emit('back')"
			/>
			<div class="min-w-0 flex-1 px-1">
				<p
					v-if="caption"
					class="truncate au-caption"
				>
					{{ caption }}
				</p>
				<h1
					v-if="!big"
					class="truncate text-lg font-semibold tracking-tight text-ink-strong md:text-xl"
				>
					<slot name="title">
						{{ title }}
					</slot>
				</h1>
			</div>
			<div
				v-if="$slots.actions"
				class="flex shrink-0 items-center gap-0.5"
			>
				<slot name="actions" />
			</div>
		</div>
		<div
			v-if="big"
			class="px-4 pb-3"
		>
			<h1 class="text-3xl font-semibold tracking-tight text-balance text-ink-strong">
				<slot name="title">
					{{ title }}
				</slot>
			</h1>
			<slot name="subtitle" />
		</div>
		<slot name="below" />
	</header>
</template>
