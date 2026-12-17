<script setup lang="ts">
import type { DropdownOption } from 'tdesign-vue-next'
import { api_getTradeApiOverviewList } from '@valulu/api/tradeApi'
import { useElementSize } from '@vueuse/core'
import { useRequest } from 'alova/client'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import ApiEditDialog from '../../api/components/ApiEditDialog.vue'

interface TradeApiTab {
  name: string
  id: string
}
const emit = defineEmits<{
  (e: 'update:activeApiId', value: string | null): void
}>()
const apiList = ref<TradeApiTab[]>([])
const OVERFLOW_TRIGGER_WIDTH = 68
const appStore = useAppStore()
const activeApiId = defineModel<string | null>('activeApiId', { required: true })
const apiHeaderWrapperRef = useTemplateRef<HTMLDivElement>('apiHeaderWrapper')
const hideHeaderRef = useTemplateRef<HTMLDivElement>('hideHeader')
const { width: wrapperWidth } = useElementSize(apiHeaderWrapperRef)
const { loading, send } = useRequest(
  () => api_getTradeApiOverviewList(),
  {
    initialData: [],
    data: (response: any) => response
  }
).onSuccess(({ data }: { data: any }) => {
  apiList.value = data.filter((item: any) => item.credentialId !== 'OTHER').sort((a: any, b: any) => b.isDefault - a.isDefault).map((item: any) => ({
    name: item.label,
    id: item.credentialId
  }))
  activeApiId.value = apiList.value[0]?.id ?? null
})
const itemWidths = ref<number[]>([])

watch([apiList, () => appStore.locale], async () => {
  await nextTick()
  if (!hideHeaderRef.value) return
  itemWidths.value = [...hideHeaderRef.value.children].map(child => (child as HTMLDivElement).offsetWidth)
}, { immediate: true })

function getItemWidthById(id: string) {
  const index = apiList.value.findIndex(item => item.id === id)
  if (index < 0) return 0
  return itemWidths.value[index] ?? 0
}

function sumItemWidths(items: TradeApiTab[]) {
  return items.reduce((sum, item) => sum + getItemWidthById(item.id), 0)
}

function countPrefixVisible(availableWidth: number) {
  let totalWidth = 0
  let visibleCount = 0

  for (let index = 0; index < apiList.value.length; index++) {
    const width = itemWidths.value[index]
    if (totalWidth + width <= availableWidth) {
      totalWidth += width
      visibleCount++
    } else {
      break
    }
  }

  return visibleCount
}

const showApiList = computed(() => {
  if (!wrapperWidth.value || !apiList.value.length || !itemWidths.value.length) {
    return apiList.value
  }

  const availableWidth = wrapperWidth.value - OVERFLOW_TRIGGER_WIDTH
  const visibleCount = countPrefixVisible(availableWidth)

  if (visibleCount >= apiList.value.length) {
    return apiList.value
  }

  const activeIndex = apiList.value.findIndex(item => item.id === activeApiId.value)
  if (activeIndex < visibleCount) {
    return apiList.value.slice(0, visibleCount)
  }

  const activeItem = apiList.value[activeIndex]
  if (!activeItem) return apiList.value.slice(0, visibleCount)

  // 选中项在折叠区：用实际宽度校验，逐步缩短前缀直至「前缀 + 选中项」不超出容器
  let prefixCount = visibleCount - 1
  while (prefixCount >= 0) {
    const candidate = [...apiList.value.slice(0, prefixCount), activeItem]
    if (sumItemWidths(candidate) <= availableWidth) {
      return candidate
    }
    prefixCount--
  }

  return [activeItem]
})

const moreApiList = computed(() => {
  const shownIds = new Set(showApiList.value.map(item => item.id))
  return apiList.value.filter(item => !shownIds.has(item.id))
})

function handleSelectApi(item: TradeApiTab) {
  activeApiId.value = item.id
}

function handleSelectFromMore(data: DropdownOption) {
  const item = apiList.value.find(api => api.id === data.value)
  if (item) handleSelectApi(item)
}
const apiEditDialogRef = useTemplateRef<InstanceType<typeof ApiEditDialog>>('apiEditDialogRef')
async function handleEditApiName(item: TradeApiTab) {
  apiEditDialogRef.value?.open(item.name, item.id)
}
</script>

<template>
  <div
    ref="apiHeaderWrapper"
    class="api-header-wrapper flex items-center"
  >
    <div ref="hideHeader" class="hide-header flex items-center">
      <div
        v-for="item in apiList"
        :key="item.id"
        class="api-header-item flex items-center gap-8px p-16px"
      >
        <v-svg-icon icon="Bitget" size="24" />
        <p class="api-name text-body-3b color-text-950">
          {{ item.name }}
        </p>
        <v-svg-icon icon="More" size="24" :color="appStore.semanticColor.icon['950']" />
      </div>
    </div>
    <template v-if="loading">
      <div v-for="i in 5" :key="i">
        <div class="api-header-item flex items-center gap-8px p-16px">
          <SkeletonCircle size="28" />
          <SkeletonText class="w-80px" font="text-body-3" />
          <v-svg-icon icon="More" size="24" :color="appStore.semanticColor.icon['950']" />
        </div>
      </div>
    </template>
    <div v-else class="api-header-tab flex items-center">
      <div
        v-for="item in showApiList"
        :key="item.id"
        class="api-header-item flex items-center gap-8px p-16px cursor-pointer"
        :class="activeApiId === item.id && 'active'"
        @click="handleSelectApi(item)"
      >
        <v-svg-icon icon="Bitget" size="24" />
        <p class="api-name text-body-3b color-text-950">
          {{ item.name }}
        </p>
        <t-dropdown
          trigger="click"
          :min-column-width="120"
          :max-column-width="120"
        >
          <v-svg-icon
            icon="More"
            size="24"
            :color="appStore.semanticColor.icon['950']"
            @click.stop
          />
          <t-dropdown-menu>
            <t-dropdown-item @click="handleEditApiName(item)">
              <div class="flex items-center gap-8px">
                <v-svg-icon icon="PencilSquare" size="24" :color="appStore.semanticColor.icon['950']" />
                {{ $t('user.editTradeApiName') }}
              </div>
            </t-dropdown-item>
          </t-dropdown-menu>
        </t-dropdown>
      </div>
      <t-dropdown v-if="moreApiList.length" @click="handleSelectFromMore">
        <div class="api-header-item api-header-overflow flex items-center justify-center cursor-pointer">
          <v-svg-icon icon="Down" size="14" :color="appStore.semanticColor.icon['600']" />
        </div>
        <t-dropdown-menu>
          <t-dropdown-item
            v-for="item in moreApiList"
            :key="item.id"
            :value="item.id"
            :style="activeApiId === item.id && 'background-color: var(--v-bg-brand-1-light);'"
          >
            <div class="hide-header-item flex items-center gap-8px">
              <v-svg-icon icon="Bitget" size="24" />
              <span :class="activeApiId === item.id && 'color-text-brand-1'">
                {{ item.name }}
              </span>
            </div>
          </t-dropdown-item>
        </t-dropdown-menu>
      </t-dropdown>
    </div>
    <ApiEditDialog ref="apiEditDialogRef" @success="send" />
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin.less';

.api-header-wrapper {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  position: relative;

  .hide-header {
    position: absolute;
    display: flex;
    opacity: 0;
    pointer-events: none;
  }

  .api-header-tab {
    display: flex;
    max-width: 100%;
  }

  .api-header-item {
    border: 1px solid var(--v-border-200);
    border-right: none;
    background: var(--v-bg-000);
    text-wrap: nowrap;
    transition: background 0.3s ease;

    &:hover {
      background: var(--v-bg-50);
    }

    &:last-child {
      border-right: 1px solid var(--v-border-200);
    }

    &.active {
      background-color: var(--v-bg-brand-1-light);
    }

    .api-name {
      max-width: 120px;
      .text-overflow-ellipsis(1);
    }
  }
  .hide-header-item {
    max-width: 120px;
    .text-overflow-ellipsis(1);
  }

  .api-header-overflow {
    height: 58px;
    min-width: 68px;
    padding: 0 8px;
  }
}
</style>
