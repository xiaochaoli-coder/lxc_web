<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'

defineOptions({ name: 'LocalePicker' })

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

const locale = computed(() => {
  return languageList.find(v => v.value === appStore.locale)?.label
})

function onConfirm({ value }: { value: LocaleType }) {
  appStore.setLocale(value)
}
</script>

<template>
  <wd-picker
    :use-default-slot="true"
    :model-value="appStore.locale"
    :columns="languageList"
    v-bind="$attrs"
    @confirm="onConfirm"
  >
    <slot :locale="locale">
      {{ locale }}
    </slot>
  </wd-picker>
</template>

<style scoped lang="less">

</style>
