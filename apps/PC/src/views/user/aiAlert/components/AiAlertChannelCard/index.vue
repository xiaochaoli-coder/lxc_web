<script setup lang="ts">
import type {
  AiAlertChannelCardConfig
} from './types'
import { ChannelType, UserRole } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import SignalTypeTags from './SignalTypeTags.vue'

interface Props {
  config: AiAlertChannelCardConfig
  enabled: boolean
  tgBotBindStatus: boolean
  globalStatus: Record<string, boolean>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  switchChange: [key: ChannelType, value: boolean]
  showMore: []
  openTgBotUnbind: []
  openTgBotBind: []
}>()

const appStore = useAppStore()
const userStore = useUserStore()
const switchValue = computed({
  get: () => props.enabled,
  set: value => {
    emit('switchChange', props.config.key, value)
  }
})
const disabled = computed(() => {
  // 非历史记录时，如果全局历史记录关闭，则禁用
  if (props.config.key !== ChannelType.HISTORY) {
    return !props.globalStatus.history
  }
  return false
})
const isRegular = computed(() => userStore.userRole === UserRole.REGULAR || disabled.value)

async function handleMoreClick() {
  emit('showMore')
}
function openTgBotUnbind() {
  emit('openTgBotUnbind')
}
function openTgBotBind() {
  emit('openTgBotBind')
}
</script>

<template>
  <div class="ai-alert-channel-card">
    <div class="ai-alert-channel-card__header flex items-start justify-between gap-12px">
      <div
        class="ai-alert-channel-card__icon shrink-0 flex items-center justify-center"
      >
        <v-svg-icon
          :icon="config.icon"
          size="16"
          :color="appStore.semanticColor.icon['brand-1']"
        />
      </div>
      <div class="flex flex-col items-end gap-4px shrink-0 cursor-pointer">
        <template v-if="props.config.key === ChannelType.TG">
          <div v-if="props.tgBotBindStatus" class="flex items-center gap-8px">
            <t-switch v-model="switchValue" :disabled="isRegular" />
            <v-svg-icon icon="More" size="22" :color="appStore.semanticColor.icon['950']" @click="openTgBotUnbind" />
          </div>
          <div v-else class="text-caption-1 color-text-brand-1 cursor-pointer" @click="openTgBotBind">
            {{ $t('monitor.addTgBot') }}
          </div>
        </template>
        <template v-else>
          <t-switch v-model="switchValue" :disabled="isRegular" />
        </template>
      </div>
    </div>

    <div class="ai-alert-channel-card__body mt-12px">
      <p class="text-body-3b color-text-950">
        {{ config.title }}
      </p>
      <p class="min-h-42px mt-4px text-caption-1 color-text-500">
        {{ config.description }}
      </p>
    </div>

    <div class="ai-alert-channel-card__signals mt-16px">
      <div class="flex items-center justify-between gap-8px mb-8px">
        <span class="text-caption-1b color-text-950">
          {{ $t('aiTracking.signalTypes') }}
        </span>
        <button
          v-if="props.config.showMore"
          type="button"
          :disabled="userStore.userRole === UserRole.REGULAR"
          class="ai-alert-channel-card__more text-caption-1 color-text-brand-1"
          @click="handleMoreClick"
        >
          {{ $t('common.more') }}
          <v-svg-icon
            icon="TaillessLineArrowRight1"
            size="12"
            :color="appStore.semanticColor.icon['brand-1']"
          />
        </button>
      </div>
      <SignalTypeTags
        :items="config.signalRows"
        :max-rows="2"
      />
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.ai-alert-channel-card {
  padding: 16px;
  border: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
  border-radius: 4px;
  min-width: 0;

  &__icon {
    width: 32px;
    height: 32px;
    border-radius: 4px;
    background: var(--v-bg-brand-1-light);
  }

  &__more {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;

    &:hover {
      opacity: 0.85;
    }
  }
}
</style>
