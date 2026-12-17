<script setup lang="ts">
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
</script>

<template>
  <div class="flex flex-col gap-16px max-wdith-600px">
    <div>
      <div class="text-body-1b">
        文本
      </div>
      <t-space direction="vertical" class="p-y-16px w-500px">
        <SkeletonText font="text-headline-4" />
        <SkeletonText font="text-body-1" />
        <SkeletonText font="text-body-3" />
      </t-space>
    </div>
    <div>
      <div class="text-body-1b">
        段落
      </div>
      <t-space direction="vertical" class="p-y-16px w-500px">
        <SkeletonParagraph font="text-body-3" row="5" />
      </t-space>
    </div>
    <div>
      <div class="text-body-1b">
        头像
      </div>
      <t-space direction="vertical" class="p-y-16px w-500px">
        <SkeletonCircle size="50" />
      </t-space>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
