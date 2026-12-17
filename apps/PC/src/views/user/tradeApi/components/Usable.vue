<script setup lang="ts">
import { IpFeatureCode } from '@valulu/enums'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import Empty from '../overview/components/Empty.vue'

interface Props {
  featureCode?: string
}

const props = withDefaults(defineProps<Props>(), {
  featureCode: IpFeatureCode.API_TRADE
})

const appStore = useAppStore()

const forbidden = computed(() => appStore.isIpFeatureForbidden(props.featureCode))
</script>

<template>
  <template v-if="forbidden">
    <t-alert theme="warning">
      <template #icon>
        <div class="w-20px h-20px mr-8px" />
      </template>
      <template #message>
        <div class="flex flex-items-center gap-8px">
          <SvgIcon
            class="line-height-0"
            icon="WarningTriangle"
            size="20"
            :color="appStore.semanticColor.state.warning['500']"
            :fixed-color="false"
          />
          <span class="text-caption-1b">{{ $t('user.tradeApiIpRestricted') }}</span>
        </div>
      </template>
    </t-alert>
    <Empty class="mt-16px" disabled />
  </template>
  <slot v-else />
</template>
