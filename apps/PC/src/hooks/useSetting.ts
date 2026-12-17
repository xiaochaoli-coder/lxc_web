import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

export interface SettingData {
  vsTokenId: string
  symbol?: string
  icon?: string
}

const settingEventBusKey: EventBusKey<SettingData> = Symbol('setting')

export function useSetting() {
  const settingBus = useEventBus(settingEventBusKey)

  function onSetting(callback: (data?: SettingData) => void) {
    settingBus.on(callback)
  }

  function setting(data?: SettingData) {
    settingBus.emit(data)
  }

  return {
    onSetting,
    setting
  }
}
