import type { EntityId, IChartingLibraryWidget, StudyEventType } from '../../../../public/charting_library'
import { StorageKeyType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { VLocalStorage } from '@/utils/storage'
import { postTvChartStudyUpdate } from '@/views/appTvChart/bridge/post'

export function useStudies(widget: globalThis.ShallowRef<IChartingLibraryWidget | undefined>) {
  // 只用于判断是否存在指标，不用于恢复指标，指标缓存随图表整体配置一起保存和恢复
  const studyTemplateCount = VLocalStorage.get(StorageKeyType.TV_STUDY_TEMPLATE_COUNT) || 1

  const isPageUnloading = shallowRef(false)
  const appStore = useAppStore()

  function markUnload() {
    isPageUnloading.value = true
  }

  function updateStudyCount() {
    const activeChart = widget.value!.activeChart()
    const studyTemplate = activeChart.createStudyTemplate({}) as any
    VLocalStorage.set(StorageKeyType.TV_STUDY_TEMPLATE_COUNT, studyTemplate.panes.length)
    console.log('更新缓存指标数量', VLocalStorage.get(StorageKeyType.TV_STUDY_TEMPLATE_COUNT))
  }

  async function initVolumeStudy() {
    const chart = widget.value!.activeChart()
    const studyId = await chart.createStudy('Volume', false) as EntityId
    updateStudyCount()
  }

  // 初始化默认指标和指标事件监听(主要是更新指标数据用于app动态调整高度)
  async function restoreStudies() {
    console.log('当前指标数量', studyTemplateCount)
    // 当前没有添加其他指标时，默认添加一个成交量的指标
    if (!VLocalStorage.get(StorageKeyType.LOCAL_CHART_KEY) && Number(studyTemplateCount) === 1) {
      initVolumeStudy()
    }

    // 监听指标事件
    widget.value!.subscribe('study_event', (entityId: EntityId, studyEventType: StudyEventType) => {
      console.log('指标事件', entityId, studyEventType)

      if (studyEventType === 'create') {
        onCreate(entityId)
      } else if (studyEventType === 'remove') {
        onRemove(entityId)
      }
    })
  }

  function onCreate(entityId: EntityId) {
    const activeChart = widget.value!.activeChart()

    const allStudies = activeChart.getAllStudies()

    const volumeStudy = allStudies.find(item => item.name === 'Volume' && item.id === entityId)
    // 如果新创建的 Volume 指标在主图上，则删除它并重新创建一个在副图上的 Volume 指标
    if (volumeStudy && activeChart.getStudyById(volumeStudy.id).paneIndex() === 0) {
      activeChart.removeEntity(volumeStudy.id)
      activeChart.createStudy('Volume', false)
      return
    }

    updateStudyCount()
    postTvChartStudyUpdate(VLocalStorage.get(StorageKeyType.TV_STUDY_TEMPLATE_COUNT))
  }

  function onRemove(entityId: EntityId) {
    if (isPageUnloading.value) return
    updateStudyCount()
    postTvChartStudyUpdate(VLocalStorage.get(StorageKeyType.TV_STUDY_TEMPLATE_COUNT))
  }

  window.addEventListener('beforeunload', markUnload)

  onBeforeUnmount(() => {
    markUnload()
  })

  onUnmounted(() => {
    window.removeEventListener('beforeunload', markUnload)
  })

  return { restoreStudies }
}
