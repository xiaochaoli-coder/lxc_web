<script setup lang="ts">
import type { SliderValue } from 'tdesign-vue-next'
import { api_updateAccountConfig } from '@valulu/api/user'
import { watchDebounced } from '@vueuse/core'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

function getDefaultFrom() {
  const defaultForm: any = {
    warnPushSwitch: true,
    warnWindowSwitch: true,
    warnVoiceSwitch: true,
    warnVoiceType: 1,
    warnVoiceSize: 50
  }
  const { userAccountConfig } = userStore.userInfo!
  if (userAccountConfig) {
    Object.keys(defaultForm).forEach(key => {
      defaultForm[key as keyof typeof defaultForm] = userAccountConfig[key as keyof typeof userAccountConfig]
    })
  }
  return defaultForm
}

const form = reactive(getDefaultFrom())

function onSliderChange(value: SliderValue) {
  const audio = new Audio(new URL('@/assets/audio/bell.mp3', import.meta.url).href)
  audio.volume = (value as number) / 100
  audio.play()
}

watchDebounced(form, updateAccountConfig, {
  deep: true,
  debounce: 500
})

async function updateAccountConfig() {
  try {
    await api_updateAccountConfig({
      ...form
    })
    userStore.userInfo!.userAccountConfig = {
      ...userStore.userInfo!.userAccountConfig,
      ...form
    }
  } catch (err) {
    console.error(err)
  }
}
</script>

<template>
  <v-card icon="Sound" :title="$t('user.soundSettings')" class="h-100%">
    <div class="pt-8px flex flex-col gap-24px text-caption-1">
      <div class="flex items-center justify-between">
        {{ $t('user.alertSound') }}
        <t-switch v-model="form.warnVoiceSwitch" />
      </div>

      <div class="m-b-44px flex items-center justify-between">
        {{ $t('user.alertSoundVolume') }}
        <t-slider
          v-model="form.warnVoiceSize"
          class="w-344px!"
          :tooltip-props="{
            placement: 'bottom',
            visible: true,
            overlayInnerStyle: { backgroundColor: 'var(--v-bg-brand-3)', color: 'var(--v-text-static-0)' },
            zIndex: 39,
          }"
          @change-end="onSliderChange"
        />
      </div>
    </div>
  </v-card>
</template>

<style scoped lang="less"></style>
