import { inBrowser } from './internal'

interface NavigatorWithUAData extends Navigator {
	userAgentData?: { platform?: string }
}

/** Macs, iPhones and iPads: where the primary modifier is ⌘ instead of Ctrl. */
export function isAppleDevice(): boolean {
	if (!inBrowser) return false
	const nav = navigator as NavigatorWithUAData
	const platform = nav.userAgentData?.platform ?? nav.platform ?? ''
	return /mac|iphone|ipad|ipod/i.test(platform || nav.userAgent)
}
