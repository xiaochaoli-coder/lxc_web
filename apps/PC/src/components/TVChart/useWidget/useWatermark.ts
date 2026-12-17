import type { IChartingLibraryWidget, IWatermarkApi } from '../../../../public/charting_library'
import Color from 'color'
import { useAppStore } from '@/stores/app'

export function useWatermark() {
  const watermarkApi = shallowRef<IWatermarkApi>()

  const appStore = useAppStore()

  const color = computed(() => Color(appStore.semanticColor.icon['950']).alpha(0.08).toString())

  function createWatermark(widget: IChartingLibraryWidget) {
    watermarkApi.value = widget.watermark()
    const customContentProvider = () => {
      return [
        {
          text: 'ValueScan.ai',
          fontSize: 120,
          lineHeight: 120,
          vertOffset: 0
        }
      ]
    }

    // Set the custom provider
    watermarkApi.value.setContentProvider(customContentProvider)

    // Control the watermark visibility
    watermarkApi.value.visibility().setValue(true)

    // Set the watermark color
    watermarkApi.value.color().setValue(color.value)
  }

  watch(() => appStore.isDark, isDark => {
    watermarkApi.value?.color()?.setValue(color.value)
  })

  return { createWatermark }
}
