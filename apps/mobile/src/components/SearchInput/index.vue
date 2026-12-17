<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const emit = defineEmits<{
  search: [value: string | undefined]
}>()

const appStore = useAppStore()

const modelValue = defineModel<string | undefined>()

function onSearch() {
  emit('search', modelValue.value)
}
</script>

<template>
  <wd-input
    v-model="modelValue"
    class="flex-1"
    clearable
    :placeholder="$t('common.search')"
    v-bind="$attrs"
  >
    <template #suffix>
      <slot name="icon">
        <SvgIcon
          class="ml-12rpx"
          icon="MagnifyingGlass"
          size="38"
          :fixed-color="false"
          :color="appStore.semanticColor.icon['500']"
          @click="onSearch"
        />
      </slot>
    </template>
  </wd-input>
</template>

<style scoped lang="less">

</style>
