<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import { useWindowSize } from '@vueuse/core'
import { SvgIcon } from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $t } from '@/utils'

const { width } = useWindowSize()

const size = computed(() => {
  if (width.value >= 1440) return 'lg'
  else return 'md'
})

const list = computed(() => [
  {
    img: new URL('@/assets/images/login/chat1.png', import.meta.url).href,
    title: $t('route.LongInflowAlert'),
    info: $t('login.chat1Info'),
    icon: 'Up1',
    change: '2903.13%',
    name: $t('common.maxGain'),
    top: size.value === 'lg' ? '24px' : '12px',
    right: size.value === 'lg' ? '10px' : '-16px'
  },
  {
    img: new URL('@/assets/images/login/chat2.png', import.meta.url).href,
    title: $t('route.Long'),
    info: $t('login.chat2Info'),
    icon: 'Up1',
    change: '449.61%',
    name: $t('common.maxGain'),
    top: size.value === 'lg' ? '12px' : '-4px',
    right: size.value === 'lg' ? '18px' : '0'
  },
  {
    img: new URL('@/assets/images/login/chat3.png', import.meta.url).href,
    title: $t('route.Short'),
    info: $t('login.chat3Info'),
    icon: 'Down1',
    change: '97.47%',
    name: $t('common.maxLoss'),
    top: size.value === 'lg' ? '44px' : '22px',
    right: size.value === 'lg' ? '8px' : '-8px'
  }
])

const appStore = useAppStore()
</script>

<template>
  <div class="charts">
    <div v-for="item in list" :key="item.img" class="item flex flex-col flex-items-center pos-relative">
      <img :src="item.img" class="w-full" alt="">
      <div class="mt-16px color-text-950 text-center text-nowrap item_info">
        {{ item.info }}
      </div>
      <div class="color-text-500 text-center item_title">
        {{ item.title }}
      </div>
      <div class="pos-absolute item_mark" :style="{ top: item.top, right: item.right }">
        <div class="flex flex-items-center">
          <SvgIcon
            :icon="item.icon as Icon"
            size="20"
            :color="item.icon === 'Up1' ? appStore.semanticColor.state.success['500'] : appStore.semanticColor.state.error['500']"
          />
          <div :class="item.icon === 'Up1' ? 'color-state-success-500' : 'color-state-error-500'">
            {{ item.change }}
          </div>
        </div>
        <div class="ml-20px text-caption-2 color-text-950">
          {{ item.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins';

.charts {
  display: flex;
  align-items: center;
  justify-content: space-between;

  .item {
    flex: 1;
    max-width: 192px;

    &_info {
      .text-body-3b();
    }

    &_title {
      .text-body-3();
    }

    &_mark {
      transform: scale(1);
    }
  }
}

@media screen and (max-width: 1439px) {
  .charts {
    .item {
      max-width: 120px;

      &_info {
        .text-caption-2b();
      }

      &_title {
        .text-caption-2();
      }

      &_mark {
        transform: scale(0.8);
      }
    }
  }
}

//@media screen and (max-width: 1023px) {
//  .charts {
//    .item {
//      max-width: 120px;
//
//      &_info {
//        .text-caption-3b();
//      }
//
//      &_title {
//        .text-caption-3();
//      }
//
//      &_mark {
//        transform: scale(0.8);
//      }
//    }
//  }
//}
</style>
