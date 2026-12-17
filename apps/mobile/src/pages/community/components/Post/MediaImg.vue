<script setup lang="ts">
import { useImagePreview } from '@wot-ui/ui'

const props = withDefaults(defineProps<{
  imgList: string[]
  singleImgHeight?: number
}>(), {
  singleImgHeight: 380
})

const emit = defineEmits<{
  layout: []
}>()

const previewSelector = `media-img-preview-${useId()}`
const { previewImage: openImagePreview } = useImagePreview(previewSelector)

const imgCount = computed(() => props.imgList?.length || 0)

const multipleHeight = computed(() => Math.max(120, props.singleImgHeight / 2 - 8))

function previewImage(index: number) {
  if (!props.imgList.length) return
  openImagePreview({
    images: props.imgList,
    startPosition: index
  })
}
</script>

<template>
  <view v-if="imgCount" class="media-img">
    <view v-if="imgCount === 1" class="media-img__single" @click.stop="previewImage(0)">
      <image
        class="media-img__image"
        :src="imgList[0]"
        mode="aspectFill"
        :style="{ height: `${singleImgHeight}rpx` }"
        @load="emit('layout')"
      />
    </view>
    <view v-else-if="imgCount === 2" class="media-img__row">
      <image
        v-for="(img, index) in imgList"
        :key="img"
        class="media-img__image media-img__image--half"
        :src="img"
        mode="aspectFill"
        :style="{ height: `${singleImgHeight}rpx` }"
        @click.stop="previewImage(index)"
        @load="emit('layout')"
      />
    </view>
    <view v-else-if="imgCount === 3" class="media-img__triple">
      <image
        class="media-img__image media-img__image--main"
        :src="imgList[0]"
        mode="aspectFill"
        :style="{ height: `${singleImgHeight}rpx` }"
        @click.stop="previewImage(0)"
        @load="emit('layout')"
      />
      <view class="media-img__triple-side">
        <image
          v-for="(img, index) in imgList.slice(1)"
          :key="img"
          class="media-img__image media-img__image--side"
          :src="img"
          mode="aspectFill"
          :style="{ height: `${multipleHeight}rpx` }"
          @click.stop="previewImage(index + 1)"
          @load="emit('layout')"
        />
      </view>
    </view>
    <view v-else class="media-img__grid">
      <image
        v-for="(img, index) in imgList"
        :key="img"
        class="media-img__image media-img__image--grid"
        :src="img"
        mode="aspectFill"
        :style="{ height: `${multipleHeight}rpx` }"
        @click.stop="previewImage(index)"
        @load="emit('layout')"
      />
    </view>
    <wd-image-preview :selector="previewSelector" />
  </view>
</template>

<style scoped lang="less">
.media-img {
  &__single,
  &__row,
  &__triple,
  &__grid {
    width: 100%;
  }

  &__row {
    display: flex;
    gap: 16rpx;
  }

  &__triple {
    display: flex;
    gap: 16rpx;
  }

  &__triple-side {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 16rpx;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16rpx;
  }

  &__image {
    width: 100%;
    background: var(--v-bg-100);

    &--half {
      flex: 1;
      width: 0;
    }

    &--main {
      flex: 1;
      width: 0;
    }

    &--side {
      width: 100%;
    }
  }
}
</style>
