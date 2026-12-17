<script setup lang="ts">
import TermsAndPrivacy from './components/TermsAndPrivacy.vue'

definePage({
  layout: false
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('login.terms') }}
    </template>
    <TermsAndPrivacy type="terms" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
