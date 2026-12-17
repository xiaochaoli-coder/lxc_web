<script setup lang="ts">
import Comment from './Comment.vue'

const props = withDefaults(defineProps<{
  list: any[]
  total?: number | string
  header?: boolean
  divider?: boolean
}>(), {
  header: true,
  divider: true
})
const currentTab = ref<string>('all')
</script>

<template>
  <div class="comment-list-wrapper">
    <div v-if="props.header && Number(props.total) > 0" class="list-header flex items-center justify-between mb-16px">
      <div class="header-tabs flex items-center gap-48px text-body-2 color-text-500">
        <div :class="{ 'text-body-2b color-text-950': currentTab === 'all' }" @click="currentTab = 'all'">
          {{ $t('community.allComments', { count: props.total }) }}
        </div>
        <!-- <div :class="{ 'text-body-2b color-text-950': currentTab === 'forward' }" @click="currentTab = 'forward'">
          {{ $t('community.forwardComments', { count: props.total }) }}
        </div> -->
      </div>
      <div class="header-sort" />
    </div>
    <div class="list-content">
      <template v-for="(item, index) in props.list" :key="item.id">
        <Comment :data="item" :is-first="index === 0" />
        <t-divider v-if="props.divider && index !== props.list.length - 1" />
      </template>
    </div>
  </div>
</template>

<style scoped lang="less"></style>
