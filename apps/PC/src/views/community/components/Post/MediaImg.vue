<script setup lang="ts">
import { sanitizeMediaUrlList } from '@/utils/communitySecurity'

const props = withDefaults(defineProps<{
  imgList: string[]
  singleImgHeight?: number
}>(), {
  singleImgHeight: 380
})

const safeImgList = computed(() => sanitizeMediaUrlList(props.imgList ?? [], 'image'))
const imgCount = computed<number>(() => safeImgList.value.length)
const multipleHeight = computed(() => {
  // 单张最高的一半，排除gap
  return (props.singleImgHeight / 2) - 8
})
</script>

<template>
  <div v-if="imgCount > 0" class="media-img-wrapper mb-12px">
    <t-image-viewer :images="safeImgList" :default-index="0" :z-index="10000" :close-on-overlay="true">
      <template #trigger="{ open }">
        <template v-if="imgCount === 1">
          <div :class="`img-preview-trigger--layout-${imgCount}`" @click.stop="open(0)">
            <t-image
              :src="safeImgList[0]"
              fit="cover"
              position="center"
              :style="{ height: `${singleImgHeight}px` }"
            />
          </div>
        </template>
        <template v-if="imgCount === 2">
          <div :class="`img-preview-trigger--layout-${imgCount}`" class="flex gap-8px items-center justify-between">
            <template v-for="(img, index) in safeImgList" :key="img">
              <t-image
                :src="img"
                fit="cover"
                position="center"
                :style="{ height: `${singleImgHeight}px` }"
                class="flex-1"
                @click.stop="open(index)"
              />
            </template>
          </div>
        </template>
        <template v-if="imgCount === 3">
          <div :class="`img-preview-trigger--layout-${imgCount}`" class="flex gap-8px items-center justify-between">
            <t-image
              :src="safeImgList[0]"
              fit="cover"
              position="center"
              :style="{ height: `${singleImgHeight}px` }"
              class="flex-1"
              @click.stop="open(0)"
            />
            <div class="flex flex-col gap-8px justify-between flex-1 h-full">
              <template v-for="(img, index) in safeImgList.filter((_, index) => index > 0)" :key="img">
                <t-image
                  :src="img"
                  fit="cover"
                  position="center"
                  :style="{ height: `${multipleHeight}px` }"
                  @click.stop="open(index + 1)"
                />
              </template>
            </div>
          </div>
        </template>
        <template v-if="imgCount > 3">
          <div :class="`img-preview-trigger--layout-${imgCount}`" class="img-preview-trigger--layout-other" @click.stop="open()">
            <template v-for="(img, index) in safeImgList" :key="img">
              <t-image
                :src="img"
                fit="cover"
                position="center"
                :style="{ height: `${multipleHeight}px` }"
                @click.stop="open(index)"
              />
            </template>
          </div>
        </template>
      </template>
    </t-image-viewer>
  </div>
</template>

<style scoped lang="less">
.media-img-wrapper {
  min-width: 200px;
  .img-preview-trigger--layout-other {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
}
</style>
