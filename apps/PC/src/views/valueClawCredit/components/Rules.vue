<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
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

const ruleList: RuleItem[] = [
  { titleKey: 'rules1Title', contentKey: 'rules1Content' },
  { titleKey: 'rules2Title', contentKey: 'rules2Content' },
  { titleKey: 'rules5Title', contentKey: 'rules5Content' }
]
</script>

<template>
  <div class="value-claw-credit-rules">
    <div class="value-claw-credit-rules__title text-body-1b color-text-950">
      {{ $t('valueClawCredit.rulesTitle') }}
    </div>
    <div class="value-claw-credit-rules__content">
      <div
        v-for="rule in ruleList"
        :key="rule.titleKey"
        class="value-claw-credit-rules__content-item"
      >
        <div class="value-claw-credit-rules__content-item-title text-body-3b color-text-950">
          <span class="rule-icon">
            <span class="rule-icon-circle" />
          </span>
          {{ $t(`valueClawCredit.${rule.titleKey}`) }}
        </div>
        <div
          v-if="rule.contentKey"
          class="value-claw-credit-rules__content-item-content text-body-3 color-text-600"
        >
          {{ $t(`valueClawCredit.${rule.contentKey}`) }}
        </div>
        <div v-if="rule.subItems?.length" class="value-claw-credit-rules__content-item-sub-list">
          <div
            v-for="subItem in rule.subItems"
            :key="subItem.contentKey"
            class="value-claw-credit-rules__content-item-sub text-caption-1 color-text-600"
          >
            <span class="rule-sub-icon">
              <v-svg-icon
                :icon="subItem.icon"
                size="16"
                :color="appStore.semanticColor.icon['brand-1']"
              />
            </span>
            {{ $t(`valueClawCredit.${subItem.contentKey}`) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.value-claw-credit-rules {
  width: 1500px;
  max-width: 100%;
  margin: 0 auto;
  padding: 0 16px 64px;
  box-sizing: border-box;

  &__title {
    margin-bottom: 24px;
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 24px 32px;
    border: 1px solid var(--v-border-brand-1-light);
  }

  &__content-item-title {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__content-item-content {
    margin-top: 8px;
    padding-left: 24px;
  }

  &__content-item-sub-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
    padding-left: 24px;
  }

  &__content-item-sub {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
}

.rule-icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: var(--v-bg-brand-1-light);

  &-circle {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background-color: var(--v-bg-brand-1);
  }
}

.rule-sub-icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: var(--v-bg-brand-1-light);
}
</style>
