<script setup lang="ts">
import type { ContractAddress } from '@valulu/api/track'
import { api_favor } from '@valulu/api/analysis'
import { UserRole } from '@valulu/enums'
import SvgIcon from '@/components/SvgIcon'
import { RenderMark, RenderSetting } from '@/components/TableColumnRender'
import SearchIcon from '@/layouts/components/SearchIcon.vue'
import { useAppStore } from '@/stores/app'
import { useTVStore } from '@/stores/tv'
import { useUserStore } from '@/stores/user.ts'
import * as InjectionKeys from '../../injectionKeys'
import Overview from './Overview.vue'
import PriceChange from './PriceChange.vue'

const emits = defineEmits(['favor'])

const coinInfo = inject(InjectionKeys.coinInfo)

const route = useRoute()

const contractAddress = ref<ContractAddress>()
watch(
  () => coinInfo?.value,
  newVal => {
    if (newVal && newVal.contractAddresses?.length) {
      contractAddress.value = newVal.contractAddresses[0]
    }
  },
  {
    immediate: true
  }
)

const appStore = useAppStore()
const tvStore = useTVStore()

function handleFavor() {
  const favor = !coinInfo?.value?.favor
  api_favor({
    favor,
    keyword: coinInfo?.value?.keyword,
    symbol: coinInfo?.value?.symbol
  }).then(() => {
    emits('favor', favor)
  })
}

const price = ref({
  price: '--',
  color: ''
})

watch(
  () => tvStore.symbolPrice,
  (newVal, oldVal) => {
    const keyword = coinInfo?.value?.keyword
    if (keyword && newVal?.keyword === keyword && oldVal?.keyword === keyword) {
      price.value = {
        price: `$${$b(newVal.price).toPrice()}`,
        color:
          newVal.price > oldVal.price
            ? 'color-state-success-500'
            : 'color-state-error-500'
      }
    } else {
      price.value = {
        price: coinInfo?.value?.price
          ? `$${$b(coinInfo.value.price).toPrice()}`
          : '--',
        color: coinInfo?.value?.price ? 'color-state-success-500' : ''
      }
    }
  }
)

watch(route, () => {
  price.value = {
    price: '--',
    color: ''
  }
})

const QuicklySettingDialog = defineAsyncComponent(() => import('./QuicklySettingDialog.vue'))
const quicklySettingDialogRef = useTemplateRef<InstanceType<typeof QuicklySettingDialog>>('quicklySettingDialog')

function handleSetting() {
  quicklySettingDialogRef.value?.open(coinInfo!.value)
}

const useStore = useUserStore()

const searchOverlayStyle = {
  padding: 0,
  wordBreak: 'break-word'
}
</script>

<template>
  <div class="coin-info">
    <div class="coin-info__main">
      <div class="coin-info__identity">
        <RenderMark
          v-if="coinInfo"
          :favor="coinInfo.favor"
          :keyword="coinInfo.keyword"
          :symbol="coinInfo.symbol"
        />
        <div class="coin-info__token">
          <v-coin-image
            :src="coinInfo?.icon"
            size="32"
            class="icon flex-[0_0_32px]"
          />
          <div class="coin-info__meta">
            <div v-if="coinInfo" class="flex items-center gap-8px">
              <SearchIcon
                :overlay-style="searchOverlayStyle"
                placement="bottom-left"
                :show-arrow="false"
                :show-history="false"
                :show-default="true"
              >
                <div class="coin-info__switch">
                  <div class="flex items-center gap-4px">
                    <span class="text-caption-1b color-text-950">
                      {{ coinInfo.symbol }}
                    </span>
                    <SvgIcon
                      icon="TaillessLineArrowDown1"
                      size="12"
                      :color="appStore.semanticColor.icon['600']"
                    />
                  </div>
                  <div class="text-caption-2 color-text-500 text-nowrap">
                    {{ coinInfo.coinName }}
                  </div>
                </div>
              </SearchIcon>
              <div class="flex flex-items-center gap-4px">
                <SvgIcon
                  v-if="useStore.userRole === UserRole.VIP_PRO"
                  icon="Setting"
                  size="20"
                  class="cursor-pointer"
                  :color="appStore.semanticColor.icon['950']"
                  @click="handleSetting"
                />
                <RenderSetting
                  v-else-if="useStore.userRole === UserRole.VIP"
                  :vs-token-id="coinInfo.keyword"
                  :symbol="coinInfo.symbol"
                  :icon="coinInfo.icon"
                />
              </div>
            </div>
            <!-- <ContractAddressComp
              v-if="
                coinInfo?.contractAddresses?.length
                  && coinInfo?.contractAddresses?.length > 1
              "
              v-model="contractAddress"
              :contract-addresses="coinInfo?.contractAddresses"
            /> -->
          </div>
        </div>
      </div>

      <div class="coin-info__divider text-body-2">
        |
      </div>

      <div class="coin-info__price text-body-2b" :class="price.color">
        {{ price.price }}
      </div>
    </div>

    <div class="coin-info__metrics">
      <div class="coin-info__metrics-pack">
        <PriceChange />
        <Overview :contract-address="contractAddress" />
      </div>
    </div>

    <QuicklySettingDialog ref="quicklySettingDialog" />
  </div>
</template>

<style scoped lang="less">
.coin-info {
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;

  &__main {
    display: flex;
    align-items: center;
    gap: 24px;
    flex-shrink: 0;
  }

  &__identity {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__token {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__meta {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  &__switch {
    display: flex;
    flex-direction: column;
    cursor: pointer;
  }

  &__divider {
    display: flex;
    align-items: center;
    height: 52px;
    color: var(--v-border-200);
  }

  &__price {
    display: flex;
    align-items: center;
    height: 52px;
    white-space: nowrap;
  }

  &__metrics {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    &-pack {
      display: flex;
      align-items: center;
      gap: 16px;
      max-width: 100%;
      min-width: 0;
    }
  }
}
</style>
