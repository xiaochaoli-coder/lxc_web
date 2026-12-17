<script lang="ts" setup>
import type { Size } from '@/components/Page/types.ts'
import CoinImage from '@/components/CoinImage'
import PercentChange from '@/components/PercentChange'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app.ts'
import { $b, $t } from '@/utils'

interface Props {
  data: any
  loading: boolean
  percentChangeDataIndex: string
  size: Size
  showRoute: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  more: []
}>()

const appStore = useAppStore()

const router = useRouter()

function handleViewMore() {
  emit('more')
}

function handleToTokenDetail(coin: any) {
  router.push({
    name: 'Token',
    query: {
      keyword: coin.vsTokenId
    }
  })
}

const SvgIconSize = computed(() => {
  switch (props.size) {
    case 'xl':
    case 'lg':
      return 44
    case 'md':
      return 28
    case 'sm':
      return 28
    case 'xs':
      return 28
    default:
      return 44
  }
})
</script>

<template>
  <div class="box">
    <div class="mx-12px flex flex-items-center flex-justify-between">
      <h3 class="text-body-2b color-text-950">
        {{ props.data.title }}
      </h3>
      <div v-if="props.showRoute" class="flex flex-items-center gap-4px cursor-pointer" @click="handleViewMore">
        <span class="text-caption-1b color-text-600">
          {{ $t('common.more') }}
        </span>
        <SvgIcon :color="appStore.semanticColor.icon['600']" icon="TaillessLineArrowRight1" size="20" />
      </div>
    </div>

    <div class="mt-36px flex flex-col">
      <template v-if="props.loading">
        <div
          v-for="item in 5"
          :key="item"
          class="token"
        >
          <div class="w-100px flex flex-items-center gap-8px">
            <SkeletonCircle class="flex-shrink-0" size="44" />
            <div class="flex-1 overflow-hidden flex flex-col">
              <SkeletonText font="text-body-3b" />
              <SkeletonText font="text-caption-1" />
            </div>
          </div>
          <div class="w-60px">
            <SkeletonText font="text-caption-1b" />
            <SkeletonText font="text-caption-2" />
          </div>
        </div>
      </template>
      <template v-else>
        <div
          v-for="(coin, key) in props.data.list"
          :key="key"
          class="token"
          @click="handleToTokenDetail(coin)"
        >
          <div class="w-100px flex flex-items-center gap-8px">
            <CoinImage :src="coin.icon" class="flex-shrink-0" :size="SvgIconSize" />
            <div class="flex-1 overflow-hidden flex flex-col">
              <div class="name text-body-3b color-text-950">
                {{ coin.symbol }}
              </div>
              <div class="name text-caption-1 color-text-500">
                {{ coin.name }}
              </div>
            </div>
          </div>
          <div>
            <div class="text-caption-1b color-text-950 text-right">
              ${{ $b(coin.price).toPrice() }}
            </div>
            <PercentChange
              :percent="coin[props.percentChangeDataIndex]"
              class="text-caption-2 w-full flex-justify-end"
            />
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@/styles/mixin';

.box {
  height: 456px;
  border: 1px solid var(--v-bg-200);
  background: var(--v-bg-000);
  padding: 32px 12px 20px;
  display: flex;
  flex-direction: column;

  .token {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px;
    cursor: pointer;

    &:hover {
      background: var(--v-bg-100);
    }
  }

  .name {
    .text-overflow-ellipsis();
  }
}

.md,
.sm,
.xl {
  .box {
    padding: 24px 12px 12px;
  }
}
</style>
