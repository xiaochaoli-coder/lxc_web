<script lang="ts" setup>
import { watchDebounced } from '@vueuse/core'
import dayjs from 'dayjs'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useAppStore } from '@/stores/app'
import { analytics, getTrackApiUrl } from '@/utils/analytics'

type RefreshFn = () => string | number | Promise<string | number>

interface Props {
  refreshFn?: RefreshFn | null
  auto?: boolean
  trackApi?: ((...args: Array<any>) => any) | null
  persist?: boolean | string
}

const props = withDefaults(defineProps<Props>(), {
  refreshFn: null,
  persist: true
})

const emit = defineEmits<{
  reload: []
}>()

const { autoRefresh } = useAutoRefresh(props.persist)

const appStore = useAppStore()

const updateTime = ref<string | number>(0)
const loading = ref(false)
const spinning = ref(false)

async function getUpdateTime() {
  const res = props.refreshFn!()
  if (res instanceof Promise) {
    return await res
  } else {
    return res
  }
}

async function refresh(animation = false) {
  try {
    loading.value = true
    if (animation) {
      spinning.value = true
      const interval = setInterval(() => {
        if (loading.value) return
        spinning.value = false
        clearInterval(interval)
      }, 500)
    }
    updateTime.value = await getUpdateTime()
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

function handleRefresh() {
  if (loading.value || spinning.value) return
  trackReload()
  emit('reload')
  refresh(true)
}

const auto = defineModel<boolean>({
  default: false
})

if (props.persist) auto.value = autoRefresh.value

let timer: NodeJS.Timeout

async function checkUpdate() {
  const res = await getUpdateTime()
  if (res === updateTime.value) return
  updateTime.value = res
  emit('reload')
}

watchDebounced(auto, value => {
  const isAutoEnabled = Boolean(value)
  if (props.persist) autoRefresh.value = isAutoEnabled
  if (isAutoEnabled) {
    checkUpdate()
    timer = setInterval(() => {
      checkUpdate()
    }, 60 * 1000)
  } else {
    if (timer) {
      clearInterval(timer)
    }
  }
}, { debounce: 500, immediate: true })

function onAutoChange({ value }: { value: boolean }) {
  trackAutoReload(value)
}

function trackReload() {
  if (!props.trackApi) return
  const api = getTrackApiUrl(props.trackApi)
  if (!api) return
  analytics.track('table_manually_reload', {
    url: location.href,
    url_path: location.pathname,
    api
  })
}

function trackAutoReload(value: boolean) {
  if (!props.trackApi) return
  const api = getTrackApiUrl(props.trackApi)
  if (!api) return
  analytics.track('table_auto_reload', {
    url: location.href,
    url_path: location.pathname,
    action: value ? '开启' : '关闭',
    api
  })
}

defineExpose({
  refresh
})
</script>

<template>
  <view class="update-time w-full">
    <view class="flex flex-items-center text-caption-2 color-text-500">
      <!-- <view>{{ $t('common.updateTime') }}</view>
      <view class="mx-1em">
        |
      </view> -->
      <SkeletonText v-if="loading" style="width: 184rpx;" font="text-caption-2" />
      <view v-else-if="updateTime">
        {{ dayjs(new Date(Number(updateTime))).format('YYYY/MM/DD HH:mm') }}
      </view>
      <view v-else>
        ----/--/-- --:--
      </view>
    </view>
    <view v-if="props.refreshFn || props.auto" class="actions">
      <!--      <SvgIcon -->
      <!--        v-if="props.refreshFn" -->
      <!--        class="cursor-pointer" -->
      <!--        icon="LineArrowSynchronize2" -->
      <!--        :color="appStore.semanticColor.icon['400']" -->
      <!--        size="32" -->
      <!--        :spin="spinning" -->
      <!--        @click="handleRefresh" -->
      <!--      /> -->
      <view v-if="props.auto" class="switch-wrapper">
        <wd-switch v-model="auto" size="32rpx" @change="onAutoChange" />
        <view class="switch-icon" :class="auto && 'is-active'">
          <view v-if="auto" class="switch-icon__content">
            <SvgIcon
              :color="appStore.semanticColor.icon['brand-1']"
              icon="LineArrowSynchronize2"
              size="20"
              spin
            />
            <SvgIcon
              :color="appStore.semanticColor.icon['brand-1']"
              class="switch-icon__overlay"
              icon="LineArrowSynchronizeAuto"
              size="20"
            />
          </view>
          <SvgIcon
            v-else
            :color="appStore.semanticColor.icon['300']"
            :fixed-color="false"
            icon="LineArrowSynchronizeAuto1"
            size="20"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.update-time {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.switch-wrapper {
  position: relative;
  height: 32rpx;
  font-size: var(--wot-switch-size, 28px);
  transition: all 0.3s;
  --wot-switch-size: 32rpx;
  display: flex;
  align-items: center;
}

.switch-icon {
  position: absolute;
  top: 50%;
  left: var(--wot-switch-top-bottom-padding, 2px);
  width: 1em;
  height: 1em;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transform: translateY(-50%);
  transition: left var(--wot-switch-transition-duration, 0.3s) ease;
  z-index: 1;

  &.is-active {
    left: calc(100% - 1em - var(--wot-switch-top-bottom-padding, 2px));
  }
}

.switch-icon__content {
  width: 20rpx;
  height: 20rpx;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.switch-icon__overlay {
  position: absolute;
}
</style>
