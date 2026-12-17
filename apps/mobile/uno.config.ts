import { presetUni } from '@uni-helper/unocss-preset-uni'
import { presetUni as presetValulu, themeColors } from '@valulu/unocss-preset'
import { defineConfig } from 'unocss'

export default defineConfig({
  presets: [
    presetUni(),
    presetValulu()
  ],
  theme: {
    colors: themeColors
  }
})
