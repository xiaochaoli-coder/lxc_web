<script setup lang="ts">
import type { TdGuideProps } from 'tdesign-vue-next'
import { UserRole } from '@valulu/enums'
import { useDebounceFn, useStorage } from '@vueuse/core'
import { useVIPGuide } from '@/hooks/useVIPGuide.ts'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'

interface Props {
  weight: number
}

const props = withDefaults(defineProps<Props>(), {})

const current = ref(-1)
const steps = ref<TdGuideProps['steps']>([])

const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    current.value = 0
  }
})

const appStore = useAppStore()

const hasRead = useStorage<Record<string, boolean>>('vip-guide', {
  list: false,
  tokenDetail: false,
  headerManager: false
})

const route = useRoute()
const userStore = useUserStore()

const isVip = computed(() => userStore.userRole === UserRole.VIP)

watch([() => route.name, () => appStore.locale], () => {
  steps.value = []
  if (route.name === 'Token' && !hasRead.value.tokenDetail) {
    steps.value.push({
      element: '.render-setting.guide',
      title: $t('common.setDailyTrackingTokens'),
      placement: 'right'
    })
  } else if (route.name !== 'Token' && !hasRead.value.list) {
    steps.value.push({
      element: '.render-setting.guide',
      title: $t('common.setDailyTrackingTokens'),
      placement: 'right'
    })
  }
  if (!hasRead.value.headerManager) {
    steps.value.push({
      element: '#settingManager',
      title: $t('common.setDailyTrackingTokens'),
      placement: 'bottom'
    })
  }
  if (!steps.value.length || !isVip.value) subDialog.setSkip()
}, { immediate: true })

const { onOpen } = useVIPGuide()

const checkShowGuide = useDebounceFn(() => {
  if (!isVip.value || !steps.value?.length || !document.querySelector('.render-setting.guide')) return // 限制只在列表页展示
  if (~current.value) return // 弹窗已经被打开了，防止被重置回 step 0
  subDialog.setOpen()
}, 500)

function onFinish() {
  subDialog.done()
  steps.value = []
  hasRead.value.headerManager = true
  if (route.name === 'Token') {
    hasRead.value.tokenDetail = true
  } else {
    hasRead.value.list = true
  }
}

onOpen(checkShowGuide)

onMounted(checkShowGuide)
</script>

<template>
  <t-guide
    v-model="current"
    :steps="steps"
    hide-prev
    hide-skip
    @finish="onFinish"
  />
</template>

<style scoped lang="less">

</style>
