const TABBABLE = [
	'a[href]',
	'area[href]',
	'button:not([disabled])',
	'input:not([disabled]):not([type="hidden"])',
	'select:not([disabled])',
	'textarea:not([disabled])',
	'iframe',
	'audio[controls]',
	'video[controls]',
	'summary',
	'[contenteditable]:not([contenteditable="false"])',
	'[tabindex]',
].join(',')

function isVisible(element: HTMLElement): boolean {
	if (element.hidden || element.closest('[inert], [hidden]')) return false
	return typeof element.checkVisibility === 'function' ? element.checkVisibility() : true
}

/** The elements Tab reaches inside `root`, in DOM order. */
export function tabbables(root: ParentNode): HTMLElement[] {
	return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter((element) => {
		const tabindex = element.getAttribute('tabindex')
		return (tabindex === null || Number(tabindex) >= 0) && isVisible(element)
	})
}
