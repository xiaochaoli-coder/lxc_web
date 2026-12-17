<script setup lang="tsx">
import type { StepStatus } from 'tdesign-vue-next'
import { I18nT } from 'vue-i18n'
import { openOpenApiDocUrl } from '@/utils'

const CreatProjectDialog = defineAsyncComponent(() => import('../../components/CreatProjectDialog.vue'))
const creatProjectDialogRef = useTemplateRef<InstanceType<typeof CreatProjectDialog>>('creatProjectDialog')

function openDialog() {
  creatProjectDialogRef.value?.open()
}

function renderConfigApiContent() {
  return (
    <div class="text-caption-1 color-text-500">
      <I18nT
        keypath="devPortal.configApiContent"
        v-slots={{
          apiDoc: () => (
            <span
              class="color-text-brand-1 cursor-pointer"
              onClick={() => openOpenApiDocUrl()}
            >
              {$t('devPortal.apiDoc')}
            </span>
          )
        }}
      />
    </div>
  )
}

function renderCreateAppContent() {
  return (
    <div
      class="text-caption-1 color-text-brand-1 cursor-pointer"
      onClick={() => openDialog()}
    >
      <I18nT keypath="devPortal.newApp" />
    </div>
  )
}
const stepOptions = computed(() => [
  { title: $t('devPortal.createApp'), content: renderCreateAppContent, value: 1, status: 'process' as StepStatus },
  { title: $t('devPortal.createKey'), content: $t('devPortal.createKeyDesc'), value: 2, status: 'process' as StepStatus },
  { title: $t('devPortal.configApi'), content: renderConfigApiContent, value: 3, status: 'process' as StepStatus },
  { title: $t('devPortal.startAccess'), content: $t('devPortal.configDoneAccessApi'), value: 4, status: 'process' as StepStatus }
])
</script>

<template>
  <div class="create-app-flow-wrapper w-full">
    <v-card>
      <t-steps
        :options="stepOptions"
        layout="horizontal"
        readonly
      />
    </v-card>
    <CreatProjectDialog ref="creatProjectDialog" />
  </div>
</template>

<style scoped lang="less">
.create-app-flow-wrapper {
  :deep(.t-steps-item__title) {
    color: var(--v-text-950);
  }
}
</style>
