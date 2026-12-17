<script setup lang="ts">
import type { ToggleButtonOption } from '@/components/ToggleButton'
import DarkButton from '@/components/DarkButton'
import LocaleDropdown from '@/components/LocaleDropdown'
import { NativeSvgIcon } from '@/components/SvgIcon'
import ToggleButton from '@/components/ToggleButton'
import { useAppStore } from '@/stores/app'

const props = defineProps<{
  overlayZIndex: number
}>()

const visible = defineModel<boolean>('visible', { required: true })

const appStore = useAppStore()

const localeDropdownZIndex = computed(() => props.overlayZIndex + 50)

const themeOptions = computed<Array<ToggleButtonOption>>(() => [
  {
    icon: 'AngledMoon',
    value: Number(false)
  },
  {
    icon: 'Brightness4',
    value: Number(true)
  }
])
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('common.settings')"
    width="400px"
    placement="center"
    :z-index="props.overlayZIndex"
    :close-on-overlay-click="true"
    attach="body"
    destroy-on-close
    :footer="false"
  >
    <div class="settings">
      <div class="settings-row">
        <div class="settings-label">
          <NativeSvgIcon size="24" icon="Web" />
          {{ $t('my.lang') }}
        </div>
        <LocaleDropdown :popup-z-index="localeDropdownZIndex" />
      </div>
      <div class="settings-row">
        <div class="settings-label">
          <NativeSvgIcon size="24" :icon="appStore.isDark ? 'AngledMoon' : 'Brightness4'" />
          {{ $t('my.theme') }}
        </div>
        <DarkButton>
          <ToggleButton
            :model-value="Number(appStore.isDark)"
            :options="themeOptions"
            size="small"
          />
        </DarkButton>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.settings {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.settings-label {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--v-text-950);
  .text-body-3();
}
</style>
