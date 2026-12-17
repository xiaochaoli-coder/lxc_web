import type {
  ChartData,
  ChartMetaInfo,
  ChartTemplate,
  ChartTemplateContent,
  IExternalSaveLoadAdapter,
  LineToolsAndGroupsLoadRequestContext,
  LineToolsAndGroupsLoadRequestType,
  LineToolsAndGroupsState,
  LineToolState,
  StudyTemplateData,
  StudyTemplateMetaInfo
} from '../../../public/charting_library/charting_library'
import { StorageKeyType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { VLocalStorage } from '@/utils/storage'
import { postTvChartCacheSetting } from '@/views/appTvChart/bridge/post'

const appStore = useAppStore()
/**
 * TradingView Save/Load Adapter
 * 官方文档: https://www.tradingview.com/charting-library-docs/latest/saving_loading/
 *
 */
class SaveLoadAdapter implements IExternalSaveLoadAdapter {
  // localStorage keys
  private readonly KEY_LINE_TOOLS = 'tv_line_tools'

  static readonly LOCAL_CHART_KEY = StorageKeyType.LOCAL_CHART_KEY

  constructor() {
    console.log('🔧 [SaveLoadAdapter] 实例已创建')
    console.log('🔑 localStorage key:', this.KEY_LINE_TOOLS)
  }

  _genId(prefix = ''): string {
    const id = Math.random().toString(36).slice(2, 10)
    return prefix ? `${prefix}-${id}` : id
  }

  // ============ 图表管理（空实现）============
  async getAllCharts(): Promise<ChartMetaInfo[]> {
    const localChart = VLocalStorage.get(SaveLoadAdapter.LOCAL_CHART_KEY) as ChartMetaInfo[]
    return Promise.resolve(localChart ?? [])
  }

  async removeChart(_id: string | number): Promise<void> {
    // 空实现
    return Promise.resolve()
  }

  async saveChart(chartData: ChartData): Promise<string | number> {
    const chart = []
    const chartId = chartData.id || this._genId('local_chart')
    chart.push({
      ...chartData,
      id: chartId,
      timestamp: Math.round(Date.now() / 1000),
      name: SaveLoadAdapter.LOCAL_CHART_KEY
    })
    VLocalStorage.set(SaveLoadAdapter.LOCAL_CHART_KEY, chart)
    if (appStore.isRunInApp) {
      console.log('当前运行在app上，同步缓存设置数据')
      postTvChartCacheSetting(chart)
    }
    return Promise.resolve(chartId)
  }

  async getChartContent(_chartId: string | number): Promise<string> {
    const localChart = VLocalStorage.get(SaveLoadAdapter.LOCAL_CHART_KEY) as ChartData[]
    for (let i = 0; i < localChart.length; i++) {
      if (localChart[i].name === SaveLoadAdapter.LOCAL_CHART_KEY) {
        const chart = JSON.parse(localChart[i].content)
        return Promise.resolve(localChart[i].content)
      }
    }
    return Promise.reject(new Error('chart not found'))
  }

  // ============ 指标模板管理（空实现）============
  async getAllStudyTemplates(): Promise<StudyTemplateMetaInfo[]> {
    return []
  }

  async removeStudyTemplate(_info: StudyTemplateMetaInfo): Promise<void> {
    // 空实现
  }

  async saveStudyTemplate(_data: StudyTemplateData): Promise<void> {
    // 空实现
  }

  async getStudyTemplateContent(_info: StudyTemplateMetaInfo): Promise<string> {
    return ''
  }

  // ============ 绘图模板管理（空实现）============
  async getDrawingTemplates(_toolName: string): Promise<string[]> {
    return []
  }

  async loadDrawingTemplate(_toolName: string, _templateName: string): Promise<string> {
    return ''
  }

  async removeDrawingTemplate(_toolName: string, _templateName: string): Promise<void> {
    // 空实现
  }

  async saveDrawingTemplate(_toolName: string, _templateName: string, _content: string): Promise<void> {
    // 空实现
  }

  // ============ 图表模板管理（空实现）============
  async getChartTemplateContent(_templateName: string): Promise<ChartTemplate> {
    return { content: '' as any }
  }

  async getAllChartTemplates(): Promise<string[]> {
    return []
  }

  async saveChartTemplate(_newName: string, _content: ChartTemplateContent): Promise<void> {
    // 空实现
  }

  async removeChartTemplate(_templateName: string): Promise<void> {
    // 空实现
  }

  // ============ 绘图工具状态管理 ============
  /**
   * 保存绘图工具和分组状态
   *
   * @param _layoutId 布局 ID（未使用）
   * @param chartId 图表 ID，这里使用 symbol 作为唯一标识
   * @param state 绘图工具状态
   */
  async saveLineToolsAndGroups(
    _layoutId: string | undefined,
    chartId: string | number,
    state: LineToolsAndGroupsState
  ): Promise<void> {
    console.log('🎨 [SaveLoadAdapter] saveLineToolsAndGroups 被调用')
    return Promise.resolve()
  }

  /**
   * 加载绘图工具和分组状态
   *
   * @param layoutId 布局 ID（未使用）
   * @param chartId 图表 ID，这里使用 symbol 作为唯一标识
   * @param requestType 请求类型（未使用）
   * @param requestContext 请求上下文（未使用）
   * @returns 绘图工具状态或 null
   */
  async loadLineToolsAndGroups(
    layoutId: string | undefined,
    chartId: string | number,
    requestType: LineToolsAndGroupsLoadRequestType,
    requestContext: LineToolsAndGroupsLoadRequestContext
  ): Promise<Partial<LineToolsAndGroupsState> | null> {
    try {
      const symbol = requestContext.symbol
      if (!symbol) return null

      const drawings = JSON.parse(localStorage.getItem(StorageKeyType.TV_DRAWINGS) || '[]')

      const index = drawings.findIndex((item: any) => item.symbol === symbol)
      if (index === -1) return null

      const res = drawings[index].sources.reduce((state: Partial<LineToolsAndGroupsState>, item: LineToolState) => {
        state.sources?.set(item.id, item)
        return state
      }, { sources: new Map() })

      return res
    } catch (error) {
      console.error('加载绘图失败:', error)
      return null
    }
  }
}

export default SaveLoadAdapter
