<script lang="ts" setup>
import type { SwitchValue } from 'tdesign-vue-next'
import { watchDebounced } from '@vueuse/core'
import dayjs from 'dayjs'
import { SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAutoRefresh } from '@/hooks/useAutoRefresh.ts'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { analytics } from '@/utils/analytics'
import { getTrackApiUrl } from '@/utils/analytics/alovaTrack'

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
  if (props.persist) autoRefresh.value = value
  if (value) {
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

function onAutoChange(value: SwitchValue) {
  trackAutoReload(Boolean(value))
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
    action: value,
    api
  })
}

defineExpose({
  refresh
})
</script>

<template>
  <div class="update-time">
    <div class="flex flex-items-center text-caption-2 color-text-500">
      <div class="label flex flex-items-center">
        <div>{{ $t('common.updateTime') }}</div>
        <div class="mx-1em">
          |
        </div>
      </div>
      <SkeletonText v-if="loading" font="text-caption-2" style="width: 92px;" />
      <div v-else-if="updateTime">
        {{ dayjs(new Date(Number(updateTime))).format('YYYY/MM/DD HH:mm') }}
      </div>
      <div v-else>
        ----/--/-- --:--
      </div>
    </div>
    <SvgIcon
      v-if="props.refreshFn"
      :color="appStore.semanticColor.icon['400']"
      :spin="spinning"
      class="cursor-pointer"
      icon="LineArrowSynchronize2"
      size="16"
      @click="handleRefresh"
    />
    <t-tooltip :content="auto ? $t('details.autoSwitchOn') : $t('details.autoSwitchOff')">
      <div v-if="props.auto" class="line-height-0 pos-relative">
        <t-switch v-model="auto" @change="onAutoChange" />
        <div :class="auto ? 'on' : 'off'" class="auto">
          <div v-if="auto" class="w-12px h-12px pos-relative flex flex-items-center flex-justify-center">
            <SvgIcon
              v-if="auto"
              :color="appStore.semanticColor.icon['brand-1']"
              icon="LineArrowSynchronize2"
              size="12"
              spin
            />
            <SvgIcon
              v-if="auto"
              :color="appStore.semanticColor.icon['brand-1']"
              class="pos-absolute"
              icon="LineArrowSynchronizeAuto"
              size="12"
            />
          </div>
          <SvgIcon
            v-else
            :color="appStore.semanticColor.icon['static-0']"
            :fixed-color="false"
            icon="LineArrowSynchronizeAuto1"
            size="12"
          />
        </div>
      </div>
    </t-tooltip>
  </div>
</template>

<style lang="less" scoped>
.update-time {
  display: flex;
  align-items: center;
  gap: 8px;

  .auto {
    position: absolute;
    transition: all 0.2s cubic-bezier(0.38, 0, 0.24, 1);
    width: calc(18px - 2 * 2px);
    height: calc(18px - 2 * 2px);
    top: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;

    &.on {
      left: calc(100% - 2px);
      transform: translate(-100%, 0);
    }

    &.off {
      left: 2px;
    }
  }
}

.sm,
.xs {
  .label {
    display: none;
  }
}
</style>
