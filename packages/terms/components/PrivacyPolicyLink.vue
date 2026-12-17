<script setup lang="ts">
import { inject } from 'vue'

const props = defineProps<{
  type: 'invite' | 'privacy'
}>()
const navigate = inject<((url: string) => void) | undefined>('navigate', undefined)
const privacyPolicyUrl = inject<string>('privacyPolicyUrl', '/privacy')
const invitePolicyUrl = inject<string>('invitePolicyUrl', '/invitePrivacy')

function handleClick() {
  if (navigate) {
    if (props.type === 'privacy') {
      navigate(privacyPolicyUrl)
    }
    if (props.type === 'invite') {
      navigate(invitePolicyUrl)
    }
  }
}
</script>

<template>
  <a class="link color-text-brand-1" @click="handleClick">
    <slot />
  </a>
</template>

<style lang="scss" scoped>
.link {
  cursor: pointer;
}
</style>
