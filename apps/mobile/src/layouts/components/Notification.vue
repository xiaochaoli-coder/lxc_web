<script setup lang="ts">
import alertTemplate from '@valulu/alert-template'
import { api_aiMessagePage } from '@valulu/api/account'
import { MessageType as MessageTypeEnum, UserRole } from '@valulu/enums'
import { useQueue } from '@wot-ui/ui'
import { usePagination } from 'alova/client'
import { Message, MessageType, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon/index.vue'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TrackingTimeTag from '@/components/TrackingTimeTag'
import VIPMask from '@/components/VIPMask'
import ConfigProvider from '@/layouts/components/ConfigProvider.vue'
import UpgradeVIPTip from '@/pages/home/components/Alerts/UpgradeVIPTip.vue'
import { useAppStore } from '@/stores/app'
import { useNotificationStore } from '@/stores/notification'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { rpx2px } from '@/utils/mobile'
import { isApp } from '@/utils/platform'

const notificationStore = useNotificationStore()

const { closeOutside } = useQueue()

const show = ref(false)

const messageType = ref(MessageTypeEnum.ALL)

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_aiMessagePage({
  page,
  pageSize,
  messageType: messageType.value || void 0
}), {
  immediate: false,
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list,
  middleware: async (context, next) => {
    const res = await next()
    const list = res.list.filter(v => {
      const data = JSON.parse(v.content)
      if (v.type === 100) {
        return alertTemplate.riskMessageTemplateMap.has(data.predictType)
      } else {
        return alertTemplate.alertMessageTemplateMap.has(data.messageType)
      }
    })
    return {
      ...res,
      list,
      total: res.list.length === list.length ? res.total : 0 // 出现了需要兼容的数据，不再加载
    }
  }
})

function open() {
  closeOutside()
  messageType.value = MessageTypeEnum.ALL
  show.value = true
  loading.value = true
  // 提前 loading 优化动画
  // onReload()
}

function close() {
  show.value = false
}

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onReload() {
  paginationRef.value?.reload()
}

watch(() => notificationStore.dirty, value => {
  if (!value) return
  if (!paginationRef.value) return
  if (show.value) {
    paginationRef.value.addDataFromTop(notificationStore.getCacheNewData())
    notificationStore.read()
  }
})

function onAfterEnter() {
  onReload()
  notificationStore.read()
}

function onAfterLeave() {
  paginationRef.value?.clear()
}

const pickerColumns = computed(() => [
  { label: $t('common.all'), value: MessageTypeEnum.ALL },
  { label: $t('route.Long'), value: MessageTypeEnum.LONG },
  { label: $t('route.Short'), value: MessageTypeEnum.SHORT },
  { label: $t('route.LongInflowAlert'), value: MessageTypeEnum.LONG_INFLOW_ALERT }
])

const pickerLabel = computed(() => {
  const { label } = pickerColumns.value.find(v => v.value === messageType.value) || {}
  return label
})

const route = useRoute()

const { statusBarHeight } = uni.getSystemInfoSync()
const { safeAreaInsets } = uni.getWindowInfo()
const FAB_SIDE_GAP = 16
/** 与样式中 `.notification-fab__btn` 尺寸一致 */
const FAB_SIZE = rpx2px(92)
const HOME_RANGE_BOTTOM = 140
const HOME_INITIAL_BOTTOM = 320
const SAFE_AREA_OFFSET_MULTIPLE = 2
const appStore = useAppStore()
const userStore = useUserStore()

const bottomMap = new Map<string, number>()
bottomMap.set('/pages/home/index', rpx2px(HOME_RANGE_BOTTOM + (SAFE_AREA_OFFSET_MULTIPLE * safeAreaInsets.bottom)))
bottomMap.set('/pages/withdraw/index', rpx2px(232 + (SAFE_AREA_OFFSET_MULTIPLE * safeAreaInsets.bottom)))

const initialBottomMap = new Map<string, number>()
initialBottomMap.set('/pages/home/index', rpx2px(HOME_INITIAL_BOTTOM + (SAFE_AREA_OFFSET_MULTIPLE * safeAreaInsets.bottom)))

const fabPosition = ref({
  top: 0,
  left: 0
})

const isFullscreen = ref<boolean>(false)
const attractTransition = ref(false)
const shouldIgnoreClick = ref(false)
const touchOffset = reactive({ x: 0, y: 0 })
const fabBounding = reactive({
  minTop: 0,
  minLeft: FAB_SIDE_GAP,
  maxTop: 0,
  maxLeft: 0
})

const fabStyle = computed(() => ({
  top: `${fabPosition.value.top}px`,
  left: `${fabPosition.value.left}px`,
  transition: attractTransition.value ? 'all ease 0.3s' : 'none'
}))

function normalizeRoutePath(path?: string) {
  if (!path) return ''
  return path.startsWith('/') ? path : `/${path}`
}

function getRouteBottom(map: Map<string, number>) {
  const path = normalizeRoutePath(route.path)
  if (!path) return void 0
  return map.get(path)
}

function updateFabBounding() {
  const { windowWidth, windowHeight } = uni.getSystemInfoSync()
  const bottom = getRouteBottom(bottomMap) ?? FAB_SIDE_GAP
  fabBounding.minTop = (statusBarHeight || 0) + FAB_SIDE_GAP
  fabBounding.minLeft = FAB_SIDE_GAP
  fabBounding.maxLeft = Math.max(FAB_SIDE_GAP, windowWidth - FAB_SIZE - FAB_SIDE_GAP)
  fabBounding.maxTop = Math.max(fabBounding.minTop, windowHeight - FAB_SIZE - bottom)
}

function resetFabPosition() {
  const { windowWidth, windowHeight } = uni.getSystemInfoSync()
  // 冷启动首帧窗宽偶发为 0，算出来的 left 会落到屏外
  if (!windowWidth || !windowHeight) return
  const initialBottom = getRouteBottom(initialBottomMap) ?? getRouteBottom(bottomMap) ?? FAB_SIDE_GAP
  const initialTop = windowHeight - FAB_SIZE - initialBottom
  updateFabBounding()
  fabPosition.value = {
    top: Math.min(Math.max(initialTop, fabBounding.minTop), fabBounding.maxTop),
    left: fabBounding.maxLeft
  }
}

function onFabTouchStart(event: TouchEvent) {
  const touch = event.touches[0]
  touchOffset.x = touch.clientX - fabPosition.value.left
  touchOffset.y = touch.clientY - fabPosition.value.top
  attractTransition.value = false
  shouldIgnoreClick.value = false
}

function onFabTouchMove(event: TouchEvent) {
  const touch = event.touches[0]
  const left = touch.clientX - touchOffset.x
  const top = touch.clientY - touchOffset.y
  shouldIgnoreClick.value = true
  fabPosition.value = {
    top: Math.min(Math.max(top, fabBounding.minTop), fabBounding.maxTop),
    left: Math.min(Math.max(left, fabBounding.minLeft), fabBounding.maxLeft)
  }
}

function onFabTouchEnd() {
  const { windowWidth } = uni.getSystemInfoSync()
  const screenCenterX = windowWidth / 2
  const fabCenterX = fabPosition.value.left + (FAB_SIZE / 2)
  attractTransition.value = true
  fabPosition.value.left = fabCenterX < screenCenterX ? fabBounding.minLeft : fabBounding.maxLeft
}

function onWindowResize(res: any) {
  resetFabPosition()
  if (res.size.windowWidth > res.size.windowHeight) {
    isFullscreen.value = true
  } else {
    isFullscreen.value = false
  }
}

uni.onWindowResize(onWindowResize)

const portalReady = ref(false)
let repositionTimer: ReturnType<typeof setTimeout> | null = null

function scheduleFabReposition() {
  resetFabPosition()
  if (repositionTimer) clearTimeout(repositionTimer)
  // 冷启动后短时再校一次，避开窗尺寸未就绪 / portal 插入干扰
  repositionTimer = setTimeout(() => {
    repositionTimer = null
    resetFabPosition()
  }, 100)
}

onMounted(() => {
  scheduleFabReposition()
  nextTick(() => {
    portalReady.value = true
  })
})

watch(
  () => route.path,
  () => {
    scheduleFabReposition()
  }
)

onUnmounted(() => {
  uni.offWindowResize(onWindowResize)
  if (repositionTimer) {
    clearTimeout(repositionTimer)
    repositionTimer = null
  }
})

function onFabClick() {
  if (shouldIgnoreClick.value) {
    shouldIgnoreClick.value = false
    return
  }
  open()
}

function onSymbolClick() {
  close()
}

const hasVIPMask = computed(() => {
  const notFullPage = data.value.length < pageSize.value
  const notAllData = (page.value - 1) * pageSize.value + data.value.length < total.value
  return notFullPage && notAllData
})

const mockPosition = {
  top: '0',
  left: '0',
  right: '0',
  bottom: '0'
}
</script>

<template>
  <view
    v-show="!isFullscreen && !appStore.communityEntryVisible"
    class="notification-fab"
    :style="fabStyle"
    @click.stop="onFabClick"
    @touchstart="onFabTouchStart"
    @touchmove.stop.prevent="onFabTouchMove"
    @touchend="onFabTouchEnd"
    @touchcancel="onFabTouchEnd"
  >
    <view class="notification-fab__btn">
      <wd-badge :is-dot="notificationStore.dirty" custom-class="notification-fab__badge">
        <SvgIcon
          class="notification-fab__icon"
          icon="SharingData"
          size="48"
          :color="appStore.semanticColor.icon['static-0']"
          :fixed-color="false"
        />
      </wd-badge>
    </view>
  </view>
  <wd-root-portal v-if="portalReady">
    <ConfigProvider>
      <wd-popup
        v-model="show"
        :z-index="100"
        position="bottom"
        @close="close"
        @after-enter="onAfterEnter"
        @after-leave="onAfterLeave"
      >
        <view
          :style="{
            height: isApp ? '72vh' : '72dvh',
          }"
          class="p-32rpx flex flex-col"
        >
          <view class="flex flex-items-center flex-justify-between">
            <view class="text-body-3 color-text-950">
              {{ $t('layout.AITracking') }}
            </view>
            <SvgIcon icon="Delete1" :color="appStore.semanticColor.icon['950']" size="48" @click="close" />
          </view>
          <v-select-popup v-model="messageType" :options="pickerColumns" :z-index="101" @change="onReload">
            <template #activator="{ props: activatorProps }">
              <view class="mt-16rpx picker" v-bind="activatorProps">
                <view class="color-text-950 text-caption-1b">
                  {{ pickerLabel }}
                </view>
                <SvgIcon icon="TaillessLineArrowDown1" size="40" :fixed-color="false" :color="appStore.semanticColor.icon['300']" />
              </view>
            </template>
          </v-select-popup>
          <UpgradeVIPTip v-if="[UserRole.REGULAR, UserRole.VIP].includes(userStore.userRole)" class="mt-32rpx" />
          <view class="mt-32rpx flex-1 overflow-hidden">
            <Pagination
              ref="pagination"
              v-model:page="page"
              v-model:page-size="pageSize"
              :data="data"
              :loading="loading"
              :total
              data-key="id"
              @reload="reload"
            >
              <template #default="{ data: list }">
                <Timeline>
                  <TimelineItem v-for="item in list" :key="item.id">
                    <template #time>
                      <TrackingTimeTag :real-time="item.realTime" :time="item.createTime" />
                    </template>
                    <template #actions>
                      <MessageType :message-type="item.messageType" />
                    </template>
                    <Message
                      class="mt-16rpx"
                      :data="JSON.parse(item.content)"
                      :type="item.type === 100 ? 'risk' : 'alert'"
                      @symbol-click="onSymbolClick"
                    />
                    <Tags
                      class="mt-8rpx mb-32rpx"
                      :data="JSON.parse(item.content)"
                      :type="item.type === 100 ? 'risk' : 'alert'"
                    />
                  </TimelineItem>
                  <VIPMask v-if="hasVIPMask" :position="mockPosition">
                    <TimelineItem v-for="item in 3" :key="item">
                      <template #time>
                        <SkeletonText class="w-96rpx" font="text-body-3b" />
                      </template>
                      <SkeletonText class="mt-16rpx" font="text-caption-1b" />
                      <SkeletonParagraph class="mt-8rpx" font="text-caption-1" row="2" />
                      <SkeletonText class="mt-8rpx mb-32rpx w-280rpx" font="text-caption-1" />
                    </TimelineItem>
                  </VIPMask>
                </Timeline>
              </template>
              <template #loading>
                <Timeline>
                  <TimelineItem v-for="item in 3" :key="item">
                    <template #time>
                      <SkeletonText class="w-96rpx" font="text-body-3b" />
                    </template>
                    <SkeletonText class="mt-16rpx" font="text-caption-1b" />
                    <SkeletonParagraph class="mt-8rpx" font="text-caption-1" row="2" />
                    <SkeletonText class="mt-8rpx mb-32rpx w-280rpx" font="text-caption-1" />
                  </TimelineItem>
                </Timeline>
              </template>
            </Pagination>
          </view>
        </view>
      </wd-popup>
    </ConfigProvider>
  </wd-root-portal>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.notification-fab {
  position: fixed;
  z-index: 99;
  width: 92rpx;
  height: 92rpx;

  &__btn {
    box-sizing: border-box;
    display: flex;
    width: 100%;
    height: 100%;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: var(--v-bg-brand-1);
    box-shadow: 8px 8px 8px -4px rgba(0, 0, 0, 0.08);
  }

  :deep(.notification-fab__badge) {
    display: flex !important;
    align-items: center;
    justify-content: center;
    line-height: 0;
  }

  :deep(.notification-fab__icon) {
    display: block;
    flex-shrink: 0;
    vertical-align: top;
  }
}

.value-scan {
  .picker {
    height: 72rpx;
    padding: 0 24rpx;
    border: 2rpx solid var(--v-border-200);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  :deep(.alert-message) {
    .title {
      color: var(--v-text-700);
      .text-caption-1b();
    }
    .content {
      margin-top: 8rpx;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
