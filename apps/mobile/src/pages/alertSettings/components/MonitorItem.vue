<script setup lang="ts">
import { useQueue } from '@wot-ui/ui'
import { useAppStore } from '@/stores/app'

const props = withDefaults(
  defineProps<{
    data: any
    items: any[]
    isEditMode: boolean
  }>(),
  {
    isEditMode: false
  }
)

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'switch', data: any, item: any, value: boolean): void
  (e: 'deleteAlert', data: any): void
  (e: 'delete', data: any, item: any): void
  (e: 'edit', data: any, item: any): void
}>()

const { closeOutside } = useQueue()

const appStore = useAppStore()

const isExpanded = ref(false)

const displayLists = computed(() => {
  if (isExpanded.value || props.items.length <= 2) {
    return props.items
  }
  return props.items.slice(0, 2)
})

const showMoreButton = computed(() => {
  return props.items.length > 2
})

function toggleExpand() {
  isExpanded.value = !isExpanded.value
}

function handleAdd() {
  emit('add')
}

function handleSwitch(data: any, item: any, state: boolean) {
  emit('switch', data, item, state)
}

function handleDeleteTokenAlert(data: any) {
  emit('deleteAlert', data)
}

function handleDelete(data: any, item: any) {
  emit('delete', data, item)
}

function handleEdit(data: any, item: any) {
  console.log('handleEdit', data, item)
  emit('edit', data, item)
}
</script>

<template>
  <view>
    <view class="flex items-center justify-between">
      <slot name="title">
        {{ data.symbol }}
      </slot>
      <v-svg-icon
        v-if="isEditMode"
        class="min-h-72rpx"
        icon="Delete2"
        size="40"
        :fixed-color="false"
        :color="appStore.semanticColor.state.error[500]"
        @click="handleDeleteTokenAlert(props.data)"
      />
      <wd-button v-else variant="text" @click="handleAdd">
        +{{ $t('common.add') }}
      </wd-button>
    </view>

    <wd-divider :color="appStore.semanticColor.border['200']" />

    <view class="flex flex-col gap-16rpx" @click.stop="closeOutside">
      <view v-for="(item, index) in displayLists" :key="index">
        <slot name="item" :item="item">
          <view class="py-16rpx flex items-start justify-between gap-16rpx">
            <view class="">
              <slot name="item-left" :item-info="item">
                <text />
              </slot>
            </view>

            <view v-if="isEditMode" class="flex items-center gap-16rpx">
              <v-svg-icon icon="PencilSquare" size="40" :color="appStore.semanticColor.icon[950]" @click="handleEdit(props.data, item)" />
              <v-svg-icon icon="Delete2" size="40" :fixed-color="false" :color="appStore.semanticColor.state.error[500]" @click="handleDelete(props.data, item)" />
            </view>
            <wd-switch v-else v-model="item.status" class="flex-shrink-0" size="medium" @change="state => handleSwitch(props.data, item, state.value)" />
          </view>
        </slot>
      </view>
    </view>

    <view v-if="showMoreButton" class="py-16rpx text-center" @click="toggleExpand">
      <view class="h-48rpx w-full bg-bg-100 flex items-center justify-center">
        <v-svg-icon :icon="isExpanded ? 'TaillessLineArrowUp1' : 'TaillessLineArrowDown1'" size="36" :color="appStore.semanticColor.icon['300']" />
      </view>
    </view>

    <wd-divider :color="appStore.semanticColor.border['200']" />
  </view>
</template>

<style lang="scss" scoped></style>
