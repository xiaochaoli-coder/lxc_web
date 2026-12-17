<script setup lang="ts">
import { api_list } from '@valulu/api/openApp'
import { useRequest } from 'alova/client'
import Empty from '@/components/Empty'
import { useUserStore } from '@/stores/user.ts'
import TokenUseChart from '../components/TokenUseChart.vue'
import CreateAppFlow from './components/CreateAppFlow.vue'
import TokenBalance from './components/TokenBalance.vue'
import TokenDetails from './components/TokenDetails.vue'

interface Props {
  devType?: 'openApi' | 'valueClaw'
}

const props = withDefaults(defineProps<Props>(), {
  devType: 'valueClaw'
})

const emit = defineEmits<{
  (e: 'openSuggestionDialog'): void
}>()

const CreatProjectDialog = defineAsyncComponent(() => import('../components/CreatProjectDialog.vue'))
const creatProjectDialogRef = useTemplateRef<InstanceType<typeof CreatProjectDialog>>('creatProjectDialog')

function openDialog() {
  creatProjectDialogRef.value?.open()
}

const router = useRouter()

function handleLogin() {
  router.push({ name: 'Login' })
}

const userStore = useUserStore()

const { loading, data, send } = useRequest(api_list, {
  initialData: () => [],
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

function openSuggestionDialog() {
  emit('openSuggestionDialog')
}
</script>

<template>
  <div class="home-preview-wrapper flex flex-col gap-20px w-full">
    <div v-if="devType === 'openApi'" class="create-app-flow">
      <CreateAppFlow />
    </div>
    <template v-if="loading || data.length || (devType === 'valueClaw' && userStore.isLogin)">
      <div class="app-token-preview flex justify-between gap-20px">
        <div class="app-token-balance min-w-375px">
          <TokenBalance :dev-type="devType" @open-suggestion-dialog="openSuggestionDialog" />
        </div>
        <div class="flex-1 min-w-0 app-token-use-chart">
          <TokenUseChart :title="devType === 'openApi' ? $t('devPortal.tokenConsumptionTrend') : $t('devPortal.tokenConsumptionTrendValueClaw')" :dev-type="devType" />
        </div>
      </div>
      <div class="app-token-details">
        <TokenDetails :dev-type="devType" />
      </div>
    </template>
    <Empty v-else class="mt-80px">
      <template #tip>
        <t-button v-if="userStore.isLogin && devType === 'openApi'" style="margin-top: 20px;" @click="openDialog">
          {{ $t('devPortal.createApp') }}
        </t-button>
        <t-button v-else style="margin-top: 20px;" @click="handleLogin">
          {{ $t('login.goToLogin') }}
        </t-button>
      </template>
    </Empty>
    <CreatProjectDialog ref="creatProjectDialog" @success="send" />
  </div>
</template>

<style scoped lang="less">
.xs,
.sm {
  .home-preview-wrapper {
    .app-token-preview {
      flex-direction: column;
      gap: 20px;
    }
    .app-token-balance {
      width: 100%;
    }
    .app-token-use-chart {
      width: 100%;
    }
  }
}
</style>
