<script setup lang="ts">
const options = [
  {
    label: '2022-01-01',
    content: '事件一'
  },
  {
    label: '2022-02-01',
    content: '事件二'
  },
  {
    label: '2022-03-01',
    content: '事件三'
  },
  {
    label: '2022-04-01',
    content: '事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四事件四'
  }
]
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <t-timeline mode="same">
        <t-timeline-item v-for="(item, index) in options" :key="index" :label="item.label" label-align="left" dot-color="primary">
          {{ item.content }}
        </t-timeline-item>
      </t-timeline>

      <t-timeline mode="same">
        <t-timeline-item v-for="(item, index) in options" :key="index" :label="false" dot-color="primary">
          {{ item.content }}
        </t-timeline-item>
      </t-timeline>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
