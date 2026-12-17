<script setup lang="ts">
import { sanitizeMediaUrlList } from '@/utils/communitySecurity'

const props = withDefaults(defineProps<{
  imgList: string[]
  singleImgHeight?: number
}>(), {
  singleImgHeight: 240
})

const safeImgList = computed(() => sanitizeMediaUrlList(props.imgList ?? [], 'image'))
</script>

<template>
  <div v-if="safeImgList.length" class="app-post-media-img">
    <t-image-viewer :images="safeImgList" :default-index="0" :z-index="10000" :close-on-overlay="true">
      <template #trigger="{ open }">
        <div v-if="safeImgList.length === 1" @click.stop="open(0)">
          <t-image
            :src="safeImgList[0]"
            fit="cover"
            position="center"
            :style="{ width: '100%', height: `${singleImgHeight}px` }"
          />
        </div>
        <div v-else class="app-post-media-img__grid">
          <t-image
            v-for="(img, index) in safeImgList"
            :key="img"
            :src="img"
            fit="cover"
            position="center"
            class="app-post-media-img__item"
            @click.stop="open(index)"
          />
        </div>
      </template>
    </t-image-viewer>
  </div>
</template>

<style scoped lang="less">
.app-post-media-img {
  width: 100%;
  margin-bottom: 8px;

  &__grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  &__item {
    width: 100%;
    height: 120px;
  }
}
</style>
