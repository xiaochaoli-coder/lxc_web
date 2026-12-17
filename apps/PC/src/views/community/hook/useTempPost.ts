import type { EventBusKey } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

/** 发帖成功后用于首页临时展示帖子的载荷（触发方传入任意结构，Home 内按字段组装） */
const updateTempPostKey: EventBusKey<any> = Symbol('community-update-temp-post')

export function useTempPost() {
  const bus = useEventBus(updateTempPostKey)

  /** 订阅 `updateTempPost`，返回取消订阅函数 */
  function onUpdateTempPost(callback: (data: any) => void) {
    return bus.on(callback)
  }

  /** 触发 `updateTempPost`，由发帖成功等场景调用并传入 data */
  function emitUpdateTempPost(data: any) {
    bus.emit(data)
  }

  return {
    onUpdateTempPost,
    emitUpdateTempPost
  }
}
