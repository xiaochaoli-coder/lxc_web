<script lang="ts" setup>
import { useUserStore } from '@/stores/user.ts'
import IsLogin from './components/IsLogin'
import NotLogin from './components/NotLogin'

const userStore = useUserStore()
</script>

<template>
  <div class="home">
    <IsLogin v-if="userStore.isLogin" />
    <NotLogin v-else />
  </div>
</template>

<style lang="less" scoped>

</style>
