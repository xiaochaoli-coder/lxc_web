<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon/types'
import { useAppStore } from '@/stores/app'

interface RuleSubItem {
  icon: Icon
  contentKey: string
}

interface RuleItem {
  titleKey: string
  contentKey?: string
  subItems?: RuleSubItem[]
}

const appStore = useAppStore()

const visible = ref(false)

const ruleList: RuleItem[] = [
  { titleKey: 'buyTips', contentKey: 'buySubTips' },
  { titleKey: 'rules1Title', contentKey: 'rules1Content' },
  { titleKey: 'rules2Title', contentKey: 'rules2Content' },
  { titleKey: 'rules3Title', contentKey: 'rules3Content' },
  {
    titleKey: 'rules4Title',
    subItems: [
      { icon: 'Freeze', contentKey: 'rules4Item1' },
      { icon: 'ValueClaw2', contentKey: 'rules4Item2' }
    ]
  },
  { titleKey: 'rules5Title', contentKey: 'rules5Content' }
]

function open() {
  visible.value = true
}

function close() {
  visible.value = false
}

defineExpose({ open, close })
</script>

<template>
  <wd-popup
    v-model="visible"
    position="center"
    custom-class="value-claw-credit-rules-popup"
    closable
    @close="close"
  >
    <view class="value-claw-credit-rules-popup__inner">
      <text class="text-body-2b color-text-950">
        {{ $t('valueClawCredit.rulesTitle') }}
      </text>
      <scroll-view class="value-claw-credit-rules-popup__scroll mt-24rpx" :scroll-y="true">
        <view class="value-claw-credit-rules">
          <view
            v-for="rule in ruleList"
            :key="rule.titleKey"
            class="value-claw-credit-rules__item"
          >
            <view class="value-claw-credit-rules__item-title text-caption-1b color-text-950">
              <view class="rule-icon">
                <view class="rule-icon__circle" />
              </view>
              {{ $t(`valueClawCredit.${rule.titleKey}`) }}
            </view>
            <view
              v-if="rule.contentKey"
              class="value-claw-credit-rules__item-content text-caption-1 color-text-600"
            >
              {{ $t(`valueClawCredit.${rule.contentKey}`) }}
            </view>
            <view v-if="rule.subItems?.length" class="value-claw-credit-rules__sub-list">
              <view
                v-for="subItem in rule.subItems"
                :key="subItem.contentKey"
                class="value-claw-credit-rules__sub-item text-caption-1 color-text-600"
              >
                <view class="rule-sub-icon">
                  <v-svg-icon
                    :icon="subItem.icon"
                    size="32rpx"
                    :color="appStore.semanticColor.icon['brand-1']"
                  />
                </view>
                {{ $t(`valueClawCredit.${subItem.contentKey}`) }}
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
      <wd-button class="mt-24rpx" type="primary" block @click="close">
        {{ $t('welcome.iKnow') }}
      </wd-button>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.value-claw-credit-rules-popup {
  &__inner {
    width: 640rpx;
    max-height: 80vh;
    padding: 32rpx;
    box-sizing: border-box;
  }

  &__scroll {
    max-height: 50vh;
  }
}

.value-claw-credit-rules {
  display: flex;
  flex-direction: column;
  gap: 32rpx;

  &__item-title {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__item-content {
    margin-top: 16rpx;
    padding-left: 48rpx;
  }

  &__sub-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    margin-top: 16rpx;
    padding-left: 48rpx;
  }

  &__sub-item {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
  }
}

.rule-icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background-color: var(--v-bg-brand-1-light);

  &__circle {
    width: 24rpx;
    height: 24rpx;
    border-radius: 50%;
    background-color: var(--v-bg-brand-1);
  }
}

.rule-sub-icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: var(--v-bg-brand-1-light);
}
</style>
