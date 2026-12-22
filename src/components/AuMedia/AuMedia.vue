<script setup lang="ts">
import { computed, ref, watch, type HTMLAttributes, type StyleValue } from 'vue'

import { cn } from '../../utils/cn'

/**
 * An image that arrives gently and never leaves a hole: a blurred preview (`previewSrc`, a small
 * version of the same picture) shows under it until the real one has loaded and fades in over it;
 * with no `src`, or when it fails, the `fallback` slot takes its place. It fills the box its
 * `class` gives it, so size and radius are the caller's.
 */
const props = withDefaults(
	defineProps<{
		src?: string | null
		previewSrc?: string | null
		alt?: string
		/** Applied to both images: object-position, a zoom… so the preview and the picture frame alike. */
		imageStyle?: StyleValue
		/** Classes for the picture: a zoom on the parent's hover, a fade-out mask, a height of its own. */
		imageClass?: HTMLAttributes['class']
		class?: HTMLAttributes['class']
	}>(),
	{ src: null, previewSrc: null, alt: '', imageStyle: undefined, imageClass: undefined, class: undefined },
)

const failed = ref(false)
const loaded = ref(false)
const previewFailed = ref(false)

watch(
	() => props.src,
	() => {
		failed.value = false
		loaded.value = false
		previewFailed.value = false
	},
)

const showImage = computed(() => Boolean(props.src) && !failed.value)
const showPreview = computed(() => showImage.value && Boolean(props.previewSrc) && !loaded.value && !previewFailed.value)
// Without a preview, a shimmer holds the place until the picture has loaded.
const showShimmer = computed(() => showImage.value && !loaded.value && !showPreview.value)
</script>

<template>
	<div :class="cn('relative shrink-0 overflow-hidden', props.class)">
		<!-- Scaled up so the blur's soft edge falls outside the box. -->
		<img
			v-if="showPreview"
			:src="previewSrc!"
			alt=""
			aria-hidden="true"
			:style="imageStyle"
			class="absolute inset-0 size-full scale-110 object-cover blur-sm"
			decoding="async"
			@error="previewFailed = true"
		>
		<div
			v-if="showShimmer"
			class="absolute inset-0 animate-pulse bg-line"
			aria-hidden="true"
		/>
		<img
			v-if="showImage"
			:src="src!"
			:alt="alt"
			:style="imageStyle"
			:class="cn('relative size-full object-cover transition-opacity duration-slow', loaded ? 'opacity-100' : 'opacity-0', imageClass)"
			loading="lazy"
			decoding="async"
			@load="loaded = true"
			@error="failed = true"
		>
		<div
			v-else
			class="grid size-full place-items-center bg-surface-sunken"
			:aria-hidden="alt ? undefined : 'true'"
		>
			<slot name="fallback" />
		</div>
	</div>
</template>
