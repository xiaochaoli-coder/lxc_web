<script setup lang="ts">
import { api_thumbsUp } from '@valulu/api/track'
import { useAppStore } from '@/stores/app'
import { centerEllipsis } from '@/utils'

const props = defineProps<{
  data: any
}>()

const emits = defineEmits(['edit'])

const visible = ref(false)

const appStore = useAppStore()

function handleThumbsUp(item: any) {
  api_thumbsUp(item.id, item.chain).then(res => {
    item.likeCount = res.likeCount
    item.like = res.like
  })
}

function handleEdit() {
  emits('edit', props.data)
  visible.value = false
}
</script>

<template>
  <t-popup v-model="visible" trigger="click">
    <v-svg-icon icon="PencilSquare" :fixed-color="false" :color="appStore.semanticColor.icon['300']" />
    <template #content>
      <div class="p-y-4px p-x-8px flex flex-col gap-8px text-caption-2 color-text-500">
        <div class="flex items-center gap-4px">
          {{ data.address }}
          <v-copy :content="data.address" />
          <v-svg-icon
            icon="PencilSquare"
            :fixed-color="false"
            :color="appStore.semanticColor.icon['300']"
            class="cursor-pointer"
            @click="handleEdit"
          />
        </div>
        <div v-for="item in data.addressTags" :key="item.labelId" class="flex justify-between items-center">
          <div v-if="item.system" class="flex items-center gap-4px">
            {{ `${$t('user.systemTag')}:` }}
            <div v-if="item.tag" class="color-text-brand-1 px-4px py-1px bg-bg-brand-1-light">
              {{ item.tag }}
            </div>
          </div>
          <div v-else class="flex items-center gap-4px">
            {{ `${centerEllipsis(item.userName, 5, 5)} ${$t('user.sharedTag')}:` }}
            <div v-if="item.tag" class="color-text-brand-1 px-4px py-1px bg-bg-brand-1-light">
              {{ item.tag }}
            </div>
          </div>

          <span v-if="!item.system" class="flex items-center gap-4px cursor-pointer" @click="handleThumbsUp(item)">
            <v-svg-icon icon="Like" :color="appStore.semanticColor.icon[item.like ? 'brand-1' : '300']" size="12" />
            <span class="color-icon-300" :class="{ 'color-text-brand-1': item.like }">{{ item.likeCount }}</span>
          </span>
        </div>
        <div>
          <t-link theme="primary" hover="color" href="/user/myTags" style="font-size: 12px">
            {{ $t('user.myTags') }}
          </t-link>
        </div>
      </div>
    </template>
  </t-popup>
</template>

<style scoped lang="scss">
.thumbs-up {
}
</style>
