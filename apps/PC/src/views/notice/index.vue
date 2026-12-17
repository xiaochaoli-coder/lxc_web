<script setup lang="ts"></script>

<template>
  <v-page>
    <div class="p-b-16px" style="border-bottom: 1px solid var(--v-bg-200)">
      <div class="text-body-1b color-text-950">
        {{ $t('notice.title') }}
      </div>
      <div class="mt-16px flex items-center gap-8px">
        <v-avatar size="44" />
        <div>
          <div class="text-body-1b color-text-950">
            {{ $t('notice.publisher') }}
          </div>
          <div class="text-caption-1 color-text-500">
            {{ $t('notice.publishTime') }}
          </div>
        </div>
      </div>
    </div>
    <div class="p-y-16px text-catpion-3 color-text-500">
      {{ $t('notice.content.intro') }}
      <br>
      {{ $t('notice.content.benefits') }}
      <br>
      <span>{{ $t('notice.content.analysis.title') }}</span>
      <br>
      <i18n-t keypath="notice.content.analysis.desc" tag="span">
        <template #btcLink>
          <a href="https://www.tradingview.com/symbols/BTCUSD/" target="_blank">BTC/USD</a>
        </template>
      </i18n-t>
      <br>
      <span>{{ $t('notice.content.backtest.title') }}</span>
      <br>
      {{ $t('notice.content.backtest.desc') }}
      <br>
      <span>{{ $t('notice.content.experience.title') }}</span>
      <br>
      {{ $t('notice.content.experience.desc') }}
      <br>
      {{ $t('notice.content.conclusion') }}
    </div>
  </v-page>
</template>

<style scoped lang="less"></style>
