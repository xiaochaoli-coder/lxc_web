<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import { useElementSize } from '@vueuse/core'
import { useAppStore } from '@/stores/app.ts'
import intro from './intro.ts'

interface Props {
  image?: string
  tag?: string
  content?: string
  showNext?: boolean
  nextText?: string
}

const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<{
  next: []
  close: []
}>()

function handleNext() {
  emit('next')
}

function handleClose() {
  emit('close')
}

const appStore = useAppStore()

const richText = computed(() => {
  if (!props.content) return ''
  const key = props.content as keyof typeof intro
  if (intro[key]) {
    return intro[key][appStore.locale] || ''
  }
  return ''
})

const src = computed(() => {
  if (!props.image) return ''
  const locale = appStore.locale === LocaleType.ZH_TW ? LocaleType.ZH_CN : appStore.locale
  return new URL(`../../../../assets/images/tutorial/${props.image}/${locale}.png`, import.meta.url).href
})

const imageRef = useTemplateRef<HTMLImageElement>('image')
const { height } = useElementSize(imageRef)
</script>

<template>
  <div class="intro">
    <div ref="image" class="image">
      <img class="image_inner" :src="src" alt="">
    </div>
    <div :style="`height: ${height}px;`" class="text">
      <div class="text_inner">
        <div class="tag">
          {{ props.tag }}
        </div>
        <div class="content" v-html="richText" />
      </div>
      <div class="mt-16px flex flex-row-reverse">
        <t-button v-if="props.showNext" @click="handleNext">
          {{ props.nextText || $t('tutorial.next') }}
        </t-button>
        <t-button v-else @click="handleClose">
          {{ $t('welcome.iKnow') }}
        </t-button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@/styles/mixin';
@import '@valulu/style/mixins.less';

.intro {
  display: flex;
  align-items: flex-start;
  gap: 16px;

  .image {
    flex: 550;
    line-height: 0;
    height: fit-content;

    &_inner {
      width: 100%;
      object-fit: contain;
    }
  }

  .text {
    flex: 354;
    overflow: hidden;

    &_inner {
      height: calc(100% - 52px);
      display: flex;
      flex-direction: column;
      padding: 24px 16px;
      background: var(--v-primitive-brand-primary-50);

      .tag {
        width: fit-content;
        height: 32px;
        padding: 0 16px;
        background: var(--v-primitive-alpha-brand-primary-500-24);
        display: flex;
        align-items: center;
        .text-caption-2();
        color: var(--v-primitive-brand-primary-500);
      }

      .content {
        margin-top: 24px;
        flex: 1;
        overflow-y: auto;
        .scrollbar();
      }
    }
  }
}

@media screen and (max-width: 1023px) {
  .intro {
    display: block;
    height: 600px;
    overflow-y: auto;
    .scrollbar();

    .text {
      margin-top: 16px;
    }
  }
}

:deep(.t-link--theme-default) {
  color: var(--v-neutral-950);
}

:deep(.t-link--theme-default.t-link--hover-color:hover) {
  color: var(--v-primitive-brand-primary-500);
}
</style>
