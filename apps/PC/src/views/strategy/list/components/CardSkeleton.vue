<script setup lang="ts">
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
</script>

<template>
  <div
    class="p-16px b-1px b-solid border-border-200"
    aria-hidden="true"
  >
    <div class="flex items-center gap-4px">
      <SkeletonText class="w-44px" font="text-caption-2" />
      <SkeletonText class="w-52px" font="text-caption-2" />
    </div>

    <SkeletonText class="mt-8px w-160px" font="text-body-2b" />
    <div class="h-48px">
      <SkeletonParagraph font="text-body-3" row="2" />
    </div>

    <SkeletonText class="mt-8px" font="text-caption-3" height="68px" />

    <div class="mt-8px flex items-center">
      <div class="flex-1 flex flex-col justify-center gap-4px">
        <SkeletonText class="w-56px" font="text-caption-2" />
        <SkeletonText class="w-88px" font="text-body-2b" />
      </div>
      <div class="flex-1 flex flex-col justify-center gap-4px">
        <SkeletonText class="w-48px" font="text-caption-2" />
        <SkeletonText class="w-64px" font="text-body-3b" />
      </div>
      <div class="flex-1 flex flex-col justify-center gap-4px">
        <SkeletonText class="w-40px" font="text-caption-2" />
        <SkeletonText class="w-48px" font="text-body-3b" />
      </div>
    </div>

    <div class="my-16px b-b-1px b-b-solid border-border-200" />
    <SkeletonText class="w-full" font="text-caption-1" height="40px" />
  </div>
</template>
