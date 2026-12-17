<script setup lang="ts">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import type { StorageValueType } from '@valulu/enums'
import { api_vsTokenListPrice } from '@valulu/api/vs-token'
import { StorageKeyType } from '@valulu/enums'
import { useLocalStorage } from '@vueuse/core'
import { useRequest } from 'alova/client'
import { NativeSvgIcon } from '@/components/SvgIcon'
import UpdateTime from '@/components/UpdateTime'
import { useTutorial } from '@/layouts/components/Tutorial'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import * as InjectionKeys from '../injectionKeys'

const emits = defineEmits(['change', 'reload'])

const coinInfo = inject(InjectionKeys.coinInfo)

const appStore = useAppStore()

const tokenHistory = useLocalStorage<
  StorageValueType[StorageKeyType.TOKEN_HISTORY]
>(StorageKeyType.TOKEN_HISTORY, [])

const tokenAutoRefresh = useLocalStorage<
  StorageValueType[StorageKeyType.TOKEN_AUTO_REFRESH]
>(StorageKeyType.TOKEN_AUTO_REFRESH, {})

const currentKeyword = ref<ExchangeCoinInfo['keyword']>()

const { send, data: tokenPriceMap } = useRequest(() => api_vsTokenListPrice(tokenHistory.value.map(item => item.keyword)), {
  initialData: () => ({})
})

let timer: NodeJS.Timeout

watch(
  () => coinInfo?.value,
  value => {
    if (!value) return
    if (!tokenHistory.value.find(item => item.keyword === value.keyword)) {
      if (tokenHistory.value.length >= 20) {
        tokenHistory.value.shift()
      }
      tokenHistory.value.push(value)
      tokenAutoRefresh.value[value.keyword] = false
    }
    currentKeyword.value = value.keyword
    send()
    clearInterval(timer)
    timer = setInterval(send, 60 * 1000)
  },
  { immediate: true }
)

onMounted(() => {
  clearInterval(timer)
})

function handleChange(item: ExchangeCoinInfo) {
  if (item.keyword === currentKeyword.value) {
    return
  }

  currentKeyword.value = item.keyword
  emits('change', item)
}

function handleDelete(item: ExchangeCoinInfo, index: number) {
  if (tokenHistory.value.length < 2) {
    return
  }

  const nextIndex = index === tokenHistory.value.length - 1 ? index - 1 : index

  tokenHistory.value.splice(index, 1)
  delete tokenAutoRefresh.value[item.keyword]

  if (item.keyword === currentKeyword.value) {
    const coinInfo = tokenHistory.value[nextIndex]
    currentKeyword.value = coinInfo.keyword
    emits('change', coinInfo)
  }
}

const updateTimeRef = useTemplateRef<InstanceType<typeof UpdateTime>>('updateTime')

async function refreshFn() {
  return Date.now()
}

const { openTutorial } = useTutorial()

function handleExtraGuide() {
  openTutorial(['intro5', 'intro2', 'intro3', 'intro4'])
}

onMounted(() => {
  updateTimeRef.value?.refresh()
})
</script>

<template>
  <div
    class="p-8px flex justify-between items-center gap-16px"
    style="border: solid 2px var(--v-border-200); border-top-width: 1px;"
  >
    <div class="token-history">
      <div
        v-for="(item, index) in tokenHistory"
        :key="item.symbol"
        class="token-history-item"
        :class="{ active: currentKeyword === item.keyword }"
        @click="handleChange(item)"
      >
        <div class="token-history-item__content">
          <div class="flex items-center gap-4px">
            <v-coin-image :src="item.icon" size="20" class="icon" />
            <div class="symbol text-caption-1b color-text-400 text-nowrap">
              {{ item.symbol }}
            </div>
          </div>
          <div class="price text-caption-1b color-text-400">
            {{
              tokenPriceMap[item.keyword]
                ? `$${$b(tokenPriceMap[item.keyword]).toPrice()}`
                : "--"
            }}
          </div>
        </div>
        <NativeSvgIcon
          icon="DeleteCircle"
          size="18"
          :fixed-color="false"
          :color="appStore.semanticColor.icon['400']"
          class="token-history-item__close"
          @click.stop="handleDelete(item, index)"
        />
      </div>
    </div>

    <t-link theme="primary" hover="color" @click.stop="handleExtraGuide">
      {{ $t('AIGEMs.illustratedGuide') }}
    </t-link>
    <UpdateTime
      ref="updateTime"
      v-model="tokenAutoRefresh[coinInfo?.keyword!]"
      auto
      class="justify-end"
      :refresh-fn="refreshFn"
      :track-api="api_vsTokenListPrice"
      :persist="false"
      @reload="$emit('reload')"
    />
  </div>
</template>

<style scoped lang="less">
.token-history {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  &-item {
    padding: 8px;
    flex: 0 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    background: var(--v-bg-50);
    cursor: pointer;
    position: relative;
    transition: all 0.3s;

    .symbol {
      transition: color 0.3s;
    }
    .price {
      transition: color 0.3s;
    }

    &.active,
    &:hover {
      padding-right: calc(8px + 18px + 8px);
      flex: 0 0 auto;
      background: var(--v-bg-brand-1-light);
      .token-history-item__close {
        opacity: 1;

        &:hover {
          color: var(--v-state-error-400) !important;
        }
      }
      .symbol {
        color: var(--v-text-950);
      }
      .price {
        color: var(--v-text-600);
      }
    }

    &__content {
      min-width: 20px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      overflow: hidden;
      .icon {
        flex: 0 0 20px;
      }
    }

    &__close {
      position: absolute;
      right: 8px;
      opacity: 0;
      transition: all 0.3s 0.1s;
    }
  }
}
</style>
