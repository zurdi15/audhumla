import { inject, provide, ref, type InjectionKey, type Ref } from 'vue'

const COLLAPSED: InjectionKey<Readonly<Ref<boolean>>> = Symbol('au-sidebar-collapsed')
const expanded = ref(false)

/** Tells everything inside a sidebar that it is a rail, so an app doesn't pass it to each item. */
export function provideCollapsed(collapsed: Readonly<Ref<boolean>>) {
	provide(COLLAPSED, collapsed)
}

export function useSidebarCollapsed(): Readonly<Ref<boolean>> {
	return inject(COLLAPSED, expanded)
}
