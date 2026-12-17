<script setup lang="ts">
import type { MenuItem } from '@/components/Menu'
import Menu from '@/components/Menu'

definePage({
  layout: false
})

const menus = computed<MenuItem[]>(() => [
  {
    title: $t('my.terms'),
    icon: 'Terms',
    link: '/pages/about/terms/terms'
  },
  {
    title: $t('my.privacy'),
    icon: 'Privacy',
    link: '/pages/about/terms/privacy'
  },
  {
    title: $t('my.contact'),
    icon: 'Phone',
    link: '/pages/about/contact/index'
  }
])
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('my.about') }}
    </template>
    <Menu :data="menus" />
  </uni-layout>
</template>

<style lang="scss" scoped></style>
