<script setup lang="ts">
definePage({
  layout: false
})
const isFullscreen = ref<boolean>(false)
uni.onWindowResize((res: any) => {
  if (res.size.windowWidth > res.size.windowHeight) {
    // console.log('当前为横屏状态1')
    isFullscreen.value = true
  } else {
    // console.log('当前为竖屏状态2')
    isFullscreen.value = false
  }
})
onBackPress(() => {
  // console.log('页面返回切换回竖屏')
  plus.screen.lockOrientation('portrait-primary')
  return false
})
onHide(() => {
  // console.log('页面隐藏切换回竖屏')
  plus.screen.lockOrientation('portrait-primary')
})
const { top: safeTop, bottom: safeBottom } = uni.getWindowInfo().safeAreaInsets
</script>

<script lang="ts">
import { StorageKeyType } from '@valulu/enums'
import { VUniStorage } from '@/utils/storage'
import { showUpgradeDialog, showLoginDialog, getStateHandler } from '@/utils/alova'
import { useWotToast } from '@/hooks/useWotMessage'
import { useUserStore } from '@/stores/user'
const SEND_EVENT_TYPE = {
  INIT_INFO: 'tv_chart_init_info',
  INJECT_TOKEN: 'inject_token',
  COIN_KEYWORD: 'coin_keyword',
  LOGIN_STATUS: 'login_status'
}
export default {
  props: {
    keyword: {
      type: Number,
      required: true
    }
  },
  data: () => ({
    // 加载耗时分析：记录各阶段时间戳
    _loadTiming: {
      componentCreated: 0,
      iframeReady: 0,
      initInfoSent: 0,
      chartLoaded: 0
    },
    messageData: {
      eventType: '',
      targetUrl: import.meta.env.VITE_WEB_URL,
      ts: 0,
      // 权限相关
      permission: {},
      // 币种keyword
      coinKeyword: {},
      // 语言
      locale: {},
      // 主题
      theme: {},
      loginStatus: {},
      drawings: {},
      setting: {},
      resolution: {},
      lineRange: {},
      trendRange: {},
      selectedLineRange: {},
      selectedTrendRange: {}
    },
    src: '',
    chartIsReady: false,
    chartStudyCount: 0,
  }),
  created() {
    const t0 = Date.now()
    this._loadTiming.componentCreated = t0
    console.log('[TvChart 耗时] T0 组件 created、iframe src 即将赋值')
    this.src = import.meta.env.VITE_WEB_URL + '/appTvChart'
    console.log('[TvChart 耗时] iframe src 已赋值:', this.src, '| 距 T0:', Date.now() - t0, 'ms')
  },
  mounted() {
    console.log('[TvChart 耗时] 组件 mounted，iframe DOM 已挂载、开始发起请求')
  },
  computed: {
    isLogin() {
      return useUserStore().isLogin
    }
  },
  methods: {
    initMessage() {
      // console.log('app-pc initMessage called', this.keyword)
      // 初始化数据
      this.messageData.permission = {
        eventType: SEND_EVENT_TYPE.INJECT_TOKEN,
        token: VUniStorage.get(StorageKeyType.ACCOUNT_TOKEN),
        refreshToken: VUniStorage.get(StorageKeyType.REFRESH_TOKEN),
        ticket: VUniStorage.get(StorageKeyType.TICKET)
      }
      // console.log('coinKeyword keyword:', this.keyword)
      this.messageData.coinKeyword = {
        eventType: SEND_EVENT_TYPE.COIN_KEYWORD,
        keyword: this.keyword
      }
      this.messageData.locale = {
        eventType: 'locale',
        locale: VUniStorage.get(StorageKeyType.LOCALE)
      }
      this.messageData.theme = {
        eventType: 'theme',
        theme: VUniStorage.get(StorageKeyType.THEME)
      }
      this.messageData.drawings = {
        eventType: 'drawing',
        drawings: VUniStorage.get(StorageKeyType.TV_DRAWINGS)
      }
      this.messageData.setting = {
        eventType: 'setting',
        setting: VUniStorage.get(StorageKeyType.LOCAL_CHART_KEY)
      }
      this.messageData.resolution = {
        eventType: 'resolution',
        resolution: VUniStorage.get(StorageKeyType.TV_RESOLUTION)
      }
      this.messageData.lineRange = {
        eventType: 'lineRange',
        lineRange: VUniStorage.get(StorageKeyType.TV_LINE_RANGE)
      }
      this.messageData.trendRange = {
        eventType: 'trendRange',
        trendRange: VUniStorage.get(StorageKeyType.TV_TREND_RANGE)
      }
      this.messageData.selectedLineRange = {
        eventType: 'selectedLineRange',
        selectedLineRange: VUniStorage.get(StorageKeyType.TV_LINE_RANGE_SELECTED)
      }
      this.messageData.selectedTrendRange = {
        eventType: 'selectedTrendRange',
        selectedTrendRange: VUniStorage.get(StorageKeyType.TV_TREND_RANGE_SELECTED)
      }
    },
    sendInitInfo() {
      const t2Start = Date.now()
      this.initMessage()
      const t2AfterInit = Date.now()
      console.log('[TvChart 耗时] initMessage 完成 | 耗时:', t2AfterInit - t2Start, 'ms')
      // 修改data触发发送权限信息给子页
      this.messageData.ts = Date.now()
      this.messageData.eventType = SEND_EVENT_TYPE.INIT_INFO
      this._loadTiming.initInfoSent = Date.now()
      console.log('[TvChart 耗时] T2 sendInitInfo 已触发（将触发 renderjs sendMessage）| 距 T1:', this._loadTiming.initInfoSent - this._loadTiming.iframeReady, 'ms')
    },
    // 工具
    safeJsonParse(payload: any) {
      try {
        if (payload == null) return undefined
        if (typeof payload === 'string') return JSON.parse(payload)
        return payload
      } catch (e) {
        // console.warn('JSON 解析失败:', payload, e)
        return undefined
      }
    },
    takeFirst<T = any>(val: any): T | undefined {
      if (Array.isArray(val)) return val[0]
      return val
    },
    // 业务方法
    handleFullScreen(isFull?: boolean) {
      if (typeof isFull !== 'boolean') return
      plus.screen.unlockOrientation()
      if (isFull) {
        // console.log('切换到横屏')
        plus.screen.lockOrientation('landscape-primary')
      } else {
        // console.log('切换到竖屏')
        plus.screen.lockOrientation('portrait-primary')
      }
    },
    applyStudyUpdate(studyCount: any) {
      if (!studyCount) return
      VUniStorage.set(StorageKeyType.TV_STUDY_TEMPLATE_COUNT, studyCount)
      this.updateChartStudyCount()
    },
    applyDrawingUpdate(drawings: any) {
      if (!drawings) return
      // console.log('app--设置绘图缓存')
      VUniStorage.set(StorageKeyType.TV_DRAWINGS, drawings)
    },
    applySettingUpdate(setting: any) {
      if (!setting) return
      // console.log('app--设置用户设置缓存')
      VUniStorage.set(StorageKeyType.LOCAL_CHART_KEY, setting)
    },
    applyResolutionUpdate(resolution: any) {
      if (!resolution) return
      // console.log('app--设置时间间隔缓存')
      VUniStorage.set(StorageKeyType.TV_RESOLUTION, resolution)
    },
    applyLineRangeUpdate(lineRange: any) {
      // console.log('app--设置主力压力缓存')
      VUniStorage.set(StorageKeyType.TV_LINE_RANGE, lineRange)
    },
    applyTrendRangeUpdate(trendRange: any) {
      // console.log('app--设置主力行为缓存')
      VUniStorage.set(StorageKeyType.TV_TREND_RANGE, trendRange)
    },
    applySelectedLineRangeUpdate(selectedLineRange: any) {
      // console.log('app--设置主力压力缓存')
      VUniStorage.set(StorageKeyType.TV_LINE_RANGE_SELECTED, selectedLineRange)
    },
    applySelectedTrendRangeUpdate(selectedTrendRange: any) {
      // console.log('app--设置主力行为缓存')
      VUniStorage.set(StorageKeyType.TV_TREND_RANGE_SELECTED, selectedTrendRange)
    },
    showHttpError(httpRes?: { content?: string }) {
      if (!httpRes) return
      const toast = useWotToast()
      toast.error({
        msg: httpRes.content || '请求错误',
        direction: 'vertical'
      })
    },
    handleHttpThrow(httpRes?: { code?: number; stateMsg?: string }) {
      if (!httpRes) return
      const handler = getStateHandler(httpRes.code as number, httpRes.stateMsg)
      if (handler) {
        handler()
      } else {
        const toast = useWotToast()
        toast.error({
          msg: httpRes.stateMsg || '服务异常',
          direction: 'vertical'
        })
      }
    },

    // 事件处理
    handleIframeMessage(rawData: any) {
      const event = this.safeJsonParse(rawData)
      if (!event || !event.eventType) {
        // console.warn('收到无效事件:', rawData)
        return
      }
      // 解析参数
      const parsedData = this.safeJsonParse(event.data)
      const arg = this.takeFirst(parsedData)

      const handlers: Record<string, () => void> = {
        tv_chart_ready: () => {
          const t1 = Date.now()
          this._loadTiming.iframeReady = t1
          const fromCreated = t1 - this._loadTiming.componentCreated
          console.log('[TvChart 耗时] T1 收到 tv_chart_ready（iframe 页面已加载并初始化）| 距 T0:', fromCreated, 'ms ⬅️ iframe 加载+子页初始化耗时')
          this.sendInitInfo()
          this.updateChartStudyCount()
        },
        switch_full_screen: () => {
          const isFull = Array.isArray(parsedData) ? !!parsedData[0] : !!arg
          // console.log('子页切换全屏:', isFull)
          this.handleFullScreen(isFull)
        },
        select_no_permission: () => {
          // console.log('无权限选择时间范围:', event)
          if (!this.isLogin) {
            showLoginDialog()
            return
          }
          showUpgradeDialog('')
        },
        tv_chart_loaded: () => {
          const t3 = Date.now()
          this._loadTiming.chartLoaded = t3
          const fromCreated = t3 - this._loadTiming.componentCreated
          const fromReady = t3 - this._loadTiming.iframeReady
          const fromInitSent = t3 - this._loadTiming.initInfoSent
          console.log('[TvChart 耗时] T3 收到 tv_chart_loaded（K线图渲染完成）| 距 T0 总耗时:', fromCreated, 'ms ⬅️ 端到端总时长')
          console.log('[TvChart 耗时] T3 距 T1（收到 init 后子页渲染 K 线）:', fromReady, 'ms')
          console.log('[TvChart 耗时] T3 距 init 发送后:', fromInitSent, 'ms')
          this.chartIsReady = true
        },
        tv_chart_study_update: () => {
          // console.log('指标更新:', arg)
          this.applyStudyUpdate(arg)
        },
        tv_chart_cache_drawing: () => {
          // console.log('pc-to-app--绘图缓存更新:')
          this.applyDrawingUpdate(arg)
        },
        tv_chart_cache_setting: () => {
          // console.log('pc-to-app--用户设置缓存更新:')
          this.applySettingUpdate(arg)
        },
        tv_chart_cache_resolution: () => {
          // console.log('pc-to-app--时间间隔缓存更新:')
          this.applyResolutionUpdate(arg)
        },
        tv_chart_cache_line_range: () => {
          // console.log('pc-to-app--主力压力缓存更新:')
          this.applyLineRangeUpdate(arg)
        },
        tv_chart_cache_trend_range: () => {
          // console.log('pc-to-app--主力行为缓存更新:')
          this.applyTrendRangeUpdate(arg)
        },
        tv_chart_cache_selected_line_range: () => {
          // console.log('pc-to-app--主力压力缓存更新:')
          this.applySelectedLineRangeUpdate(arg)
        },
        tv_chart_cache_selected_trend_range: () => {
          // console.log('pc-to-app--主力行为缓存更新:')
          this.applySelectedTrendRangeUpdate(arg)
        },
        http_res_error: () => {
          // console.log('HTTP 返回错误:', arg)
          this.showHttpError(arg)
        },
        http_res_throw: () => {
          // console.log('HTTP 异常:', arg)
          this.handleHttpThrow(arg)
        },
        tv_chart_real_time_price: () => {
          // 这里可以处理来自子页的实时价格
          this.$emit('update', arg)
        }
      }

      const handler = handlers[event.eventType]
      if (handler) {
        handler()
      } else {
        // console.warn('未处理的事件类型:', event.eventType)
      }
    },
    updateChartStudyCount() {
      // 根据当前添加的指标动态调整iframe高度
      const studyCount = VUniStorage.get(StorageKeyType.TV_STUDY_TEMPLATE_COUNT)
      this.chartStudyCount = Number(studyCount) - 1
      // console.log('当前chartStudyCount:', this.chartStudyCount)
    }
  },
  watch: {
    isLogin(newVal) {
      // console.log('isLogin changed:', newVal)
      if (!newVal) {
        // 用户登出后，同步iframe清空token
        this.messageData.eventType = SEND_EVENT_TYPE.LOGIN_STATUS
        this.messageData.loginStatus = {
          eventType: SEND_EVENT_TYPE.LOGIN_STATUS,
          isLogin: false
        }
      }
    }
  },
  beforeUnmount() {
    // console.log('app-pc beforeUnmount called')
    this.src = ''
  }
}
</script>

<script module="renderScript" lang="renderjs">
export default {
  mounted() {
    window.addEventListener('message', this.onMessage)
  },
  beforeUnmount() {
    window.removeEventListener('message', this.onMessage)
  },
  methods: {
    onMessage(event) {
      // console.log('renderjs: 收到消息', event.origin, event.data)
      if (event && event.data) {
        this.$ownerInstance.callMethod('handleIframeMessage', event.data)
      }
    },
    async sendMessage(message) {
      if (!message || !message.eventType) return
      const tSendStart = Date.now()
      console.log('[TvChart 耗时] T2a renderjs sendMessage 开始 | 即将进入 200ms 固定延时')
      await new Promise(resolve => setTimeout(resolve, 200)) // 延时200ms，确保iframe已加载完成
      const tAfterDelay = Date.now()
      console.log('[TvChart 耗时] T2b 200ms 延时结束 | 实际耗时:', tAfterDelay - tSendStart, 'ms')
      const iframe = document.getElementById('tv-chart-iframe')
      console.log('[TvChart 耗时] 查找 iframe 元素:', iframe ? '已找到' : '未找到')
      if (iframe && iframe.contentWindow) {
        if (message.eventType === 'tv_chart_init_info') {
          iframe.contentWindow.postMessage(message, message.targetUrl)
          console.log('[TvChart 耗时] T2c postMessage(tv_chart_init_info) 已发送 | 距 sendMessage 开始:', Date.now() - tSendStart, 'ms')
        }
        if (message.eventType === 'login_status') {
          iframe.contentWindow.postMessage(message.loginStatus, message.targetUrl)
        }
      } else {
        // console.error('[TvChart 耗时] 未找到 iframe 元素，无法发送消息')
      }
    },
  }
}
</script>

<template>
  <view
    class="web-view"
    :class="{ 'is-full': isFullscreen, 'web-view-h-1': chartStudyCount === 1, 'web-view-h-2': chartStudyCount >= 2 }"
    :style="isFullscreen ? { paddingLeft: `${safeTop}px`, paddingRight: `${safeBottom}px`, paddingTop: '25rpx' } : void 0"
    :msg="messageData"
    :change:msg="renderScript.sendMessage"
  >
    <view v-if="!chartIsReady" class="loading-container">
      <wd-loading />
    </view>
    <iframe
      v-if="src"
      id="tv-chart-iframe"
      :src="src"
      class="iframe-content"
    />
  </view>
</template>

<style scoped lang="less">
.web-view {
  height: 720rpx;
  position: relative;
  .loading-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: var(--v-bg-000);
  }
  &.web-view-h-1 {
    height: 770rpx;
  }
  &.web-view-h-2 {
    height: 820rpx;
  }
  &.is-full {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    z-index: 9999;
    background-color: var(--v-bg-000);
  }
  .iframe-content {
    width: 100%;
    height: 100%;
    border: none;
    display: block;
  }

  .send-button {
    position: absolute;
    bottom: 0px;
  }
}
</style>
