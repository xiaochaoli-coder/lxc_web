<script setup lang="ts">
import { $t } from '@/utils'

const emit = defineEmits(['change'])

const agreement = ref(false)

watch(agreement, newVal => {
  emit('change', newVal)
})

const router = useRouter()

function handleTerms() {
  router.push('/pages/about/terms/terms')
}

function handleInvitePolicy() {
  router.push('/pages/about/terms/invitePrivacy')
}
</script>

<template>
  <view class="flex gap-16rpx">
    <wd-checkbox v-model="agreement" class="flex-shrink-0" />
    <view>
      <text class="text-caption-1 color-text-950">
        {{ $t('login.termsOfService') }}
      </text>
      <text class="color-text-brand-1" @click.stop="handleTerms">
        {{ $t('login.terms') }}
      </text>
      <text>&nbsp;</text>
      <text class="color-text-brand-1" @click.stop="handleInvitePolicy">
        {{ $t('login.invitePolicy') }}
      </text>
    </view>
  </view>
</template>

<style lang="less" scoped></style>
