import { inject, provide, ref, type InjectionKey, type Ref } from 'vue'

interface SidebarContext {
	/** The sidebar is a rail of icons. */
	collapsed: Readonly<Ref<boolean>>
	/** The page on screen is marked in the accent. */
	accent: Readonly<Ref<boolean>>
}

const SIDEBAR: InjectionKey<SidebarContext> = Symbol('au-sidebar')
const outside: SidebarContext = { collapsed: ref(false), accent: ref(false) }

/** What the items inside follow, so an app doesn't pass it to each one. */
export function provideSidebar(context: SidebarContext) {
	provide(SIDEBAR, context)
}

export function useSidebar(): SidebarContext {
	return inject(SIDEBAR, outside)
}
