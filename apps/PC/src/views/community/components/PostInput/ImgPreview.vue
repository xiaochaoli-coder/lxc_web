<script setup lang="ts">
import ImgPreview from './Img.vue'

interface ImagePreviewProps {
  images: Array<{
    status: 'progress' | 'success' | 'error' | ''
    url: string
    id: number
  }>
  singleImgHeight?: number
}
const props = defineProps<ImagePreviewProps>()
const emit = defineEmits<{
  (e: 'remove', id: number): void
}>()
const previewImgs = computed<string[]>(() => props.images.map(img => img.url))
const imgCount = computed<number>(() => {
  return props.images?.length || 0
})
const multipleHeight = computed(() => {
  // 单张最高的一半，排除gap
  return (props?.singleImgHeight || 380 / 2) - 4
})
function removeImage(id: number) {
  emit('remove', id)
}
</script>

<template>
  <div class="media-img-wrapper mb-12px">
    <t-image-viewer :images="previewImgs" :default-index="0" :z-index="10000" :close-on-overlay="true">
      <template #trigger="{ open }">
        <template v-if="imgCount === 1">
          <div :class="`img-preview-trigger--layout-${imgCount}`" @click="open()">
            <ImgPreview :img="previewImgs[0]" :status="images[0].status" :img-height="props.singleImgHeight ? `${props.singleImgHeight}px` : '380px'" @remove="removeImage(images[0].id)" />
          </div>
        </template>
        <template v-if="imgCount === 2">
          <div :class="`img-preview-trigger--layout-${imgCount}`" class="flex gap-8px items-center justify-between">
            <template v-for="(img, index) in images" :key="img.id">
              <ImgPreview
                :img="img.url"
                :status="img.status"
                :img-height="props.singleImgHeight ? `${props.singleImgHeight}px` : '380px'"
                class="flex-1"
                @click="open(index)"
                @remove="removeImage(img.id)"
              />
            </template>
          </div>
        </template>
        <template v-if="imgCount === 3">
          <div :class="`img-preview-trigger--layout-${imgCount}`" class="flex gap-8px items-center justify-between" @click="open()">
            <ImgPreview
              :img="previewImgs[0]"
              :status="images[0].status"
              :img-height="props.singleImgHeight ? `${props.singleImgHeight}px` : '380px'"
              class="flex-1"
              @click="open(0)"
              @remove="removeImage(images[0].id)"
            />
            <div class="flex flex-col gap-8px justify-between flex-1 h-full">
              <template v-for="(img, index) in images.filter((_, index) => index > 0)" :key="img.id">
                <ImgPreview
                  :img="img.url"
                  :status="img.status"
                  :img-height="multipleHeight ? `${multipleHeight}px` : '186px'"
                  class="flex-1"
                  @click="open(index + 1)"
                  @remove="removeImage(img.id)"
                />
              </template>
            </div>
          </div>
        </template>
        <template v-if="imgCount > 3">
          <div :class="`img-preview-trigger--layout-${imgCount}`" class="img-preview-trigger--layout-other" @click="open()">
            <template v-for="(img, index) in images" :key="img.id">
              <ImgPreview
                :img="img.url"
                :status="img.status"
                :img-height="multipleHeight ? `${multipleHeight}px` : '186px'"
                class="flex-1"
                @click="open(index)"
                @remove="removeImage(img.id)"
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
  .img-preview-trigger--layout-other {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
}
</style>
