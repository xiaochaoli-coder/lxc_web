<script lang="ts" setup>
import Agent from './components/Agent.vue'
import Chat from './components/Chat.vue'
import Footer from './components/Footer.vue'
import Home from './components/Home.vue'
import WhyUs from './components/WhyUs.vue'
</script>

<template>
  <div class="agent-hub">
    <Home class="points" />
    <Agent />
    <WhyUs />
    <Chat />
    <Footer />
  </div>
</template>

<style lang="less" scoped>
.agent-hub {
  .points {
    background-image: url('@/assets/images/agentHub/point.light.png');
    background-repeat: repeat;
    background-position: center center;
  }
}

[v-theme='dark'] {
  .agent-hub {
    .points {
      background-image: url('@/assets/images/agentHub/point.dark.png');
    }
  }
}
</style>
