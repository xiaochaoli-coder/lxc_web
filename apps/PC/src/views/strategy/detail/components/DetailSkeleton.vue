<script setup lang="ts">
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'

const marketItems = Array.from({ length: 6 }, (_, index) => index)
const monthlyColumns = Array.from({ length: 12 }, (_, index) => index)
const monthlyRows = Array.from({ length: 3 }, (_, index) => index)
</script>

<template>
  <div class="flex flex-col gap-16px" aria-hidden="true">
    <div
      class="flex flex-col items-stretch gap-16px xl:flex-row xl:items-center xl:justify-between xl:gap-200px"
    >
      <div class="min-w-0 xl:flex-1">
        <SkeletonText class="w-160px" font="text-body-2b" />
        <SkeletonText class="mt-8px max-w-480px" font="text-body-3" />
      </div>
      <div
        class="flex flex-col items-stretch gap-16px sm:flex-row sm:items-center xl:shrink-0"
      >
        <SkeletonText class="h-32px w-full sm:w-160px" font="text-body-3" />
        <SkeletonText class="h-32px w-full sm:w-160px" font="text-body-3" />
      </div>
    </div>

    <div
      class="grid grid-cols-2 gap-16px p-20px b-solid b-1px border-border-200 md:grid-cols-3 xl:grid-cols-6"
    >
      <div v-for="item in marketItems" :key="item" class="min-w-0">
        <SkeletonText class="w-56px" font="text-caption-2" />
        <SkeletonText class="mt-4px w-88px" font="text-caption-1b" />
      </div>
    </div>

    <div class="p-20px b-solid b-1px border-border-200">
      <SkeletonText class="w-72px" font="text-body-3" />
      <div class="mt-12px h-212px flex flex-col justify-around">
        <SkeletonParagraph font="text-body-3" row="7" />
      </div>
      <SkeletonText class="mt-12px w-112px" font="text-body-3" />
    </div>

    <div class="h-300px flex flex-col p-20px b-solid b-1px border-border-200">
      <SkeletonText class="w-80px" font="text-body-3b" />
      <div class="mt-16px min-h-0 flex flex-1 flex-col justify-around">
        <SkeletonParagraph font="text-body-3" row="8" />
      </div>
    </div>

    <div class="overflow-hidden p-20px b-solid b-1px border-border-200">
      <SkeletonText class="w-80px" font="text-body-3b" />
      <div class="monthly-return-grid mt-16px">
        <div class="h-14px" aria-hidden="true" />
        <SkeletonText
          v-for="item in monthlyColumns"
          :key="`header-${item}`"
          font="text-caption-3b"
        />

        <template v-for="row in monthlyRows" :key="row">
          <SkeletonText class="w-36px" font="text-caption-3b" />
          <SkeletonText
            v-for="column in monthlyColumns"
            :key="`${row}-${column}`"
            font="text-caption-3b"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.monthly-return-grid {
  display: grid;
  grid-template-columns: 36px repeat(12, minmax(40px, 1fr));
  gap: 4px;
}
</style>
