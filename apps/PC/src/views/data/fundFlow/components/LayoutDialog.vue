<script setup lang="tsx">
import type { Time } from '@/components/TimeSelect'
import { api_getTradePageTime } from '@valulu/api/trade'
import { useRequest } from 'alova/client'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import ScrollView from '@/components/ScrollView/index.ts'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag/index.ts'
import { useAppStore } from '@/stores/app.ts'
import { $t, filterTimeRanges, formatTime } from '@/utils'

interface Props {
  sort?: 'asc' | 'desc'
  max?: number
  timeFilter?: {
    target?: string
    targetBefore?: boolean
  }
}

const props = withDefaults(defineProps<Props>(), {
  sort: 'asc'
})

const emit = defineEmits<{
  change: [Array<Time>]
}>()

const visible = ref(false)

const data = ref<Array<Time>>([])
const { loading, send } = useRequest(api_getTradePageTime, {
  initialData: () => []
}).onSuccess(res => {
  const list = filterTimeRanges((res.data || []), props.timeFilter?.target, props.timeFilter?.targetBefore) as Array<Time>
  if (props.sort === 'asc') {
    data.value = [...list].reverse()
  } else {
    data.value = [...list]
  }
})

const max = computed(() => {
  if (props.max) return props.max
  else return data.value.length
})

const TagList = computed(() => data.value.map(v => ({
  label: formatTime(v),
  value: v
})))

const checkTagKeyList = ref<Array<Time>>([]) // 需要单独控制 checkbox 的勾选
const checkTagList = computed(() => checkTagKeyList.value.map(v => ({
  label: formatTime(v),
  value: v
})))

// 确保顺序
watchEffect(() => {
  const _checkTagKeyList = [...checkTagKeyList.value]
  checkTagKeyList.value = data.value.filter(v => _checkTagKeyList.includes(v))
})

const appStore = useAppStore()

async function open(tagList: Array<Time>) {
  visible.value = true
  checkTagKeyList.value = [...tagList]
}

function close() {
  visible.value = false
  setTimeout(() => {
    checkTagKeyList.value.length = 0
  }, 300)
}

function handleConfirm() {
  if (!checkTagKeyList.value.length) {
    const dialog = ConfirmDialog({
      type: 'warning',
      title: $t('common.tips'),
      content: $t('common.minFieldsRequired', { min: 1 }),
      confirmBtn: $t('common.confirm'),
      cancelBtn: null,
      onConfirm: () => {
        dialog.destroy()
      }
    })
    return
  }
  emit('change', [...checkTagKeyList.value])
  close()
}

defineExpose({
  open,
  close
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('fundFlow.selectTime')"
    :cancel-btn="$t('common.cancel')"
    :confirm-btn="$t('common.confirm')"
    width="440"
    destroy-on-close
    @close="close"
    @confirm="handleConfirm"
  >
    <template #closeBtn>
      <SvgIcon icon="Delete1" size="24" :color="appStore.semanticColor.icon['950']" />
    </template>
    <template #cancelBtn>
      <t-button theme="default" variant="outline" @click="close">
        {{ $t('common.cancel') }}
      </t-button>
    </template>
    <div class="text-body-3 color-text-600">
      {{ $t('fundFlow.selectTimeTip') }}
    </div>
    <t-divider />
    <div class="layout-dialog">
      <ScrollView class="h-400px">
        <t-checkbox-group
          v-model="checkTagKeyList"
          :max
          style="display: block"
        >
          <div v-for="item in TagList" :key="item.value">
            <t-checkbox :value="item.value">
              <div class="text-caption-1 color-text-600">
                {{ item.label }}
              </div>
            </t-checkbox>
          </div>
        </t-checkbox-group>
      </ScrollView>
      <t-divider />
      <div class="flex flex-wrap gap-8px">
        <Tag v-for="item in checkTagList" :key="item.value" theme="info">
          {{ item.label }}
        </Tag>
      </div>
    </div>
  </t-dialog>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.layout-dialog {
  :deep(.t-checkbox) {
    padding: 8px;
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
    justify-content: space-between;
  }

  :deep(.t-checkbox:hover) {
    background: var(--v-bg-100);
  }
}
</style>
