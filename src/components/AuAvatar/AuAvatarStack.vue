<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuAvatar, { type AuAvatarSize } from './AuAvatar.vue'

export interface AuAvatarStackPerson {
	id: string | number
	name: string
	src?: string | null
}

const props = withDefaults(
	defineProps<{
		people: readonly AuAvatarStackPerson[]
		/** Avatars shown before the "+N" bubble. */
		max?: number
		size?: AuAvatarSize
		class?: HTMLAttributes['class']
	}>(),
	{ max: 3, size: 'md', class: undefined },
)

const messages = useAudhumlaMessages()
const shown = computed(() => props.people.slice(0, props.max))
const hidden = computed(() => Math.max(0, props.people.length - props.max))
</script>

<template>
	<span :class="cn('inline-flex items-center -space-x-1.5 rtl:space-x-reverse', props.class)">
		<AuAvatar
			v-for="person in shown"
			:key="person.id"
			:name="person.name"
			:src="person.src"
			:size="size"
			class="ring-2 ring-surface"
		/>
		<AuAvatar
			v-if="hidden > 0"
			:name="messages.moreCount(hidden)"
			:size="size"
			class="bg-surface-sunken font-mono text-ink-muted ring-2 ring-surface"
		>
			+{{ hidden }}
		</AuAvatar>
	</span>
</template>
