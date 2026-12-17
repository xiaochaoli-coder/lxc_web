<script setup lang="ts">
import Account from './components/Account.vue'
import BasicInfo from './components/BasicInfo.vue'
import Password from './components/Password.vue'
</script>

<template>
  <div class="flex flex-col gap-16px">
    <BasicInfo />
    <Account />
    <Password />
  </div>
</template>

<style scoped lang="less">

</style>
