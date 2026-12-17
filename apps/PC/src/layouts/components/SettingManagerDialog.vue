<script lang="tsx" setup>
import {
  api_getDayChooseHistory,
  api_setCoinContinuedConfigs
} from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import CoinImage from '@/components/CoinImage/index.ts'
import ScrollView from '@/components/ScrollView'
import { UpgradeVipTip } from '@/components/SettingDialog'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon/index.ts'
import { useAppStore } from '@/stores/app.ts'
import { useTrackingStore } from '@/stores/tracking.ts'
import { $t } from '@/utils'

const visible = ref(false)

const trackingStore = useTrackingStore()

const trackingData = ref<Array<any>>([])
const trackingRest = ref(0)
const historyData = ref<Array<any>>([])

const rect = computed(() => trackingData.value.filter(v => {
  if (trackingStore.isTracking(v.vsTokenId)) {
    return true
  } else {
    return v.dayStatus
  }
}).length)

watch(() => trackingStore.data, value => {
  trackingData.value = JSON.parse(JSON.stringify(value))
})

const {
  loading: historyLoading,
  send: historySend
} = useRequest(() => api_getDayChooseHistory({
  page: 1,
  pageSize: 50
}), {
  immediate: false,
  initialData: () => []
}).onSuccess(res => {
  historyData.value = res.data?.list || []
})

function open() {
  trackingStore.refresh()
  visible.value = true
  trackingData.value = JSON.parse(JSON.stringify(trackingStore.data))
  trackingRest.value = trackingData.value.length
  historySend()
}

function close() {
  visible.value = false
  trackingData.value = []
  trackingRest.value = 0
  historyData.value = []
}

function handleReset() {
  trackingData.value = JSON.parse(JSON.stringify(trackingStore.data))
  trackingRest.value = trackingData.value.length
}

const confirmLoading = ref(false)

async function handleConfirm() {
  try {
    if (trackingData.value.filter(v => v.dayTracking).length > 3) {
      return await MessagePlugin.error($t('common.maxTrackingTip'))
    }
    confirmLoading.value = true
    await api_setCoinContinuedConfigs(trackingData.value.map(v => ({
      vsTokenId: v.vsTokenId,
      tracking: v.tracking,
      dayStatus: v.dayStatus,
      dayTracking: trackingStore.isTracking(v.vsTokenId) || Boolean(v.dayStatus)
    })))
    close()
    await MessagePlugin.success($t('common.saveSuccess'))
    await trackingStore.refresh()
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}

function handleAdd(data: any) {
  trackingData.value.push({
    vsTokenId: data.vsTokenId,
    symbol: data.symbol,
    icon: data.icon,
    dayTracking: true,
    tracking: false,
    dayStatus: true
  })
}

const appStore = useAppStore()

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.settings')"
    :confirm-loading="confirmLoading || trackingStore.loading"
    destroy-on-close
    width="440"
    @close="close"
    @confirm="handleConfirm"
  >
    <template #closeBtn>
      <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="24" />
    </template>
    <div class="setting-manager-dialog">
      <UpgradeVipTip :rest="3 - rect" @route="close" />
      <div class="mt-16px text-caption-1b color-text-950">
        {{ $t('common.tracking') }}
      </div>
      <ScrollView class="mt-12px h-96px">
        <template v-if="trackingStore.loading">
          <div v-for="item in 3" :key="item" class="tracking-item">
            <div class="flex-1 flex flex-items-center gap-8px">
              <SkeletonCircle size="40" />
              <SkeletonText class="w-52px" font="text-body-3b" />
            </div>
            <div class="flex flex-items-center gap-8px">
              <SkeletonText class="w-100px" font="text-caption-1b" />
              <SkeletonText class="w-100px" font="text-caption-1b" />
            </div>
          </div>
        </template>
        <template v-else-if="trackingData.length">
          <div v-for="item in trackingData" :key="item.vsTokenId" class="tracking-item">
            <div class="flex-1 flex flex-items-center gap-8px">
              <CoinImage :src="item.icon" size="24" />
              <div class="text-body-3b color-text-950">
                {{ item.symbol }}
              </div>
            </div>
            <div class="flex-1 flex flex-row-reverse flex-items-center gap-8px">
              <t-switch v-model="item.dayStatus" @change="item.tracking = false" />
              <div class="text-caption-1b color-text-950">
                {{ $t('common.todaySTracking') }}
              </div>
            </div>
            <div class="flex-1 flex flex-row-reverse flex-items-center gap-8px">
              <t-switch v-model="item.tracking" :disabled="!item.dayStatus" />
              <div class="text-caption-1b color-text-950">
                {{ $t('common.ongoingTracking') }}
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="mt-40px text-caption-1 color-text-500 text-center">
            {{ $t('common.noData') }}
          </div>
        </template>
      </ScrollView>
      <div class="mt-16px text-caption-1b color-text-950">
        {{ $t('common.trackingRecord') }}
      </div>
      <ScrollView class="mt-12px h-120px">
        <template v-if="historyLoading">
          <div v-for="item in 3" :key="item" class="history-item">
            <div class="flex-1 flex flex-items-center gap-8px">
              <SkeletonCircle size="24" />
              <SkeletonText class="w-80px" font="text-body-3b" />
            </div>
            <SkeletonText class="w-80px" font="text-body-1b" />
          </div>
        </template>
        <template v-else-if="historyData.length">
          <div v-for="item in historyData" :key="item.vsTokenId" class="history-item">
            <div class="flex-1 flex flex-items-center gap-8px">
              <CoinImage :src="item.icon" size="24" />
              <div class="text-body-3b color-text-950">
                {{ item.symbol }}
              </div>
            </div>
            <t-button
              class="w-80px"
              :disabled="trackingData.length > 2 || Boolean(trackingData.find(v => v.vsTokenId === item.vsTokenId))"
              theme="primary"
              variant="outline"
              size="small"
              @click="handleAdd(item)"
            >
              {{ Boolean(trackingData.find(v => v.vsTokenId === item.vsTokenId)) ? $t('common.tracking') : $t('common.AddToTracking') }}
            </t-button>
          </div>
        </template>
        <template v-else>
          <div class="mt-40px text-caption-1 color-text-500 text-center">
            {{ $t('common.noData') }}
          </div>
        </template>
      </ScrollView>
    </div>
    <template #footer>
      <t-button theme="default" variant="outline" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
      <t-button theme="default" variant="outline" @click="handleReset">
        {{ $t('common.reset') }}
      </t-button>
      <t-button
        :loading="confirmLoading || trackingStore.loading"
        @click="handleConfirm"
      >
        {{ $t('common.confirm') }}
      </t-button>
    </template>
  </t-dialog>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';

.setting-manager-dialog {
  .tracking-item,
  .history-item {
    margin-top: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    overflow: hidden;

    &:first-child {
      margin-top: 0;
    }
  }
}
</style>
