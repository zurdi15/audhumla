<script setup lang="ts">
import { computed, type HTMLAttributes, type StyleValue } from 'vue'

import type { Align, Side } from '../../behaviors/useAnchoredPosition'
import { useBreakpoints } from '../../behaviors/useMediaQuery'
import { useAudhumlaMessages } from '../../i18n'
import { cn } from '../../utils/cn'
import AuAvatar, { type AuAvatarSize } from '../AuAvatar/AuAvatar.vue'
import AuMenu from '../AuMenu/AuMenu.vue'
import type { AuMenuEntry } from '../AuMenu/menu'

/**
 * Who is signed in, in the corner of a header: their avatar, and behind it a menu with their
 * name and what hangs from the account (profile, settings, signing out).
 */
const props = withDefaults(
	defineProps<{
		name: string
		/** Under the name, at the top of the menu: a username, an email, what they are allowed to do. */
		detail?: string
		items: readonly AuMenuEntry[]
		src?: string | null
		/** The person's own colour, behind their initials. */
		color?: string | null
		/** Applied to the picture: an object-position that keeps the face in the circle. */
		imageStyle?: StyleValue
		size?: AuAvatarSize
		side?: Side
		align?: Align
		/** Names the button. Default: "Account", and who it is. */
		label?: string
		class?: HTMLAttributes['class']
	}>(),
	{ detail: undefined, src: undefined, color: undefined, imageStyle: undefined, size: 'lg', side: 'bottom', align: 'end', label: undefined, class: undefined },
)

const messages = useAudhumlaMessages()
const { isMd } = useBreakpoints()
// A dropdown shows no title, so who it is heads the menu; the sheet of a phone has one.
const entries = computed<readonly AuMenuEntry[]>(() =>
	isMd.value ? [{ type: 'label', label: props.name, hint: props.detail, plain: true }, { type: 'separator' }, ...props.items] : props.items,
)
</script>

<template>
	<AuMenu
		:items="entries"
		:title="name"
		:description="detail"
		:side="side"
		:align="align"
	>
		<template #trigger>
			<button
				type="button"
				:aria-label="label ?? `${messages.account}: ${name}`"
				:class="cn(
					'shrink-0 cursor-pointer rounded-pill transition duration-fast ease-out hover:ring-3 hover:ring-accent/25 active:scale-95',
					'aria-expanded:ring-3 aria-expanded:ring-accent/25',
					props.class,
				)"
			>
				<slot name="avatar">
					<AuAvatar
						:name="name"
						:src="src"
						:color="color"
						:image-style="imageStyle"
						:size="size"
						aria-hidden="true"
					/>
				</slot>
			</button>
		</template>
	</AuMenu>
</template>
