import type { Preset } from 'unocss'
import { presetPC as presetValulu, themeColors } from '@valulu/unocss-preset'
import { defineConfig, presetMini } from 'unocss'

export default defineConfig({
  presets: [
    presetMini() as Preset,
    presetValulu()
  ],
  theme: {
    colors: {
      ...themeColors
    }
  }
})
