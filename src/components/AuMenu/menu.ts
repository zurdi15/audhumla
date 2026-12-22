import type { Component } from 'vue'

export interface AuMenuAction {
	type?: 'item'
	label: string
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
	onSelect: () => void
}

export interface AuMenuSeparator {
	type: 'separator'
}

export interface AuMenuHeading {
	type: 'label'
	label: string
}

export type AuMenuEntry = AuMenuAction | AuMenuSeparator | AuMenuHeading
