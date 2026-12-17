<script setup lang="ts">
import type { Social } from '@valulu/config'
import { DC_EN, TG_CN, X_CN, X_EN } from '@valulu/config'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $t, openUrl } from '@/utils'
import { analytics } from '@/utils/analytics'

const emit = defineEmits<{
  close: []
}>()
const appStore = useAppStore()
const zhLinks = [X_CN, TG_CN]
const enLinks = [X_EN, DC_EN]

function platformLabel(link: Social) {
  if (link.title === 'TG')
    return $t('layout.communityPlatformTelegram')
  if (link.title === 'X')
    return $t('layout.communityPlatformX')
  if (link.title === 'DC')
    return $t('layout.communityPlatformDiscord')
  return link.title
}

function analyticsKey(link: Social) {
  if (link.title === 'TG')
    return 6
  if (link.title === 'X')
    return 7
  if (link.title === 'DC')
    return 8
  return 6
}

function handleOpenLink(link: Social) {
  const clickType = analyticsKey(link)
  openUrl(link.url)
  analytics.track('help_click', { click_type: clickType })
  emit('close')
}
</script>

<template>
  <div class="social-links-popup">
    <section class="social-links-popup__section">
      <h3 class="social-links-popup__title">
        {{ $t('layout.communityZh') }}
      </h3>
      <div class="social-links-popup__list">
        <button
          v-for="(link, index) in zhLinks"
          :key="`zh-${index}`"
          type="button"
          class="social-links-popup__link"
          @click="handleOpenLink(link)"
        >
          <span class="social-links-popup__icon" :style="{ background: link.color }">
            <SvgIcon :icon="link.icon" size="20" :color="appStore.semanticColor.icon['static-0']" :fixed-color="false" />
          </span>
          <span class="social-links-popup__label">{{ platformLabel(link) }}</span>
        </button>
      </div>
    </section>
    <section class="social-links-popup__section">
      <h3 class="social-links-popup__title">
        {{ $t('layout.communityEn') }}
      </h3>
      <div class="social-links-popup__list">
        <button
          v-for="(link, index) in enLinks"
          :key="`en-${index}`"
          type="button"
          class="social-links-popup__link"
          @click="handleOpenLink(link)"
        >
          <span class="social-links-popup__icon" :style="{ background: link.color }">
            <SvgIcon :icon="link.icon" size="20" :color="appStore.semanticColor.icon['static-0']" :fixed-color="false" />
          </span>
          <span class="social-links-popup__label">{{ platformLabel(link) }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.social-links-popup {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.social-links-popup__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.social-links-popup__title {
  margin: 0;
  color: var(--v-text-950);
  .text-caption-1b();
}

.social-links-popup__list {
  display: flex;
  gap: 8px;
}

.social-links-popup__link {
  width: 56px;
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.social-links-popup__icon {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.social-links-popup__label {
  width: 100%;
  color: var(--v-text-600);
  text-align: center;
  .text-caption-2();
}
</style>
