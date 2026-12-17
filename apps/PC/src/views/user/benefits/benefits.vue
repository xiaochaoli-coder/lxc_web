<script lang="ts" setup>
import { api_pageList } from '@valulu/api/vipBenefit'
import { BenefitType } from '@valulu/enums'
import { guideBenefitWeb } from '@valulu/guide'
import { usePagination } from 'alova/client'
import Empty from '@/components/Empty'
import Guide from '@/components/Guide'
import BenefitCard from './components/BenefitCard.vue'

const router = useRouter()

const { loading, data, page, pageSize, total, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_pageList({
      page,
      pageSize,
      order: [{ column: '', asc: true }]
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (response: any) => response.list,
    middleware: async (context, next) => {
      const res = await next()
      const list = res.list.filter(v => [
        BenefitType.FIRST_PURCHASE,
        BenefitType.MEMBER_INVITE,
        BenefitType.COMMON_INVITE,
        BenefitType.REMAINING_CONVERSION,
        BenefitType.USER_BACK,
        BenefitType.REGISTER_USER,
        BenefitType.COMMUNITY_LEADERBOARD_REWARD,
        BenefitType.FEEDBACK_REWARD,
        BenefitType.ACTIVITY_CENTER,
        BenefitType.MANUAL_ISSUE
      ].includes(v.benefitType))
      return {
        ...res,
        list,
        total: res.list.length === list.length ? res.total : 0 // 出现了需要兼容的数据，不再加载
      }
    }
  }
)
</script>

<template>
  <div>
    <Guide
      :guide="guideBenefitWeb" :show-icon="false" :title="$t('benefit.benefitDesc')" class="mb-16px"
      title-class="text-body-1b"
    />
    <v-card :title="$t('user.benefitCard')">
      <div class="benefit-card-list">
        <div v-if="loading" class="loading-wrapper">
          <t-loading :loading="true" />
        </div>

        <div v-else-if="!data || data.length === 0" class="empty-wrapper">
          <Empty>
            <template #tip>
              <t-button class="benefit-upgrade-btn" theme="primary" @click="router.push('/vip')">
                {{ $t('benefit.upgrade') }}
              </t-button>
            </template>
          </Empty>
        </div>
        <template v-else>
          <BenefitCard v-for="item in data" :key="item.uniqueKey" :card-info="item" @reload="reload" />
        </template>
      </div>
      <div v-if="data && data.length > 0" class="mt-16px">
        <t-pagination
          v-model="page" v-model:page-size="pageSize" :page-size-options="[10, 20, 50]" :total="total"
          show-first-and-last-page-btn show-page-size
        />
      </div>
    </v-card>
  </div>
</template>

<style lang="less" scoped>
@import '@/styles/mixin.less';

.benefit-card-list {
  max-height: 756px;
  overflow: auto;
  .scrollbar();

  .loading-wrapper,
  .empty-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;

    .benefit-upgrade-btn {
      width: 224px;
      margin-top: 24px;
      background: var(--v-bg-brand-1-light);
      color: var(--v-text-brand-1);
      border: none;
    }
  }
}
</style>
