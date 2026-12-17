<script setup lang="ts">
import { StorageKeyType } from '@valulu/enums'
import { useLocalStorage } from '@vueuse/core'
import { useArrayDifference } from '@vueuse/shared'
import { useAppStore } from '@/stores/app'
import { formatTime } from '@/utils/index'
import { postTvChartCacheResolution } from '@/views/appTvChart/bridge/post'

interface Option {
  label: string
  value: string
}

const emits = defineEmits(['change'])

const resolution = useLocalStorage<string>(StorageKeyType.TV_RESOLUTION, '1')

const resolutions = useLocalStorage<string[]>(StorageKeyType.TV_RESOLUTIONS, [
  '1S',
  '1',
  '15',
  '60',
  '240',
  '1D'
])

const appStore = useAppStore()

const popupVisible = ref(false)

const isEdit = ref(false)

const ConstantOptions = computed<Option[]>(() => {
  return [
    {
      label: formatTime('s1'),
      value: '1S'
    },
    {
      label: formatTime('s30'),
      value: '30S'
    },
    {
      label: formatTime('m1'),
      value: '1'
    },
    {
      label: formatTime('m3'),
      value: '3'
    },
    {
      label: formatTime('m5'),
      value: '5'
    },
    {
      label: formatTime('m15'),
      value: '15'
    },
    {
      label: formatTime('m30'),
      value: '30'
    },
    {
      label: formatTime('H1'),
      value: '60'
    },
    {
      label: formatTime('H2'),
      value: '120'
    },
    {
      label: formatTime('H4'),
      value: '240'
    },
    {
      label: formatTime('H8'),
      value: '480'
    },
    {
      label: formatTime('H12'),
      value: '720'
    },
    {
      label: formatTime('D1'),
      value: '1D'
    },
    {
      label: formatTime('D3'),
      value: '3D'
    },
    {
      label: formatTime('W1'),
      value: '1W'
    },
    {
      label: formatTime('M1'),
      value: '1M'
    }
  ]
})

const ConstantValues = computed(() =>
  ConstantOptions.value.map(item => item.value)
)

const selectedValues = ref<string[]>([])
const unselectedValues = useArrayDifference(ConstantValues, selectedValues)
const selectedOptions = computed(() =>
  ConstantOptions.value.filter(item =>
    selectedValues.value.includes(item.value)
  )
)
const unselectedOptions = computed(() =>
  ConstantOptions.value.filter(item =>
    unselectedValues.value.includes(item.value)
  )
)

const options = computed(() => {
  const items = ConstantOptions.value.filter(item =>
    resolutions.value.includes(item.value)
  )
  // app只保留前四个，如果当前选择的没有在列表里面则替换列表最后一个为选择的
  if (appStore.isRunInApp) {
    const newItems = items.slice(0, 4)
    if (!newItems.some(item => item.value === resolution.value)) {
      newItems.pop()
      newItems.push(ConstantOptions.value.find(item => item.value === resolution.value)!)
    }
    return newItems
  }
  if (resolutions.value.includes(resolution.value)) {
    return items
  } else {
    return [
      ...items,
      ConstantOptions.value.find(item => item.value === resolution.value)!
    ]
  }
})

function handleDelete(value: string) {
  selectedValues.value = selectedValues.value.filter(item => item !== value)
}

function handleAdd(value: string) {
  selectedValues.value.push(value)
}

function handleSave() {
  resolutions.value = [...selectedValues.value]
  popupVisible.value = false
}

watch(popupVisible, newVal => {
  if (newVal) {
    selectedValues.value = [...resolutions.value]
  } else {
    isEdit.value = false
  }
})

watch(() => resolution.value, () => {
  if (appStore.isRunInApp) {
    console.log('时间间隔变化，更新app对应缓存', resolution.value)
    postTvChartCacheResolution(resolution.value)
  }
})

function handleChange(val: string) {
  resolution.value = val
  popupVisible.value = false
  emits('change', val)
}
</script>

<template>
  <div class="resolutions" :class="{ 'is-app': appStore.isRunInApp }">
    <div
      v-for="item in options"
      :key="item.value"
      class="resolutions-item text-caption-1"
      :class="{ 'active': item.value === resolution, 'text-caption-3': appStore.isRunInApp }"
      @click="handleChange(item.value)"
    >
      {{ item.label }}
    </div>
    <t-popup
      v-model:visible="popupVisible"
      placement="bottom-left"
      trigger="click"
    >
      <template #default>
        <v-svg-icon
          icon="Down"
          :color="appStore.semanticColor.icon['600']"
          size="12"
          class="cursor-pointer"
          :class="{ 'rotate-180': popupVisible }"
        />
      </template>
      <template #content>
        <div class="p-20px" :class="{ 'p-8px': appStore.isRunInApp, 'text-caption-3': appStore.isRunInApp }">
          <div>
            <div class="flex items-center justify-between">
              置顶
              <div v-show="!appStore.isRunInApp" class="color-text-brand-1 cursor-pointer">
                <div
                  v-if="!isEdit"
                  class="color-text-brand-1 cursor-pointer"
                  @click="isEdit = true"
                >
                  编辑
                </div>
                <div
                  v-else
                  class="color-text-brand-1 cursor-pointer"
                  @click="handleSave"
                >
                  保存
                </div>
              </div>
            </div>
            <div class="mt-12px popup-resolutions" :class="{ 'is-app': appStore.isRunInApp }">
              <div
                v-for="item in selectedOptions"
                :key="item.value"
                class="popup-resolutions-item text-caption-1 cursor-pointer"
                :class="{ 'active': item.value === resolution, 'text-caption-3': appStore.isRunInApp }"
                @click="handleChange(item.value)"
              >
                {{ item.label }}
                <v-svg-icon
                  v-if="isEdit"
                  icon="SubtractCircle4"
                  :color="appStore.semanticColor.icon['950']"
                  size="12"
                  class="icon"
                  @click.stop="handleDelete(item.value)"
                />
              </div>
            </div>
          </div>
          <div class="mt-12px">
            <div>可用</div>
            <div class="mt-12px popup-resolutions" :class="{ 'is-app': appStore.isRunInApp }">
              <div
                v-for="item in unselectedOptions"
                :key="item.value"
                class="popup-resolutions-item text-caption-1 cursor-pointer"
                :class="{ 'active': item.value === resolution, 'text-caption-3': appStore.isRunInApp }"
                @click="handleChange(item.value)"
              >
                {{ item.label }}
                <v-svg-icon
                  v-if="isEdit"
                  icon="AddCircle4"
                  :color="appStore.semanticColor.icon['950']"
                  size="12"
                  class="icon"
                  @click.stop="handleAdd(item.value)"
                />
              </div>
            </div>
          </div>
        </div>
      </template>
    </t-popup>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';
.resolutions {
  display: flex;
  align-items: center;
  gap: 8px;
  &.is-app {
    gap: 0px;
    .resolutions-item {
      white-space: nowrap;
      padding: 6px 5px;
    }
  }
  &-item {
    padding: 6px 8px;
    color: var(--v-text-600);
    cursor: pointer;
    user-select: none;
    &.active {
      color: var(--v-text-brand-1);
    }
  }
}

.popup-resolutions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  &.is-app {
    gap: 8px;
    grid-template-columns: repeat(3, 1fr);
    .popup-resolutions-item {
      width: 56px;
      height: 20px;
    }
  }
  &-item {
    position: relative;
    width: 86px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--v-text-950);
    background-color: var(--v-bg-100);
    &.active {
      background-color: var(--v-bg-brand-1-light);
    }
    .icon {
      position: absolute;
      top: -4px;
      right: -4px;
      cursor: pointer;
    }
  }
}
</style>
