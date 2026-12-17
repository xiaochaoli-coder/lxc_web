<script setup lang="ts">
import Page from '@/components/Page'
import { $t } from '@/utils'
import Header from '@/views/home/components/Header.vue'
</script>

<template>
  <div class="flag">
    <Page class="w-full">
      <Header :title="$t('home.flag')" :intro="$t('home.flagTip')" />
      <div class="image">
        <img class="px-40px w-full max-w-640px" src="@/assets/images/home/flag.png" alt="">
      </div>
    </Page>
  </div>
</template>

<style scoped lang="less">
.flag {
  padding-top: 64px;
  display: flex;
  flex-direction: column;
  align-items: center;

  .image {
    width: 100%;
    margin-top: 64px;
    height: 512px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .lg {
    .image {
      margin-top: 64px;
      height: 512px;
    }
  }

  .md {
    .image {
      margin-top: 24px;
      height: 512px;
    }
  }

  .sm {
    .image {
      margin: 48px 0;
      height: unset;
    }
  }
}
</style>
