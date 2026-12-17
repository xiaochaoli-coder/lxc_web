<script setup lang="ts">
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const appStore = useAppStore()
const userStore = useUserStore()

const progressBars = computed(() => {
  return [
    {
      color: 'var(--v-state-error-500)',
      label: $t('user.passwordWeak')
    },
    {
      color: 'var(--v-state-warning-500)',
      label: $t('user.passwordMedium')
    },
    {
      color: 'var(--v-state-success-500)',
      label: $t('user.passwordStrong')
    }
  ]
})

const progressBarIndex = computed(() => {
  const passwordStrength = userStore.userInfo?.passwordStrength

  if (passwordStrength) {
    if (passwordStrength <= 40) return 0
    if (passwordStrength <= 70) return 1
    if (passwordStrength <= 100) return 2
  }

  return 0
})

const dialogVisible = ref(false)

function handlePassword() {
  if (!userStore.userInfo?.email) {
    MessagePlugin.warning($t('user.bindEmailFirst'))
    return
  }

  dialogVisible.value = true
}
</script>

<template>
  <v-card icon="PadlockSquare1" :title="$t('user.passwordSetting')">
    <div class="flex gap-16px">
      <div class="flex-1 flex flex-col gap-12px">
        <div class="flex items-center gap-4px">
          <div class="text-caption-1b flex-[0_0_160px]">
            {{ $t("user.passwordStrength") }}
          </div>
          <div class="flex items-center gap-16px">
            <div class="progress">
              <div
                v-for="(item, index) in progressBars"
                :key="index"
                class="progress__bar"
                :style="{ background: item.color }"
              >
                <div
                  v-if="index === progressBarIndex"
                  class="label text-caption-1b"
                  :style="{ 'background': item.color, '--bg-color': item.color }"
                >
                  {{ item.label }}
                </div>
              </div>
            </div>
            <div
              class="flex justify-center items-center w-36px h-36px bg-bg-50 cursor-pointer"
              @click="handlePassword"
            >
              <v-svg-icon
                icon="PencilSquare"
                size="18"
                :fixed-color="false"
                :color="appStore.semanticColor.icon['400']"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <t-dialog
      v-model:visible="dialogVisible"
      placement="center"
      :footer="false"
      :header="$t('login.resetPassword')"
    >
      <v-password-form
        v-if="dialogVisible"
        :phone-or-email="userStore.userInfo?.email || userStore.userInfo?.username"
      />
    </t-dialog>
  </v-card>
</template>

<style scoped lang="less">
.progress {
  height: 36px;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  &__bar {
    position: relative;
    width: 82px;
    height: 4px;
    .label {
      position: absolute;
      bottom: 14px;
      left: 50%;
      transform: translateX(-50%);
      padding: 0 6px;
      height: 20px;
      color: var(--v-text-static-0);
      &::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: -4px;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 4px solid transparent;
        border-right: 4px solid transparent;
        border-top: 4px solid var(--bg-color);
      }
    }
  }
}
</style>
