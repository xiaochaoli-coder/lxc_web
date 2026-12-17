import type { CSSObject, PresetOrFactoryAwaitable, StaticRule } from 'unocss'
import { theme } from '@valulu/color'
import { definePreset } from 'unocss'
import rules from './rules'

const PCRules = rules as unknown as Array<StaticRule>

function rpxTransformer(rules: Array<StaticRule>): Array<StaticRule> {
  return rules.map(([className, styles]) => {
    const transformed = { ...styles } as CSSObject
    for (const key in transformed) {
      const value = transformed[key]
      if (typeof value === 'string' && value.endsWith('px')) {
        const num = Number.parseFloat(value)
        transformed[key] = `${num * 2}rpx`
      }
    }
    return [className, transformed]
  })
}

export const presetPC = definePreset(() => {
  return {
    name: 'valulu',
    rules: PCRules
  } as PresetOrFactoryAwaitable
})

export const presetUni = definePreset(() => {
  return {
    name: 'valulu',
    rules: rpxTransformer(PCRules)
  } as PresetOrFactoryAwaitable
})

function getThemeColors(config: typeof theme.dark) {
  const list: Array<any> = []
  const loop = (name: string, obj: any) => {
    Object.keys(obj).map(key => {
      if (typeof obj[key] === 'object') {
        loop(name ? `${name}-${key}` : key, obj[key])
      } else if (name) {
        list.push(`${name}-${key}`)
      } else {
        list.push(key)
      }
    })
  }
  loop('', config)
  const result: any = {}
  list.map(v => {
    result[v] = `var(--v-${v})`
  })
  return result
}

export const themeColors = getThemeColors(theme.dark)

export default {
  presetPC,
  presetUni,
  themeColors
}
