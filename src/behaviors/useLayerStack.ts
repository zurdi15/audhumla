import { computed, onScopeDispose, readonly, ref, shallowRef, watch, type ComputedRef, type Ref } from 'vue'

import { core } from '../tokens/core'

// Every open layer (dialog, sheet, popover, open picker), oldest first.
const stack = shallowRef<readonly symbol[]>([])

function remove(layer: symbol) {
	stack.value = stack.value.filter((entry) => entry !== layer)
}

// A layer leaves the stack when it starts closing and then animates out; the
// page counts as covered until that exit is over.
const EXIT_MS = Number.parseInt(core.dur.base, 10)
const covered = ref(false)
let settle: ReturnType<typeof setTimeout> | undefined

watch(
	() => stack.value.length,
	(open) => {
		clearTimeout(settle)
		if (open > 0) covered.value = true
		else settle = setTimeout(() => (covered.value = false), EXIT_MS)
	},
)

export interface LayerState {
	/** Only the topmost layer answers Escape and outside clicks. */
	isTop: ComputedRef<boolean>
	/** 0 for the first layer opened; the stack length while closed. */
	depth: ComputedRef<number>
}

/**
 * Registers a layer while `open` is true. The browser already stacks `<dialog>`
 * and popovers in the top layer; this stack is for the decisions it leaves to
 * script: which layer a single Escape closes, and whether a click landed
 * outside the layer that owns it.
 */
export function useLayerStack(open: Readonly<Ref<boolean>>): LayerState {
	const layer = Symbol('layer')

	watch(
		open,
		(isOpen) => {
			remove(layer)
			if (isOpen) stack.value = [...stack.value, layer]
		},
		{ immediate: true, flush: 'sync' },
	)
	onScopeDispose(() => remove(layer))

	const depth = computed(() => {
		const index = stack.value.indexOf(layer)
		return index === -1 ? stack.value.length : index
	})

	return {
		isTop: computed(() => stack.value.at(-1) === layer),
		depth,
	}
}

/**
 * Whether any layer covers the page, including the time the last one takes to
 * animate away. Fixed bars use it to drop expensive effects (backdrop blur
 * flickers under an animating sheet on Android Chrome).
 */
export function usePageCovered(): Readonly<Ref<boolean>> {
	return readonly(covered)
}
