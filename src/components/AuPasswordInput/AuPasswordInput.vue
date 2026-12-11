<script setup lang="ts">
import { ref, useAttrs, type HTMLAttributes } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuInput from '../AuInput/AuInput.vue'
import { EyeGlyph, EyeOffGlyph } from '../icons'

/** A password field with an eye that shows what is typed. Everything else goes to the input. */
const props = withDefaults(
	defineProps<{
		size?: 'sm' | 'md'
		invalid?: boolean
		class?: HTMLAttributes['class']
	}>(),
	{ size: 'md', invalid: false, class: undefined },
)

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const messages = useAudhumlaMessages()
const shown = ref(false)
</script>

<template>
	<AuInput
		v-bind="attrs"
		v-model="model"
		:type="shown ? 'text' : 'password'"
		:size="props.size"
		:invalid="props.invalid"
		:class="props.class"
	>
		<template #trailing>
			<button
				type="button"
				class="-me-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-inner text-ink-muted hover:bg-surface-sunken hover:text-ink"
				:aria-label="shown ? messages.hidePassword : messages.showPassword"
				:aria-pressed="shown"
				@click="shown = !shown"
			>
				<AuIcon
					:icon="shown ? EyeOffGlyph : EyeGlyph"
					size="sm"
				/>
			</button>
		</template>
	</AuInput>
</template>
