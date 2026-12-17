<script setup lang="ts">
import { HighlightBoxGroup } from '../HighlightBox'
import Flag from './Flag.vue'
import Main from './Main.vue'
import PrecisionAndSpeed from './Precision&Speed.vue'
import Radar from './Radar.vue'
import TodayTrend from './TodayTrend'
import Trending from './Trending.vue'
// import Unlock from './Unlock.vue'
</script>

<template>
  <div class="home">
    <Main />
    <Trending />
    <TodayTrend />
    <Radar />
    <HighlightBoxGroup>
      <PrecisionAndSpeed />
      <Flag />
    </HighlightBoxGroup>
    <!--    <FAQs /> -->
    <!--    <Unlock /> -->
  </div>
</template>

<style scoped lang="less"></style>
