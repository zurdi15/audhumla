import type { ComponentPublicInstance } from 'vue'

/**
 * The element a component instance draws, for anchoring something to it. A component with
 * several roots (a button next to its tooltip's teleport) has a text node as `$el`: the first
 * element after it is the one on screen.
 */
export function rootElement(instance: ComponentPublicInstance | null | undefined): HTMLElement | null {
	const node = instance?.$el as Node | null | undefined
	if (!node) return null
	if (node.nodeType === Node.ELEMENT_NODE) return node as HTMLElement
	let sibling: Node | null = node.nextSibling
	while (sibling && sibling.nodeType !== Node.ELEMENT_NODE) sibling = sibling.nextSibling
	return (sibling as HTMLElement | null) ?? null
}
