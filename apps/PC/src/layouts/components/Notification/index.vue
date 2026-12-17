<script setup lang="ts">
import SvgIcon from '@/components/SvgIcon/index.ts'
import Tabs from '@/components/Tabs/index.ts'
import { FadeTransition } from '@/components/Transition'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'
import AITracking from './AITracking.vue'
import System from './System.vue'
import Update from './Update.vue'
import User from './User.vue'

const emit = defineEmits<{
  close: []
}>()

const appStore = useAppStore()

const options = computed(() => [
  {
    label: $t('layout.AITracking'),
    value: 'AITracking',
    component: AITracking
  },
  {
    label: $t('layout.system'),
    value: 'system',
    component: System
  },
  {
    label: $t('layout.update'),
    value: 'update',
    component: Update
  },
  {
    label: $t('layout.my'),
    value: 'user',
    component: User
  }
])

const current = ref('AITracking')

const component = computed(() => options.value.find(v => v.value === current.value)!.component)

const router = useRouter()

function handleSetting() {
  router.push({ path: '/user/message' })
  handleClose()
}

function handleClose() {
  emit('close')
}

function onOrderClick() {
  router.push({ path: '/user/order' })
  handleClose()
}

function onBenefitsCenterClick() {
  router.push({ path: '/user/benefits' })
  handleClose()
}
</script>

<template>
  <div class="notification">
    <div class="header">
      <div class="text-body-2b color-text-950">
        {{ $t('layout.notifications') }}
      </div>
      <div class="header_options left-0">
        <SvgIcon
          class="cursor-pointer"
          icon="Cog"
          size="24"
          :color="appStore.semanticColor.icon['950']"
          @click="handleSetting"
        />
      </div>
      <div class="header_options right-0">
        <SvgIcon
          class="cursor-pointer"
          icon="Delete1"
          size="24"
          :color="appStore.semanticColor.icon['950']"
          @click="handleClose"
        />
      </div>
    </div>
    <div class="mt-24px tabs">
      <Tabs v-model="current" class="mt-16px" :options size="small" />
    </div>
    <div class="mt-16px list">
      <FadeTransition>
        <component :is="component" @order-click="onOrderClick" @benefits-center-click="onBenefitsCenterClick" />
      </FadeTransition>
    </div>
  </div>
</template>

<style scoped lang="less">
.notification {
  width: 440px;
  height: 740px;
  max-height: calc(100vh - 100px);
  padding: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .header {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    &_options {
      display: flex;
      align-items: center;
      justify-content: center;
      position: absolute;
    }
  }

  .list {
    flex: 1;
    overflow: hidden;
  }
}
</style>
