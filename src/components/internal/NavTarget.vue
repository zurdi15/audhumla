<script setup lang="ts">
import type { Component } from 'vue'

import AuTooltip from '../AuTooltip/AuTooltip.vue'

defineProps<{
	is: string | Component
	/** Shown on hover when the bar has no labels. */
	tip?: string
}>()
/**
 * The link or button of a nav item, with its tooltip. The tooltip makes the root a fragment,
 * so what a parent passes (a menu trigger's handlers, a `to`) is handed to the element.
 */
defineOptions({ inheritAttrs: false })
</script>

<template>
	<AuTooltip
		:content="tip"
		side="bottom"
		:disabled="!tip"
	>
		<component
			:is="is"
			v-bind="$attrs"
		>
			<slot />
		</component>
	</AuTooltip>
</template>
