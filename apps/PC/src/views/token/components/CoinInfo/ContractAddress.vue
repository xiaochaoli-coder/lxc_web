<script setup lang="ts">
import type { ContractAddress } from '@valulu/api/track'
import { useAppStore } from '@/stores/app'
import { addressEllipsis, centerEllipsis } from '@/utils'

const props = defineProps<{
  contractAddresses: ContractAddress[]
}>()

const contractAddress = defineModel<ContractAddress>()

const appStore = useAppStore()

const visible = ref(false)

function handleSelect(item: ContractAddress) {
  contractAddress.value = item
  visible.value = false
}
</script>

<template>
  <t-popup v-if="contractAddress" v-model:visible="visible" placement="bottom-left" trigger="click" overlay-class-name="t-select__dropdown">
    <template #default>
      <div class="flex items-center gap-2px">
        <v-chain-icon :chain-name="contractAddress.chainName" size="18" />
        <span class="text-caption-1b color-text-950">
          {{ addressEllipsis(contractAddress.contractAddress) }}
        </span>
        <v-copy :content="contractAddress.contractAddress" size="18px" />
        <div class="w-20px h-20px flex justify-center items-center bg-bg-100">
          <v-svg-icon icon="TaillessLineArrowDown1" size="16px" :color="appStore.semanticColor.icon['600']" />
        </div>
      </div>
    </template>
    <template #content>
      <div class="t-select__dropdown-inner t-select__dropdown-inner--size-m">
        <ul class="t-select__list">
          <li
            v-for="item in props.contractAddresses"
            :key="item.contractAddress"
            class="t-select-option t-size-m"
            :class="{ 't-is-selected': contractAddress?.chainName === item.chainName }"
            @click="handleSelect(item)"
          >
            <div class="flex items-center gap-8px min-w-280px">
              <v-chain-icon :chain-name="item.chainName" size="32px" />
              <div>
                <div class="text-body-3b color-text-950">
                  {{ item.chainName }}
                </div>
                <div class="text-caption-1 color-text-500 flex items-center">
                  {{ centerEllipsis(item.contractAddress, 12) }}
                  <v-copy :content="item.contractAddress" size="18px" />
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </template>
  </t-popup>
</template>

<style scoped lang="scss"></style>
