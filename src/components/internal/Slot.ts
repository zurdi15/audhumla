import { cloneVNode, Comment, defineComponent, Fragment, Text, type VNode } from 'vue'

function firstElement(nodes: readonly VNode[]): VNode | undefined {
	for (const node of nodes) {
		if (node.type === Comment || node.type === Text) continue
		if (node.type === Fragment) {
			const found = Array.isArray(node.children) ? firstElement(node.children as VNode[]) : undefined
			if (found) return found
			continue
		}
		return node
	}
	return undefined
}

/**
 * Renders the first element of its slot with its own attributes merged in, so
 * the trigger an app passes (a button, an AuButton, a router link) becomes the
 * trigger itself, with no wrapper around it. Handlers from both sides run.
 */
export const Slot = defineComponent({
	name: 'AuSlot',
	inheritAttrs: false,
	setup(_, { attrs, slots }) {
		return () => {
			const node = firstElement(slots.default?.() ?? [])
			return node ? cloneVNode(node, attrs, true) : null
		}
	},
})
