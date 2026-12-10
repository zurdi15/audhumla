import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

import { core, typeScale } from '../tokens/core'

// tailwind-merge only knows Tailwind's default scales. Without these, text-2xs would be
// read as a text colour and survive next to text-sm, rounded-card would not replace
// rounded-ctl, and duration-fast would sit next to duration-base.
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			text: Object.keys(typeScale),
			radius: ['inner', 'ctl', 'card', 'sheet', 'pill'],
			shadow: ['raised', 'overlay', 'glow'],
			ease: Object.keys(core.ease),
			animate: ['fade-in', 'rise-in', 'pop-in', 'sheet-in', 'drawer-in', 'fade-out', 'pop-out', 'sheet-out', 'drawer-out', 'spin', 'pulse', 'indeterminate', 'marquee', 'sheen'],
		},
		classGroups: {
			duration: [{ duration: Object.keys(core.dur) }],
			delay: [{ delay: Object.keys(core.dur) }],
			z: [{ z: Object.keys(core.z) }],
		},
	},
})

/** Joins classes like clsx and lets later utilities win, the way a `class` prop should. */
export function cn(...inputs: ClassValue[]): string {
	return twMerge(clsx(inputs))
}
