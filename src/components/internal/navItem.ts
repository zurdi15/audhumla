import type { Component, FunctionalComponent } from 'vue'

import type { AuMenuEntry } from '../AuMenu/menu'

/** What a section of the app is, whichever bar shows it. */
export interface NavItem<V extends string = string> {
	value: V
	label: string
	icon?: Component
	/** Handed to the `as` component: a router link's `to`. */
	to?: unknown
	/** A plain address, for an app without a router. */
	href?: string
	/** On the icon: a dot (`true`) or a short count. */
	badge?: boolean | number | string
	/** What the badge means, read after the label: "uploads in progress". */
	badgeLabel?: string
	/** Opens these beside the bar instead of going somewhere: the sections that don't fit. */
	menu?: readonly AuMenuEntry[]
}

/** An item with nowhere to go (a search, a menu) is a button, also among router links. */
export function isNavLink(item: NavItem): boolean {
	return !item.menu && (item.to !== undefined || item.href !== undefined)
}

export function navTag(item: NavItem, as: string | Component | undefined): string | Component {
	return isNavLink(item) ? (as ?? 'a') : 'button'
}

export function navAttrs(item: NavItem, as: string | Component | undefined): Record<string, unknown> {
	if (!isNavLink(item)) return { type: 'button' }
	if (as) return Object.fromEntries(Object.entries({ to: item.to, href: item.href }).filter(([, value]) => value !== undefined))
	return { href: item.href }
}

/** The name of an item with no label on screen: what the badge means goes in it. */
export function navName(item: NavItem): string {
	return item.badgeLabel && item.badge ? `${item.label}, ${item.badgeLabel}` : item.label
}

/** Stands where an AuMenu would: the item itself is drawn the same with or without one. */
export const NoMenu: FunctionalComponent = (_, { slots }) => slots.trigger?.()
