<script setup lang="ts">
import { api_getTradeApiSecurityStatus } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import { useAppStore } from '@/stores/app'
import Usable from '../components/Usable.vue'
import PasswordDialog from './components/Password.vue'

const PASSWORD_MASK = '************'

const appStore = useAppStore()
const passwordDialogRef = ref<InstanceType<typeof PasswordDialog>>()
const { data: securityInfo, loading, send: fetchSecurityInfo } = useRequest(
  () => api_getTradeApiSecurityStatus(),
  {
    initialData: () => ({
      set: false,
      status: null
    })
  }
)

const passwordDisplay = computed(() =>
  securityInfo.value.set ? PASSWORD_MASK : '--'
)
function handleActionClick(type: 'set' | 'edit' | 'reset') {
  passwordDialogRef.value?.open(type)
}
function handleDelete() {
  passwordDialogRef.value?.open('delete')
}
</script>

<template>
  <div class="trade-api-security-setting">
    <Usable>
      <v-card
        :no-border="false"
        :background-color="appStore.semanticColor.bg['000']"
        class="security-setting-card"
      >
        <template #title>
          <div class="security-setting-card__title flex items-center gap-8px">
            <v-svg-icon
              icon="PadlockSquare1"
              :size="28"
              :fixed-color="false"
              :color="appStore.semanticColor.text['brand-1']"
            />
            <span class="text-body-1b color-text-950">{{ $t('user.passwordSetting') }}</span>
          </div>
        </template>

        <t-loading :loading="loading">
          <div class="security-setting-row flex items-center gap-4px">
            <div class="security-setting-row__label text-caption-1b color-text-950">
              {{ $t('user.tradeApiTradingPassword') }}
            </div>
            <div class="security-setting-row__field flex-1 min-w-0">
              <div
                v-if="securityInfo.set"
                class="flex items-center gap-12px"
              >
                <div class="flex-1 min-w-0 security-setting-row__display flex items-center justify-between">
                  <span class="text-caption-1 color-text-950">{{ passwordDisplay }}</span>
                  <v-svg-icon
                    class="security-setting-row__action cursor-pointer flex-shrink-0"
                    icon="PencilSquare"
                    size="18"
                    :fixed-color="false"
                    :color="appStore.semanticColor.icon['400']"
                    @click="handleActionClick('edit')"
                  />
                </div>
                <t-button variant="outline" theme="primary" @click="handleActionClick('reset')">
                  {{ $t('user.resetTradePassword') }}
                </t-button>
                <t-button variant="outline" theme="danger" @click="handleDelete">
                  {{ $t('common.delete') }}
                </t-button>
              </div>
              <div v-else>
                <t-button theme="primary" @click="handleActionClick('set')">
                  {{ $t('user.setTradePassword') }}
                </t-button>
              </div>
            </div>
          </div>
        </t-loading>
      </v-card>
      <PasswordDialog ref="passwordDialogRef" @success="fetchSecurityInfo" />
    </Usable>
  </div>
</template>

<style scoped lang="less">
.trade-api-security-setting {
  max-width: 100%;
}

.security-setting-card {
  :deep(> div:first-child) {
    margin-bottom: 0;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--v-border-200);
  }
}

.security-setting-row {
  padding-top: 16px;

  &__label {
    flex: 0 0 160px;
  }

  &__display {
    min-height: 36px;
    padding: 0 8px;
    background-color: var(--v-bg-50);
    gap: 8px;
  }

  &__action {
    flex-shrink: 0;
  }

  :deep(.t-input) {
    background-color: transparent;
    border: none;
    box-shadow: none;
  }
}
</style>
