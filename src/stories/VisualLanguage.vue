<script setup lang="ts">
import { computed, ref } from 'vue'

import type { ColorKey, ThemeDefinition } from '../tokens/contract'
import { core, typeScale } from '../tokens/core'

const props = defineProps<{ theme: ThemeDefinition; scheme: 'light' | 'dark' }>()

const groups: Array<{ title: string; keys: ColorKey[] }> = [
	{ title: 'Surfaces', keys: ['canvas', 'surface', 'surface-raised', 'surface-sunken'] },
	{ title: 'Lines and ink', keys: ['line', 'line-strong', 'ink-strong', 'ink', 'ink-muted', 'ink-faint'] },
	{ title: 'Accents', keys: ['accent', 'accent-hover', 'accent-subtle', 'on-accent', 'accent-2', 'accent-2-subtle'] },
	{
		title: 'States',
		keys: ['success', 'success-subtle', 'warning', 'warning-subtle', 'danger', 'danger-subtle', 'info', 'info-subtle'],
	},
	{
		title: 'Charts',
		keys: ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6', 'chart-7', 'chart-8'],
	},
]

const tokens = computed(() => props.theme.schemes[props.scheme] ?? props.theme.schemes[props.theme.defaultScheme]!)
// Only the optional second accent can be missing; it then follows the accent.
const value = (key: ColorKey) => tokens.value[key] ?? `var(--au-${key.replace('accent-2', 'accent')})`

// Remounting the list replays the staggered entrance.
const replay = ref(0)
</script>

<template>
	<main class="mx-auto flex max-w-5xl flex-col gap-10 p-8">
		<header class="flex flex-col gap-2">
			<p class="au-caption">
				Audhumla · {{ props.theme.name }} · {{ props.scheme }}
			</p>
			<h1 class="text-3xl font-semibold">
				The visual language
			</h1>
			<p class="text-ink-muted">
				{{ props.theme.description }}
			</p>
		</header>

		<section
			v-for="group in groups"
			:key="group.title"
			class="flex flex-col gap-3"
		>
			<h2 class="text-lg font-semibold">
				{{ group.title }}
			</h2>
			<ul class="grid grid-cols-2 gap-3 sm:grid-cols-4">
				<li
					v-for="key in group.keys"
					:key="key"
					class="overflow-hidden rounded-card border border-line bg-surface shadow-raised"
				>
					<div
						class="h-14 border-b border-line"
						:style="{ background: `var(--au-${key})` }"
					/>
					<div class="flex flex-col gap-0.5 p-3">
						<span class="font-mono text-xs text-ink">--au-{{ key }}</span>
						<span class="truncate au-metric text-2xs text-ink-muted">{{ value(key) }}</span>
					</div>
				</li>
			</ul>
		</section>

		<section class="flex flex-col gap-3">
			<h2 class="text-lg font-semibold">
				Type
			</h2>
			<div class="flex flex-col gap-2 rounded-card border border-line bg-surface p-5">
				<p class="font-display text-3xl font-semibold text-ink-strong">
					Display: the cow licked the rime
				</p>
				<p class="text-ink">
					Body: Auðumbla fed Ymir with her milk and licked Búri out of the salty ice.
				</p>
				<p class="font-mono text-sm text-ink-muted">
					Mono: /photos/2026/12/IMG_0042.CR3 · 1,284.50
				</p>
				<ul class="mt-3 flex flex-col gap-1 border-t border-line pt-3">
					<li
						v-for="(sizes, name) in typeScale"
						:key="name"
						class="flex items-baseline gap-4"
					>
						<span class="w-12 font-mono text-2xs text-ink-faint">{{ name }}</span>
						<span :style="{ fontSize: `var(--text-${name})`, lineHeight: `var(--text-${name}--line-height)` }">
							Hrím {{ sizes[0] }}
						</span>
					</li>
				</ul>
			</div>
		</section>

		<section class="flex flex-col gap-3">
			<h2 class="text-lg font-semibold">
				Shape and elevation
			</h2>
			<div class="flex flex-wrap items-start gap-4">
				<div class="rounded-ctl border border-line-strong bg-surface-sunken px-4 py-2 text-sm">
					rounded-ctl
				</div>
				<div class="rounded-card border border-line bg-surface p-5 shadow-raised">
					rounded-card · shadow-raised
				</div>
				<div class="rounded-sheet bg-surface-raised p-5 shadow-overlay">
					rounded-sheet · shadow-overlay
				</div>
				<div class="rounded-pill bg-accent px-4 py-2 text-sm font-medium text-on-accent shadow-glow">
					rounded-pill · shadow-glow
				</div>
			</div>
		</section>

		<section class="flex flex-col gap-3">
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-semibold">
					Motion
				</h2>
				<button
					type="button"
					class="rounded-ctl border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink transition-colors duration-fast ease-out hover:bg-surface-sunken"
					@click="replay++"
				>
					Replay entrances
				</button>
			</div>
			<p class="text-sm text-ink-muted">
				Entrances only, transform and opacity only.
				Durations: {{ Object.values(core.dur).join(' · ') }}.
			</p>
			<ul
				:key="replay"
				class="grid au-stagger grid-cols-4 gap-3"
			>
				<li
					v-for="i in 8"
					:key="i"
					class="rounded-card border border-line bg-surface p-4 text-center font-mono text-xs text-ink-muted"
					:style="{ '--i': i - 1 }"
				>
					{{ i }}
				</li>
			</ul>
		</section>
	</main>
</template>
