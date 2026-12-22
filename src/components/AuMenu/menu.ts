import type { Component } from 'vue'

export interface AuMenuAction {
	type?: 'item'
	label: string
	/** A second, fainter line: what the action does when its name is not enough. */
	hint?: string
	icon?: Component
	/** A hint only; the app registers the shortcut itself. */
	shortcut?: string
	/** `accent` marks the suggested action (a sync when out of sync); `danger` a destructive one. */
	tone?: 'default' | 'accent' | 'danger'
	/** Picking one option out of a group (a theme): true shows the check, false leaves room for it. */
	checked?: boolean
	/** A number, or a short text, after the label: unread items, pending updates. */
	count?: number | string
	disabled?: boolean
	/** Makes the item a link, such as a file to download. `onSelect` is then optional. */
	href?: string
	/** With `href`: download the file instead of opening it; a string names the file. */
	download?: boolean | string
	onSelect?: () => void
}

export interface AuMenuSeparator {
	type: 'separator'
}

export interface AuMenuHeading {
	type: 'label'
	label: string
	/** A second, fainter line. */
	hint?: string
	/** Set as it is written, for something with a name of its own (a person, a file), instead of as a section's caption. */
	plain?: boolean
}

export type AuMenuEntry = AuMenuAction | AuMenuSeparator | AuMenuHeading
