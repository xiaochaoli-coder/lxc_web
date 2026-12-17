<script setup lang="ts">
import type { AIConfigItem, AIConfigStatusRes } from '@valulu/api/aicoin'
import {
  api_getChanceConfigPage,
  api_getChanceConfigStatus,
  api_getFundsConfigPage,
  api_getFundsConfigStatus,
  api_getMarketAnalysisConfigPage,
  api_getMarketAnalysisConfigStatus,
  api_getRiskConfigPage,
  api_getRiskConfigStatus,
  api_setChanceConfigStatus,
  api_setFundsConfigStatus,
  api_setMarketAnalysisConfigStatus,
  api_setRiskConfigStatus
} from '@valulu/api/aicoin'
import { api_saveAIChanceCoinList, api_saveAIFundsCoinList, api_saveAIMarketAnalysisCoinList, api_saveAIRiskCoinList } from '@valulu/api/chance'
import { api_getTgBotBindStatusByMessageType } from '@valulu/api/tgBot'
import { AITrackingMessageType, ChannelType, TgMessageType, UserRole } from '@valulu/enums'
import { useElementSize } from '@vueuse/core'
import { usePagination } from 'alova/client'
import { MessagePlugin } from 'tdesign-vue-next'
import InputRange from '@/components/InputRange/index.vue'
import SvgIcon from '@/components/SvgIcon/index.vue'
import VirtualList from '@/components/VirtualList/index.vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import UpgradeVIPTip from '@/views/alerts/components/UpgradeVIPTip.vue'
import AIGlobalConfig from './AIGlobalConfig.vue'
import TgbotBind from './components/TgbotBind.vue'
import TgBotUnbind from './components/TgBotUnbind.vue'

interface Props {
  type: 'funds' | 'risk' | 'chance' | 'market'
}

const props = defineProps<Props>()

const appStore = useAppStore()
const tgBotUnbindRef = useTemplateRef<InstanceType<typeof TgBotUnbind>>('tgBotUnbindRef')
const tgBotBindRef = useTemplateRef<InstanceType<typeof TgbotBind>>('tgBotBindRef')
const tgMessageType = computed(() => {
  switch (props.type) {
    case 'funds':
      return TgMessageType.FUNDS
    case 'risk':
      return TgMessageType.RISK
    case 'chance':
      return TgMessageType.CHANCE
    case 'market':
      return TgMessageType.MARKET_ANALYSIS
    default:
      return null
  }
})
const AIMessageType = computed(() => {
  switch (props.type) {
    case 'funds':
      return AITrackingMessageType.FUNDS
    case 'risk':
      return AITrackingMessageType.RISK
    case 'chance':
      return AITrackingMessageType.CHANCE
    default:
      return null
  }
})
function openTgBotUnbind(key?: number) {
  tgBotUnbindRef.value?.open(key || tgMessageType.value as number)
}
function openTgBotBind(key?: number) {
  tgBotBindRef.value?.open(key || tgMessageType.value as number)
}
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
  },
  market: {
    getPage: api_getMarketAnalysisConfigPage,
    getStatus: api_getMarketAnalysisConfigStatus,
    setStatus: api_setMarketAnalysisConfigStatus,
    save: api_saveAIMarketAnalysisCoinList
  }
}

const currentApi = computed(() => apiMap[props.type])

const search = ref('')

const startValue = ref(0)
const endValue = ref(0)
const pageParams = computed(() => {
  if (startValue.value && endValue.value && startValue.value <= endValue.value) {
    return {
      minMarketCap: startValue.value,
      maxMarketCap: endValue.value
    }
  }
  return {}
})

const { loading, data, page, pageSize, total, pageCount, isLastPage, send, reload } = usePagination<any, AIConfigItem[], AIConfigItem[]>(
  (page, pageSize) => {
    return currentApi.value.getPage({
      page,
      pageSize,
      search: search.value,
      ...pageParams.value
    })
  },
  {
    immediate: true,
    initialData: {
      total: 0,
      list: []
    },
    initialPage: 1,
    initialPageSize: 20,
    append: true,
    data: (res: any) => res.list
  }
)

const globalStatus = ref<AIConfigStatusRes>({
  history: false,
  popUps: false,
  email: false,
  tg: false,
  tgDedup: false
})

const tgBotBindStatus = ref<boolean>(false)

async function setGlobalStatusAndSync(partial: Partial<AIConfigStatusRes>) {
  try {
    const next: AIConfigStatusRes = {
      history: 'history' in partial ? !!partial.history : globalStatus.value.history,
      popUps: 'popUps' in partial ? !!partial.popUps : globalStatus.value.popUps,
      email: 'email' in partial ? !!partial.email : globalStatus.value.email,
      tg: 'tg' in partial ? !!partial.tg : globalStatus.value.tg,
      tgDedup: 'tgDedup' in partial ? !!partial.tgDedup : globalStatus.value.tgDedup
    }

    // 关闭 history 时强制关闭其他开关
    if (!next.history) {
      next.popUps = false
      next.email = false
      next.tg = false
      next.tgDedup = false
    }
    // 大盘分析关闭TG时，强制关闭TG去重
    if (props.type === 'market' && !next.tg) {
      next.tgDedup = false
    }

    await currentApi.value.setStatus(next)
    globalStatus.value = next
    MessagePlugin.success($t('common.saveSuccess'))

    if (data.value) {
      // 如果切换了 history，则所有项同步该状态
      if ('history' in partial) {
        data.value.forEach((item: AIConfigItem) => {
          item.history = next.history
          if (!next.history) {
            item.popUps = false
            item.email = false
            item.tg = false
            item.tgDedup = false
          }
        })
      }
      // 如果切换了 popUps，仅对已启用 history 的项生效
      if ('popUps' in partial) {
        data.value.forEach((item: AIConfigItem) => {
          if (item.history) item.popUps = next.popUps
        })
      }
      // 如果切换了 email，仅对已启用 history 的项生效
      if ('email' in partial) {
        data.value.forEach((item: AIConfigItem) => {
          if (item.history) item.email = next.email
        })
      }
      // 如果切换了 tg，仅对已启用 history 的项生效(大盘分析除外且关闭TG时强制关闭TG去重)
      if ('tg' in partial) {
        data.value.forEach((item: AIConfigItem) => {
          if (props.type === 'market' || item.history) item.tg = next.tg
          if (props.type === 'market' && !next.tg) item.tgDedup = false
        })
      }
      // 如果切换了 tgDedup，仅对已启用 history 的项生效(大盘分析除外)
      if ('tgDedup' in partial) {
        data.value.forEach((item: AIConfigItem) => {
          if (props.type === 'market' || item.history) item.tgDedup = next.tgDedup
        })
      }
    }
  } catch (error) {
    console.error('保存失败:', error)
  }
}

// 全局开关计算属性
const checkedAllHistory = computed({
  get: () => globalStatus.value.history,
  set: async value => {
    await setGlobalStatusAndSync({
      history: value,
      popUps: value ? globalStatus.value.popUps : false,
      email: value ? globalStatus.value.email : false
    })
  }
})

const checkedAllPopUps = computed({
  get: () => globalStatus.value.popUps,
  set: async value => {
    await setGlobalStatusAndSync({
      popUps: value
    })
  }
})

const checkedAllEmail = computed({
  get: () => globalStatus.value.email,
  set: async value => {
    await setGlobalStatusAndSync({
      email: value
    })
  }
})

const checkedAllTgBot = computed({
  get: () => globalStatus.value.tg,
  set: async value => {
    await setGlobalStatusAndSync({
      tg: value
    })
  }
})

const checkedAllTgBotDedup = computed({
  get: () => globalStatus.value.tgDedup,
  set: async value => {
    await setGlobalStatusAndSync({
      tgDedup: value
    })
  }
})
const hasAnyHistoryEnabled = computed(() => globalStatus.value.history)

// 处理到达底部事件
function handleReachBottom() {
  if (!isLastPage.value && !loading.value) {
    page.value++
  }
}

function handleSearch() {
  reload()
}

async function getGlobalStatus() {
  try {
    const res = await currentApi.value.getStatus()
    globalStatus.value = res
    if (props.type === 'market') {
      globalStatus.value.history = true
    }
  } catch (error) {
    console.error('获取全局状态失败:', error)
  }
}

async function getTgBotBindStatus() {
  try {
    const res = await api_getTgBotBindStatusByMessageType({ messageType: tgMessageType.value as number })
    tgBotBindStatus.value = res
  } catch (error) {
    console.error('获取TG Bot绑定状态失败:', error)
  }
}

// 更新单个币种
async function updateSingleItem(item: AIConfigItem): Promise<boolean> {
  try {
    await currentApi.value.save([item])
    MessagePlugin.success($t('monitor.saveSuccess'))

    if (data.value) {
      const itemIndex = data.value.findIndex((d: AIConfigItem) => d.vsTokenId === item.vsTokenId)
      if (itemIndex !== -1) {
        data.value[itemIndex] = { ...item }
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

async function handleItemHistory(item: AIConfigItem, value: any) {
  const originalHistory = item.history
  const originalPopUps = item.popUps
  const originalEmail = item.email

  item.history = !!value
  if (!value) {
    item.popUps = false
    item.email = false
  }
  
  const success = await updateSingleItem(item)
  if (!success) {
    item.history = originalHistory
    item.popUps = originalPopUps
    item.email = originalEmail
  }
}

async function handleItemPopUps(item: AIConfigItem, value: any) {
  item.popUps = !!value
  await updateSingleItem(item)
}

async function handleItemEmail(item: AIConfigItem, value: any) {
  item.email = !!value
  await updateSingleItem(item)
}

async function handleItemTg(item: AIConfigItem, value: any) {
  item.tg = !!value
  if (!value) {
    item.tgDedup = false
  }
  await updateSingleItem(item)
}

async function handleItemTgDedup(item: AIConfigItem, value: any) {
  item.tgDedup = !!value
  await updateSingleItem(item)
}

function handleSwitchChange(key: ChannelType, value: boolean) {
  if (key === ChannelType.HISTORY) {
    checkedAllHistory.value = value
  } else if (key === ChannelType.POP_UPS) {
    checkedAllPopUps.value = value
  } else if (key === ChannelType.EMAIL) {
    checkedAllEmail.value = value
  } else if (key === ChannelType.TG) {
    checkedAllTgBot.value = value
  }
}

function handleMarketCapChange(value: number | undefined) {
  reload()
}

const userStore = useUserStore()

const virtualListOuterRef = useTemplateRef<HTMLDivElement>('virtualListOuter')

const { height } = useElementSize(virtualListOuterRef)

function init(refresh?: boolean) {
  getGlobalStatus()
  getTgBotBindStatus()
  if (refresh) {
    search.value = ''
    page.value = 1
    pageSize.value = 20
    reload()
  }
}

onMounted(() => {
  init(false)
})
</script>

<template>
  <div class="ai-monitor">
    <!-- 其余类型使用全局配置，可设置不同通知渠道下不同消息类型是否通知 -->
    <div v-if="props.type !== 'market'">
      <UpgradeVIPTip
        v-if="userStore.userRole === UserRole.REGULAR"
        :tip="$t('vip.customTrackingVIPTip')"
      />
      <AIGlobalConfig
        :type="AIMessageType"
        :global-status="globalStatus"
        :tg-bot-bind-status="tgBotBindStatus"
        @switch-change="handleSwitchChange"
        @open-tg-bot-unbind="openTgBotUnbind"
        @open-tg-bot-bind="openTgBotBind"
      />
    </div>

    <div class="mt-16px p-8px pb-0 pr-0px flex align-center justify-between">
      <div class="text-caption-1b color-text-500 flex items-center">
        {{ $t('common.token') }}
      </div>
      <div class="flex items-center gap-36px">
        <InputRange
          v-model:start="startValue"
          v-model:end="endValue"
          class="mt-16px"
          :min-placeholder="$t('monitor.minMarketCap')"
          :max-placeholder="$t('monitor.maxMarketCap')"
          :auto-adjust="false"
          :separator="$t('common.to')"
          @start="handleMarketCapChange"
          @end="handleMarketCapChange"
        />
        <t-input
          v-if="props.type !== 'market'"
          v-model="search"
          :placeholder="$t('common.search')"
          clearable
          size="large"
          style="width: 320px"
          class="mt-16px"
          @enter="handleSearch"
          @clear="handleSearch"
        >
          <template #prefix-icon>
            <SvgIcon icon="MagnifyingGlass" size="24" :color="appStore.semanticColor.icon[500]" @click="handleSearch" />
          </template>
        </t-input>
      </div>
      <!-- 大盘分析沿用之前配置 -->
      <div v-if="userStore.userRole !== UserRole.REGULAR && props.type === 'market'" class="flex align-center gap-12px">
        <!-- <div v-if="props.type !== 'market'" class="flex align-center gap-12px">
          <t-switch v-model="checkedAllHistory" />
          <div class="text-caption-1 color-text-950">
            {{ $t('monitor.aiTracking') }}
          </div>
        </div>
        <div v-if="props.type !== 'market'" class="flex align-center gap-12px">
          <t-switch v-model="checkedAllPopUps" :disabled="!hasAnyHistoryEnabled" />
          <div class="text-caption-1 color-text-950">
            {{ $t('monitor.popUpNotification') }}
          </div>
        </div>
        <div v-if="props.type !== 'funds' && props.type !== 'market'" class="flex align-center gap-12px">
          <t-switch v-model="checkedAllEmail" :disabled="!hasAnyHistoryEnabled" />
          <div class="text-caption-1 color-text-950">
            {{ $t('monitor.emailNotification') }}
          </div>
        </div> -->
        <div class="flex align-center gap-12px">
          <template v-if="tgBotBindStatus">
            <t-switch v-model="checkedAllTgBot" :disabled="!hasAnyHistoryEnabled" />
            <div class="text-caption-1 color-text-950 flex">
              {{ $t('monitor.tgBotNotification') }}
              <v-svg-icon v-if="props.type !== 'market'" class="cursor-pointer" icon="More" size="22" :color="appStore.semanticColor.icon['950']" @click="openTgBotUnbind" />
            </div>
          </template>
        </div>
        <div class="flex align-center gap-12px">
          <template v-if="tgBotBindStatus">
            <t-switch v-model="checkedAllTgBotDedup" :disabled="!hasAnyHistoryEnabled || !checkedAllTgBot" />
            <div class="text-caption-1 color-text-950 flex">
              {{ $t('monitor.tgBotDeduplication') }}
              <v-svg-icon class="cursor-pointer" icon="More" size="22" :color="appStore.semanticColor.icon['950']" @click="() => openTgBotUnbind()" />
            </div>
          </template>
        </div>
        <div v-if="!tgBotBindStatus && !loading" class="text-caption-1 color-text-brand-1 cursor-pointer" @click="() => openTgBotBind()">
          {{ $t('monitor.addTgBot') }}
        </div>
      </div>
    </div>

    <t-divider style="margin: 16px 0" />

    <div ref="virtualListOuter" class="mt-16px overflow-hidden h-640px">
      <VirtualList
        :data="data"
        data-key="vsTokenId"
        :item-height="64"
        :height="`${height}px`"
        :loading="loading"
        :finished="isLastPage"
        @reach-bottom="handleReachBottom"
      >
        <template #default="{ item }">
          <div class="h-full px-8px flex items-center justify-between">
            <div class="flex items-center gap-12px">
              <img :src="item.icon" alt="" class="w-24px h-24px">
              <span class="coin-symbol">{{ item.symbol }}</span>
            </div>
            <div class="flex items-center gap-12px">
              <!-- <div v-if="props.type !== 'market'" class="flex items-center gap-12px">
                <t-switch
                  :value="item.history || (userStore.userRole === UserRole.REGULAR)"
                  :disabled="userStore.userRole === UserRole.REGULAR"
                  @change="value => handleItemHistory(item, value)"
                  @click.stop
                />
                <div class="switch-label">
                  {{ $t('monitor.aiTracking') }}
                </div>
              </div> -->
              <div v-if="props.type !== 'market'" class="flex items-center gap-12px">
                <t-switch
                  :value="userStore.userRole === UserRole.REGULAR ? false : item.popUps"
                  :disabled="!item.history || userStore.userRole === UserRole.REGULAR"
                  @change="value => handleItemPopUps(item, value)"
                  @click.stop
                />
                <div class="switch-label">
                  {{ $t('monitor.popUpNotification') }}
                </div>
              </div>
              <div v-if="props.type !== 'funds' && props.type !== 'market'" class="flex items-center gap-12px">
                <t-switch
                  :value="userStore.userRole === UserRole.REGULAR ? false : item.email"
                  :disabled="!item.history || userStore.userRole === UserRole.REGULAR"
                  @change="value => handleItemEmail(item, value)"
                  @click.stop
                />
                <div class="switch-label">
                  {{ $t('monitor.emailNotification') }}
                </div>
              </div>
              <div class="flex items-center gap-12px">
                <t-switch
                  :value="userStore.userRole === UserRole.REGULAR ? false : item.tg"
                  :disabled="(!item.history && props.type !== 'market') || userStore.userRole === UserRole.REGULAR || !tgBotBindStatus"
                  @change="value => handleItemTg(item, value)"
                  @click.stop
                />
                <div class="switch-label">
                  {{ $t('monitor.tgBotNotification') }}
                </div>
              </div>
              <div v-if="props.type === 'market'" class="flex items-center gap-12px">
                <t-switch
                  :value="userStore.userRole === UserRole.REGULAR ? false : item.tgDedup"
                  :disabled="(!item.history && props.type !== 'market') || userStore.userRole === UserRole.REGULAR || !tgBotBindStatus || !item.tg"
                  @change="value => handleItemTgDedup(item, value)"
                  @click.stop
                />
                <div class="switch-label">
                  {{ $t('monitor.tgBotDeduplication') }}
                </div>
              </div>
            </div>
          </div>
        </template>
      </VirtualList>
    </div>
    <TgBotUnbind ref="tgBotUnbindRef" @success="getTgBotBindStatus" />
    <TgbotBind ref="tgBotBindRef" @success="getTgBotBindStatus" />
  </div>
</template>

<style lang="less" scoped>
.ai-monitor {
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 100%;
  overflow: hidden;
}
</style>
