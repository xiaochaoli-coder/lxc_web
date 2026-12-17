<script setup lang="tsx">
import type { DialogInstance } from 'tdesign-vue-next'
import { LocaleType, UserRole } from '@valulu/enums'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useAppStore } from '@/stores/app'
import { TimeRange, useTVStore } from '@/stores/tv'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { showLoginDialog } from '@/utils/alova'
import {
  postSelectNoPermission,
  postTvChartCacheLineRange,
  postTvChartCacheSelectedLineRange,
  postTvChartCacheSelectedTrendRange,
  postTvChartCacheTrendRange
} from '@/views/appTvChart/bridge/post'

const props = defineProps<{
  keyword: number
}>()
const tvStore = useTVStore()
const userStore = useUserStore()
const appStore = useAppStore()
const router = useRouter()
const lineDropDownVisible = ref<boolean>(false)
const trendDropDownVisible = ref<boolean>(false)
// 主力行为指标（BTC、ETH）
const showTrendDropdown = computed(() => [1, 1027, 5426].includes(props.keyword))

const options: Array<{ label: string, value: TimeRange, isLineTitle?: boolean, isTrendTitle?: boolean }> = [
  {
    label: '1D',
    value: TimeRange.D1
  },
  {
    label: '3D',
    value: TimeRange.D3
  },
  {
    label: '5D',
    value: TimeRange.D5
  },
  {
    label: '7D',
    value: TimeRange.D7
  },
  {
    label: '15D',
    value: TimeRange.D15
  },
  {
    label: '30D',
    value: TimeRange.D30
  },
  {
    label: '60D',
    value: TimeRange.D60
  },
  {
    label: '90D',
    value: TimeRange.D90
  }
]

const currentLineRange = computed(() => {
  return options.find(item => item.value === tvStore.selectedLineRange)
})
const currentTrendRange = computed(() => {
  return options.find(item => item.value === tvStore.selectedTrendRange)
})

function checkUserRole(range: TimeRange) {
  if ([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole) && range && ![TimeRange.D1, TimeRange.D3].includes(range)) {
    if (appStore.isRunInApp) {
      // 告诉app用户没有权限选择该时间范围
      postSelectNoPermission()
      lineDropDownVisible.value = false
      trendDropDownVisible.value = false
      return false
    }
    lineDropDownVisible.value = false
    trendDropDownVisible.value = false
    if (!userStore.isLogin) {
      showLoginDialog()
      return false
    }
    let dialogInstance: DialogInstance | null = null
    dialogInstance = ConfirmDialog({
      header: $t('common.pleaseUpgrade'),
      closeBtn: true,
      type: 'info',
      tipImg: new URL('@/assets/images/common/no-permission.png', import.meta.url).href,
      content: $t('common.upgradeMore'),
      confirmBtn: $t('common.goUpgrade'),
      cancelBtn: $t('common.cancel'),
      onConfirm: () => {
        dialogInstance?.destroy()
        router.push('/vip')
      },
      onClosed: () => {
        dialogInstance = null
      }
    })
    return false
  }
  return true
}

function handleChangeLineRange(value: TimeRange) {
  if (!checkUserRole(value)) {
    return
  }
  if (value === tvStore.lineRange) {
    tvStore.lineRange = TimeRange.NONE
  } else {
    tvStore.lineRange = value
    tvStore.selectedLineRange = value
  }
  if (appStore.isRunInApp) {
    console.log('主力压力变化，更新app对应缓存', tvStore.lineRange, tvStore.selectedLineRange)
    postTvChartCacheLineRange(tvStore.lineRange)
    postTvChartCacheSelectedLineRange(tvStore.selectedLineRange)
  }
}

function handleChangeTrendRange(value: TimeRange) {
  // if (!checkUserRole(value)) {
  //   return
  // }
  if (value === tvStore.trendRange) {
    tvStore.trendRange = TimeRange.NONE
  } else {
    tvStore.trendRange = value
    tvStore.selectedTrendRange = value
  }
  if (appStore.isRunInApp) {
    console.log('主力行为指标变化，更新app对应缓存', tvStore.trendRange, tvStore.selectedTrendRange)
    postTvChartCacheTrendRange(tvStore.trendRange)
    postTvChartCacheSelectedTrendRange(tvStore.selectedTrendRange)
  }
}
function handleCheckedChange(checked: boolean, type: 'line' | 'trend') {
  if (checked) {
    type === 'line' ? handleChangeLineRange(tvStore.selectedLineRange) : handleChangeTrendRange(tvStore.selectedTrendRange)
  } else {
    type === 'line' ? handleChangeLineRange(tvStore.lineRange) : handleChangeTrendRange(tvStore.trendRange)
  }
}
onMounted(() => {
  if (appStore.isRunInApp) {
    options.unshift({
      label: $t('tv.priceLine'),
      value: TimeRange.NONE,
      isLineTitle: true
    })
    options.unshift({
      label: $t('tv.priceTrend'),
      value: TimeRange.NONE,
      isTrendTitle: true
    })
  }
})
</script>

<template>
  <div class="flex items-center gap-12px ml-6px">
    <!-- 主力关键价格点位 -->
    <t-tooltip :content="$t('tv.priceLine')" :show-arrow="false" :disabled="appStore.isRunInApp">
      <div
        class="flex items-center cursor-pointer justify-between"
        :class="appStore.isRunInApp ? 'py-4px gap-4px text-caption-3 app-mode' : 'px-4px py-8px gap-8px'"
      >
        <t-checkbox :checked="tvStore.lineRange === tvStore.selectedLineRange" @change="handleCheckedChange($event, 'line')" />
        <t-dropdown
          v-model:visible="lineDropDownVisible"
          trigger="click"
          :popup-props="{ overlayInnerClassName: appStore.isRunInApp ? 'price-point-dropdown-app' : 'price-point-dropdown', overlayClassName: [LocaleType.VI_VN, LocaleType.EN_US].includes(appStore.locale) ? 'is-offset' : '' }"
          :hide-after-item-click="false"
          :placement="appStore.isRunInApp ? 'bottom-right' : 'bottom-left' "
        >
          <div class="flex items-center gap-8px" :class="appStore.isRunInApp ? 'text-caption-3' : 'text-caption-1'">
            {{ currentLineRange?.label }}
            <v-svg-icon
              icon="Down"
              :color="appStore.semanticColor.icon['600']"
              size="12"
              class="cursor-pointer"
              :class="{ 'rotate-180': lineDropDownVisible }"
            />
          </div>
          <t-dropdown-menu>
            <t-dropdown-item v-for="item in options" :key="item.value">
              <div
                v-if="!item.isLineTitle && !item.isTrendTitle"
                class="flex items-center"
                :class="appStore.isRunInApp ? 'py-4px gap-4px text-caption-3' : 'px-4px py-8px gap-8px'"
                @click="handleChangeLineRange(item.value)"
              >
                <t-checkbox :checked="tvStore.lineRange === item.value" />
                {{ item.label }}
              </div>
              <div v-else-if="item.isLineTitle" class="text-caption-3b pb-4px">
                {{ item.label }}
              </div>
            </t-dropdown-item>
          </t-dropdown-menu>
        </t-dropdown>
      </div>
    </t-tooltip>
    <!-- 主力行为指标 -->
    <t-tooltip :content="$t('tv.priceTrend')" :show-arrow="false" :disabled="appStore.isRunInApp">
      <div
        v-if="showTrendDropdown"
        class="flex items-center cursor-pointer justify-between"
        :class="appStore.isRunInApp ? 'py-4px gap-4px text-caption-3 app-mode' : 'px-4px py-8px gap-8px'"
      >
        <t-checkbox :checked="tvStore.trendRange === tvStore.selectedTrendRange" @change="handleCheckedChange($event, 'trend')" />
        <t-dropdown
          v-model:visible="trendDropDownVisible"
          trigger="click"
          :popup-props="{ overlayInnerClassName: appStore.isRunInApp ? 'price-point-dropdown-app' : 'price-point-dropdown', overlayClassName: [LocaleType.VI_VN, LocaleType.EN_US].includes(appStore.locale) ? 'is-offset' : '' }"
          :hide-after-item-click="false"
          :placement="appStore.isRunInApp ? 'bottom-right' : 'bottom-left' "
        >
          <div class="flex items-center gap-8px" :class="appStore.isRunInApp ? 'text-caption-3' : 'text-caption-1'">
            {{ currentTrendRange?.label }}
            <v-svg-icon
              icon="Down"
              :color="appStore.semanticColor.icon['600']"
              size="12"
              class="cursor-pointer"
              :class="{ 'rotate-180': trendDropDownVisible }"
            />
          </div>
          <t-dropdown-menu>
            <t-dropdown-item v-for="item in options" :key="item.value">
              <div
                v-if="!item.isTrendTitle && !item.isLineTitle"
                class="flex items-center"
                :class="appStore.isRunInApp ? 'py-4px gap-4px text-caption-3' : 'px-4px py-8px gap-8px'"
                @click="handleChangeTrendRange(item.value)"
              >
                <t-checkbox :checked="tvStore.trendRange === item.value" />
                {{ item.label }}
              </div>
              <div v-else-if="item.isTrendTitle" class="text-caption-3b pb-4px">
                {{ item.label }}
              </div>
            </t-dropdown-item>
          </t-dropdown-menu>
        </t-dropdown>
      </div>
    </t-tooltip>
  </div>
</template>

<style lang="less">
@import '@valulu/style/mixins.uni.less';
.app-mode {
  .t-checkbox__input {
    width: 14px;
    height: 14px;
    &::after {
      top: 4px !important;
      left: 2px !important;
      width: 4px !important;
      height: 8px !important;
    }
  }
}
.price-point-dropdown {
  .t-dropdown__menu {
    .t-dropdown__item {
      padding: 8px 16px;
      max-width: unset !important;
      &:hover {
        background-color: var(--v-bg-100) !important;
        color: var(--text-950);
      }
      .t-dropdown__submenu-wrapper {
        padding-left: 10px;
        left: unset !important;
        right: 6px;
        transform: translateX(100%);
        .t-dropdown__submenu {
          .t-dropdown__item {
            padding: 0;
          }
        }
      }
    }
  }
}
.price-point-dropdown-app {
  .t-dropdown__menu {
    .t-dropdown__item {
      padding: 2px 0px;
      max-width: unset !important;
      .t-dropdown__item-content {
        .t-dropdown__item-text {
          white-space: nowrap;
          text-overflow: clip;
        }
        svg {
          font-size: 12px !important;
          margin-left: 0px !important;
        }
      }
      .t-checkbox__input {
        width: 10px;
        height: 10px;
        &::after {
          top: 3px !important;
          left: 0px !important;
          width: 3px !important;
          height: 7px !important;
        }
      }
    }
  }
  .t-dropdown__submenu {
    padding: 6px !important;
    max-height: 200px !important;
    .t-dropdown__item {
      min-width: 36px !important;
    }
  }
}
.t-popup {
  &.is-offset {
    .price-point-dropdown-app {
      position: relative;
      left: -45px !important;
    }
  }
}
</style>
