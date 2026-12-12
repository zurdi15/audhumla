<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue'

import { useAudhumlaMessages } from '../../i18n'
import AuButton from '../AuButton/AuButton.vue'
import AuIcon from '../AuIcon/AuIcon.vue'
import AuDialog from '../AuDialog/AuDialog.vue'
import { pendingConfirm, settleConfirm, type ConfirmOptions } from './confirm'

const messages = useAudhumlaMessages()

const open = computed({
	get: () => pendingConfirm.value !== null,
	set: (isOpen) => {
		if (!isOpen) settleConfirm(false)
	},
})

// The last question stays on screen while the dialog animates away.
const question = shallowRef<ConfirmOptions | null>(null)
watch(
	pendingConfirm,
	(pending) => {
		if (pending) question.value = pending
	},
	{ immediate: true },
)

// A destructive question starts on Cancel, so an Enter pressed too soon is harmless.
const danger = computed(() => question.value?.tone === 'danger')
</script>

<template>
	<AuDialog
		v-model:open="open"
		:title="question?.title ?? ''"
		:description="question?.description"
		size="sm"
	>
		<AuIcon
			v-if="question?.icon"
			:icon="question.icon"
			size="xl"
			:class="danger ? 'text-danger' : 'text-accent'"
		/>
		<template #footer>
			<AuButton
				variant="ghost"
				:data-autofocus="danger ? '' : undefined"
				@click="settleConfirm(false)"
			>
				{{ question?.cancelLabel ?? messages.cancel }}
			</AuButton>
			<AuButton
				variant="primary"
				:tone="danger ? 'danger' : 'default'"
				:data-autofocus="danger ? undefined : ''"
				@click="settleConfirm(true)"
			>
				{{ question?.confirmLabel }}
			</AuButton>
		</template>
	</AuDialog>
</template>
