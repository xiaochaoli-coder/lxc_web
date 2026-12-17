<script setup lang="ts">
import type { Guide } from '@valulu/guide/types.ts'
import type { TdBreadcrumbItemProps } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

interface Back {
  title: string
  to?: TdBreadcrumbItemProps['to']
}

interface Props {
  title?: string
  guide?: Guide
  backs?: Array<Back>
}

const props = defineProps<Props>()

const route = useRoute()

const defaultTitle = computed(() => typeof route.name === 'string' ? $t(`route.${route.name}`) : route.fullPath)

const GuideDialog = defineAsyncComponent(() => import('@/components/Guide').then(module => module.GuideDialog))
const guideDialogRef = useTemplateRef<InstanceType<typeof GuideDialog>>('guideDialog')

function handleGuideModal() {
  guideDialogRef.value?.open(props.guide)
}

const appStore = useAppStore()
</script>

<template>
  <div class="header">
    <t-breadcrumb v-if="props.backs" style="margin-bottom: 16px;" max-item-width="120">
      <t-breadcrumb-item v-for="(item, index) in props.backs" :key="index" :to="item.to">
        {{ item.title }}
      </t-breadcrumb-item>
    </t-breadcrumb>
    <div class="flex flex-items-center gap-8px">
      <div class="color-text-950 text-body-1b">
        <slot name="title">
          {{ props.title || defaultTitle }}
        </slot>
      </div>
      <SvgIcon
        v-if="props.guide"
        class="cursor-pointer"
        icon="InformationCircle"
        size="20"
        :color="appStore.semanticColor.icon['950']"
        @click="handleGuideModal"
      />
    </div>
    <GuideDialog ref="guideDialog" />
  </div>
</template>

<style scoped lang="less">

</style>
