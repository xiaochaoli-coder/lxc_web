<script setup lang="ts">
import type { ContractAddress } from '@valulu/api/track'
import { useAppStore } from '@/stores/app'
import * as InjectionKeys from '../../../injectionKeys'

const appStore = useAppStore()

const coinInfo = inject(InjectionKeys.coinInfo)

const coinKey = defineModel<string>()

const visible = ref(false)

function handleSelect(item: ContractAddress) {
  coinKey.value = item.coinKey
  visible.value = false
}
</script>

<template>
  <t-popup v-model:visible="visible" placement="bottom-left" trigger="click" overlay-class-name="t-select__dropdown">
    <template #default>
      <div class="flex items-center gap-4px">
        {{ $t('common.chain') }}
        <v-svg-icon icon="TaillessLineArrowDown1" size="12px" :color="appStore.semanticColor.icon['600']" />
      </div>
    </template>
    <template #content>
      <div class="t-select__dropdown-inner t-select__dropdown-inner--size-s">
        <ul class="t-select__list">
          <li
            v-for="item in coinInfo?.contractAddresses || []"
            :key="item.contractAddress"
            class="t-select-option t-size-s"
            :class="{ 't-is-selected': coinKey === item.coinKey }"
            @click="handleSelect(item)"
          >
            <div class="flex items-center gap-8px">
              <v-chain-icon :chain-name="item.chainName" size="20px" />
              {{ item.chainName }}
            </div>
          </li>
        </ul>
      </div>
    </template>
  </t-popup>
</template>

<style scoped lang="scss"></style>
