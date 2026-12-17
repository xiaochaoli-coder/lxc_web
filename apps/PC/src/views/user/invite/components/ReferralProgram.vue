<script setup lang="ts">
import type { Icon } from '@valulu/svg-library'
import { UserType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import Rules from './Rules.vue'
import UserTypeComponent from './UserType.vue'

const appStore = useAppStore()

const userStore = useUserStore()

const userType = computed(() => userStore?.userInfo?.type)

const router = useRouter()

const step2Tip = computed(() => {
  switch (userType.value) {
    case UserType.NORMAL:
      return $t('user.inviteStep2Tip1')
    default:
      return $t('user.inviteStep2Tip2')
  }
})

interface Step {
  title: string
  tip: string
  icon: Icon
}

const steps = computed<Step[]>(() => [
  {
    title: $t('user.inviteStep1Title'),
    tip: $t('user.inviteStep1Tip1'),
    icon: 'Megaphone2'
  },
  {
    title: $t('user.inviteStep2Title'),
    tip: step2Tip.value,
    icon: 'CrownCircle'
  },
  {
    title: $t('user.inviteStep3Title'),
    tip: $t('user.inviteStep3Tip1'),
    icon: 'CoinsStack'
  }
])

function handleUpgradeVip() {
  router.push('/vip')
}
</script>

<template>
  <v-card icon="GiveGift">
    <template #title>
      <div class="position-relative">
        <div class="text-body-1b">
          {{ $t("user.referralProgram") }}
        </div>
        <UserTypeComponent
          class="position-absolute left-[-36px] top-100% mt-8px"
        />
      </div>
    </template>

    <div class="mt-56px flex gap-16px">
      <div v-for="(step, index) in steps" :key="index" class="step">
        <div class="step__content">
          <div class="flex justify-between">
            <span class="text-headline-3">0{{ index + 1 }}</span>
            <!--            <v-svg-icon -->
            <!--              :icon="step.icon" -->
            <!--              size="48" -->
            <!--              class="m-r-6px" -->
            <!--              :color="appStore.semanticColor.icon['950']" -->
            <!--            /> -->
          </div>
          <div class="flex flex-col gap-4px">
            <div class="flex flex-items-center flex-justify-between gap-16px">
              <div class="text-body-2b">
                {{ step.title }}
              </div>
              <template v-if="index === 1">
                <t-link
                  v-if="userType === UserType.NORMAL" theme="primary" hover="color"
                  @click="handleUpgradeVip"
                >
                  {{ $t("user.upgrade") }}
                </t-link>
                <t-link v-else theme="primary" hover="color" @click="handleUpgradeVip">
                  {{ $t("user.renew") }}
                </t-link>
              </template>
            </div>
            <div class="flex-1 text-body-3 color-text-600">
              {{ step.tip }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #action>
      <Rules />
    </template>
  </v-card>
</template>

<style scoped lang="less">
.step {
  position: relative;
  flex: 1;
  height: 180px;

  &__content {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    color: var(--v-text-950);
    background: var(--v-bg-brand-1-light);
    z-index: 1;
  }

  &::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, var(--v-bg-brand-1-light) 80%, var(--v-bg-brand-1) 100%);
    opacity: 0.1;
  }
}
</style>
