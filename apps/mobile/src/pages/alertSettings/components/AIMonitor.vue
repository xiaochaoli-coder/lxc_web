<script setup lang="ts">
import type { AIConfigItem, AIConfigStatusRes } from '@valulu/api/aicoin'
import {
  api_getChanceConfigPage,
  api_getChanceConfigStatus,
  api_getFundsConfigPage,
  api_getFundsConfigStatus,
  api_getRiskConfigPage,
  api_getRiskConfigStatus,
  api_setChanceConfigStatus,
  api_setFundsConfigStatus,
  api_setRiskConfigStatus
} from '@valulu/api/aicoin'
import { api_saveAIChanceCoinList, api_saveAIFundsCoinList, api_saveAIRiskCoinList } from '@valulu/api/chance'
import { api_getTgBotBindStatus } from '@valulu/api/tgBot'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import Pagination from '@/components/Pagination'
import TipsModal from '@/components/TipsModal/index.vue'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils/index'
import TgBindPopup from './TgBindPopup.vue'

interface Props {
  type: 'risk' | 'chance' | 'funds'
}

const props = defineProps<Props>()
const appStore = useAppStore()

const toast = useToast()

const search = ref('')

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

watch(search, newVal => {
  paginationRef.value?.reload()
})

// 根据type选择对应的API
const apiMap = {
  risk: {
    getPage: api_getRiskConfigPage,
    getStatus: api_getRiskConfigStatus,
    setStatus: api_setRiskConfigStatus,
    save: api_saveAIRiskCoinList
  },
  chance: {
    getPage: api_getChanceConfigPage,
    getStatus: api_getChanceConfigStatus,
    setStatus: api_setChanceConfigStatus,
    save: api_saveAIChanceCoinList
  },
  funds: {
    getPage: api_getFundsConfigPage,
    getStatus: api_getFundsConfigStatus,
    setStatus: api_setFundsConfigStatus,
    save: api_saveAIFundsCoinList
  }
}

const currentApi = computed(() => apiMap[props.type])

const { loading, data, page, pageSize, total, send, reload } = usePagination<any, AIConfigItem[], AIConfigItem[]>(
  (page, pageSize) =>
    currentApi.value.getPage({
      page,
      pageSize,
      search: search.value
    }),
  {
    initialData: {
      total: 0,
      list: []
    },
    immediate: false,
    data: (response: any) => response.list,
    total: (response: any) => response.total
  }
)

const visible = ref(false)
const currentItem = ref<AIConfigItem | null>(null)

// 全局开关状态
const globalStatus = ref<AIConfigStatusRes>({
  history: false,
  popUps: false,
  email: false,
  tg: false
})
const tgBotBindStatus = ref<boolean>(false)
const tgBindPopupRef = useTemplateRef<InstanceType<typeof TgBindPopup>>('tgBindPopupRef')

function openTgBindPopup() {
  tgBindPopupRef.value?.open(tgBotBindStatus.value)
}

const checkedAllHistory = computed({
  get: () => globalStatus.value.history,
  set: async value => {
    try {
      await currentApi.value.setStatus({
        history: value,
        popUps: value ? globalStatus.value.popUps : false,
        email: value ? globalStatus.value.email : false,
        tg: value ? globalStatus.value.tg : false
      })
      globalStatus.value.history = value
      if (!value) {
        globalStatus.value.popUps = false
        globalStatus.value.email = false
        globalStatus.value.tg = false
      }
      toast.success({ msg: $t('common.saveSuccess') })

      // 直接更新已加载数据的状态
      const pagingData = paginationRef.value?.pagingData
      if (pagingData) {
        pagingData.forEach((item: AIConfigItem) => {
          item.history = value
          // 关闭 history 时同时关闭 popUps 和 email
          if (!value) {
            item.popUps = false
            item.email = false
            item.tg = false
          }
        })
      }
    } catch (error) {
      console.error('保存失败:', error)
    }
  }
})

const checkedAllPopUps = computed({
  get: () => globalStatus.value.popUps,
  set: async value => {
    try {
      await currentApi.value.setStatus({
        history: globalStatus.value.history,
        popUps: value,
        email: globalStatus.value.email,
        tg: globalStatus.value.tg
      })
      globalStatus.value.popUps = value
      toast.success({ msg: $t('common.saveSuccess') })

      // 直接更新已加载数据中已启用history的币种的popUps状态
      const pagingData = paginationRef.value?.pagingData
      if (pagingData) {
        pagingData.forEach((item: AIConfigItem) => {
          if (item.history) {
            item.popUps = value
          }
        })
      }
    } catch (error) {
      console.error('保存失败:', error)
    }
  }
})

const checkedAllEmail = computed({
  get: () => globalStatus.value.email,
  set: async value => {
    try {
      await currentApi.value.setStatus({
        history: globalStatus.value.history,
        popUps: globalStatus.value.popUps,
        email: value,
        tg: globalStatus.value.tg
      })
      globalStatus.value.email = value
      toast.success({ msg: $t('common.saveSuccess') })

      // 直接更新已加载数据中已启用history的币种的email状态
      const pagingData = paginationRef.value?.pagingData
      if (pagingData) {
        pagingData.forEach((item: AIConfigItem) => {
          if (item.history) {
            item.email = value
          }
        })
      }
    } catch (error) {
      console.error('保存失败:', error)
    }
  }
})

const checkedAllTg = computed({
  get: () => globalStatus.value.tg,
  set: async value => {
    try {
      await currentApi.value.setStatus({
        history: globalStatus.value.history,
        popUps: globalStatus.value.popUps,
        email: globalStatus.value.email,
        tg: value
      })
      globalStatus.value.tg = value
      toast.success({ msg: $t('common.saveSuccess') })

      // 直接更新已加载数据中已启用history的币种的email状态
      const pagingData = paginationRef.value?.pagingData
      if (pagingData) {
        pagingData.forEach((item: AIConfigItem) => {
          if (item.history) {
            item.tg = value
          }
        })
      }
    } catch (error) {
      console.error('保存失败:', error)
    }
  }
})

const hasAnyHistoryEnabled = computed(() => globalStatus.value.history)

function handleSearch() {
  paginationRef.value?.reload()
}

async function updateSingleItem(item: AIConfigItem): Promise<boolean> {
  try {
    await currentApi.value.save([item])
    toast.success({ msg: $t('monitor.saveSuccess') })

    const pagingData = paginationRef.value?.pagingData
    if (pagingData) {
      const itemIndex = pagingData.findIndex((d: AIConfigItem) => d.vsTokenId === item.vsTokenId)
      if (itemIndex !== -1) {
        pagingData[itemIndex] = { ...item }
      }
    }

    // 单币种开关修改后重新获取全局开关状态
    await getGlobalStatus()
    return true
  } catch (error) {
    console.error('保存失败:', error)
    return false
  }
}

function handleClick(item: AIConfigItem) {
  currentItem.value = { ...item }
  visible.value = true
}

async function handleItemHistory(newValue: boolean) {
  if (!currentItem.value) return

  // 保存原始状态（v-model已经更新history，所以原始值是相反值）
  const originalHistory = !newValue
  // popUps 和 email 的原始值需要在修改前保存（因为关闭history时会同时关闭它们）
  const originalPopUps = currentItem.value.popUps
  const originalEmail = currentItem.value.email

  // 关闭 history 时同时关闭 popUps 和 email
  if (!newValue) {
    currentItem.value.popUps = false
    currentItem.value.email = false
  }

  const success = await updateSingleItem(currentItem.value)
  if (!success) {
    // 使用 nextTick 确保 v-model 绑定的UI状态正确回退
    await nextTick()
    currentItem.value.history = originalHistory
    currentItem.value.popUps = originalPopUps
    currentItem.value.email = originalEmail
  }
}

async function handleItemPopUps(newValue: boolean) {
  if (!currentItem.value) return

  // 保存原始状态（v-model已经更新，所以原始值是相反值）
  const originalPopUps = !newValue
  const success = await updateSingleItem(currentItem.value)
  if (!success) {
    await nextTick()
    currentItem.value.popUps = originalPopUps
  }
}

async function handleItemEmail(newValue: boolean) {
  if (!currentItem.value) return

  // 保存原始状态（v-model已经更新，所以原始值是相反值）
  const originalEmail = !newValue
  const success = await updateSingleItem(currentItem.value)
  if (!success) {
    await nextTick()
    currentItem.value.email = originalEmail
  }
}

async function handleItemTg(newValue: boolean) {
  if (!currentItem.value) return

  // 保存原始状态（v-model已经更新，所以原始值是相反值）
  const originalTg = !newValue
  const success = await updateSingleItem(currentItem.value)
  if (!success) {
    await nextTick()
    currentItem.value.tg = originalTg
  }
}

// 获取全局开关状态
async function getGlobalStatus() {
  try {
    const res = await currentApi.value.getStatus()
    globalStatus.value = res
  } catch (error) {
    console.error('获取全局状态失败:', error)
  }
}

async function getTgBotBindStatus() {
  try {
    const res = await api_getTgBotBindStatus()
    tgBotBindStatus.value = res
  } catch (error) {
    console.error('获取TG Bot绑定状态失败:', error)
  }
}

const tipsModalVisible = ref(false)
const tipsModalContent = ref('')

function handleTipsModal(content: string) {
  tipsModalContent.value = content
  tipsModalVisible.value = true
}

function init(refresh?: boolean) {
  getGlobalStatus()
  // getTgBotBindStatus()
  if (refresh) {
    search.value = ''
    page.value = 1
    pageSize.value = 20
    reload()
  }
}

onMounted(() => {
  init(false)
  nextTick(() => {
    paginationRef.value?.reload()
  })
})
</script>

<template>
  <view class="p-32rpx h-full flex flex-col">
    <view>
      <view class="text-caption-1 color-text-500">
        {{ $t('monitor.allSettings') }}
      </view>
      <view class="mt-32rpx flex items-center justify-between">
        <view class="flex items-center gap-8rpx">
          {{ $t('monitor.aiTracking') }}
          <v-svg-icon icon="WarningCircle" size="32rpx" :color="appStore.semanticColor.icon['500']" @click="handleTipsModal($t('monitor.aiTrackingTip'))" />
        </view>
        <wd-switch v-model="checkedAllHistory" size="medium" />
      </view>
      <view class="mt-48rpx flex items-center justify-between">
        <view>{{ $t('monitor.webPopUpNotification') }}</view>
        <wd-switch v-model="checkedAllPopUps" :disabled="!hasAnyHistoryEnabled" size="medium" />
      </view>
      <view v-if="props.type !== 'funds'" class="mt-48rpx flex items-center justify-between">
        <view>{{ $t('monitor.emailNotification') }}</view>
        <wd-switch v-model="checkedAllEmail" :disabled="!hasAnyHistoryEnabled" size="medium" />
      </view>
      <!-- <view class="mt-48rpx flex items-center justify-between">
        <template v-if="tgBotBindStatus">
          <view>{{ $t('monitor.tgBotNotification') }}</view>
          <view class="flex items-center gap-12rpx">
            <text class="text-caption-1 color-text-brand-1" @click="openTgBindPopup">
              {{ $t('monitor.tgBotRunning') }}
            </text>
            <wd-switch v-model="checkedAllTg" :disabled="!hasAnyHistoryEnabled" />
          </view>
        </template>
        <template v-else>
          <view class="flex w-full items-center justify-between cursor-pointer" @click="openTgBindPopup">
            <view class="text-caption-1 color-text-950">
              {{ $t('monitor.tgBotBinding') }}
            </view>
            <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" :color="appStore.semanticColor.icon['950']" />
          </view>
        </template>
      </view> -->

      <view class="h-1px w-full bg-border-200 my-32rpx" />

      <view class="text-caption-1 color-text-500">
        {{ $t('monitor.singleCoinSettings') }}
      </view>
      <wd-input v-model="search" class="my-32rpx" clearable :placeholder="$t('common.search')" @confirm="handleSearch" @clear="handleSearch">
        <template #suffix>
          <v-svg-icon
            class="ml-12rpx"
            icon="MagnifyingGlass"
            size="38"
            :fixed-color="false"
            :color="appStore.semanticColor.icon['500']"
            @click="handleSearch"
          />
        </template>
      </wd-input>
    </view>

    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="total"
      :data="data"
      :loading="loading"
      data-key="vsTokenId"
      class="flex-1"
      @reload="reload"
    >
      <template #default="{ data }">
        <view class="flex flex-col gap-32rpx">
          <view v-for="item in data" :key="item.vsTokenId" class="flex items-center justify-between gap-16rpx" @click="handleClick(item)">
            <view class="flex items-center gap-12rpx">
              <CoinImage size="64rpx" :src="item.icon" />
              <text class="text-body-3b color-text-950">
                {{ item.symbol }}
              </text>
            </view>

            <view class="flex items-center gap-16rpx">
              <view class="text-caption-1 color-text-400">
                <text>
                  {{
                    [item.history && $t('monitor.aiTracking'), item.popUps && $t('monitor.webPopUp'), item.email && $t('login.email')]
                      .filter(Boolean)
                      .join('，')
                  }}
                </text>
              </view>
              <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" :color="appStore.semanticColor.icon['950']" />
            </view>
          </view>
        </view>
      </template>
    </Pagination>

    <TipsModal v-model="tipsModalVisible" :content="tipsModalContent" />

    <TgBindPopup ref="tgBindPopupRef" @success="init(true)" />

    <v-popup v-model="visible" :title="$t('monitor.alertNotification')">
      <view v-if="currentItem" class="px-32rpx py-64rpx">
        <view class="flex items-center justify-between">
          <view>{{ $t('monitor.aiTracking') }}</view>
          <wd-switch v-model="currentItem.history" size="medium" @change="(value) => handleItemHistory(value.value)" />
        </view>
        <view class="mt-64rpx flex items-center justify-between">
          <view>{{ $t('monitor.webPopUpNotification') }}</view>
          <wd-switch v-model="currentItem.popUps" :disabled="!currentItem.history" size="medium" @change="(value) => handleItemPopUps(value.value)" />
        </view>
        <view class="mt-64rpx flex items-center justify-between">
          <view>{{ $t('monitor.emailNotification') }}</view>
          <wd-switch v-model="currentItem.email" :disabled="!currentItem.history" size="medium" @change="(value) => handleItemEmail(value.value)" />
        </view>
        <!-- <view class="mt-64rpx flex items-center justify-between">
          <view>{{ $t('monitor.tgBotNotification') }}</view>
          <wd-switch v-model="currentItem.tg" :disabled="!currentItem.history || !tgBotBindStatus" @change="(value) => handleItemTg(value.value)" />
        </view> -->
      </view>
    </v-popup>
  </view>
</template>

<style lang="scss" scoped></style>
