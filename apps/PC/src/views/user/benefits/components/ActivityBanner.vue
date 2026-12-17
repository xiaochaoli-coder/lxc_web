<script lang="ts" setup>
</script>

<template>
  <div class="activity-banner relative overflow-hidden flex items-center justify-between px-48px">
    <div class="flex flex-col gap-12px min-w-0 relative z-1">
      <div class="flex items-start">
        <h1 class="text-headline-2 color-text-brand-1">
          {{ $t('benefit.activityBannerTitle') }}
        </h1>
        <v-svg-icon
          class="mt-4px shrink-0"
          icon="AiSparkStarlight"
          size="52px"
          color="var(--v-icon-brand-1)"
        />
      </div>
      <p class="text-caption-1 color-text-500">
        {{ $t('benefit.activityBannerDesc') }}
      </p>
    </div>
    <img
      class="activity-banner__mascot shrink-0"
      src="@/assets/images/benefits/banner.png"
      alt=""
    >
  </div>
</template>

<style scoped lang="less">
.activity-banner {
  min-height: 160px;
  background: var(--v-bg-brand-1-light);

  &__mascot {
    width: 176px;
    height: 120px;
    object-fit: contain;
    pointer-events: none;
  }
}
</style>
