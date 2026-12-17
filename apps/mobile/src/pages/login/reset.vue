<script setup lang="ts">
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { $t } from '@/utils'
import LoginPage from './components/LoginPage.vue'

definePage({
  layout: false
})

const router = useRouter()

function goToLogin() {
  router.replace('/pages/login/login')
}

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Login/Reset',
    title: 'Reset'
  })
})
</script>

<template>
  <uni-layout name="default">
    <template #navbar.options>
      <text class="text-body-3 color-text-brand-1" @click="goToLogin">
        {{ $t('login.login') }}
      </text>
    </template>
    <template #default>
      <LoginPage reset>
        <v-reset-password />
      </LoginPage>
    </template>
  </uni-layout>
</template>

<style lang="less" scoped></style>
