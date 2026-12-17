<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStore()

const languageList = [
  {
    label: 'English',
    value: LocaleType.EN_US
  },
  {
    label: '简体中文',
    value: LocaleType.ZH_CN
  },
  {
    label: '繁體中文',
    value: LocaleType.ZH_TW
  },
  {
    label: 'Tiếng Việt',
    value: LocaleType.VI_VN
  }
]
</script>

<template>
  <v-select-popup v-model="appStore.locale" :title="$t('my.lang')" :options="languageList">
    <template #activator="{ props }">
      <slot name="activator" :props="props" />
    </template>
  </v-select-popup>
</template>

<style scoped lang="less"></style>
