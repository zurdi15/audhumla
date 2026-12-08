import type { ThemeDefinition } from '../tokens/contract'
import { berserk } from './berserk'
import { bifrost } from './bifrost'
import { muninn } from './muninn'
import { norna } from './norna'
import { reorganizer } from './reorganizer'
import { rime } from './rime'
import { turtletrips } from './turtletrips'

export { berserk, bifrost, muninn, norna, reorganizer, rime, turtletrips }

const all = [rime, berserk, bifrost, muninn, norna, reorganizer, turtletrips] as const

export type ThemeName = (typeof all)[number]['name']

/** Every theme the library ships, Rime first. */
export const themes: readonly ThemeDefinition[] = all
