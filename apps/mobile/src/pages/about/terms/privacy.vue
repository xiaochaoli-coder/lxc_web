<script setup lang="ts">
import TermsAndPrivacy from './components/TermsAndPrivacy.vue'

definePage({
  layout: false
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('login.privacyPolicy') }}
    </template>
    <TermsAndPrivacy type="privacy" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
