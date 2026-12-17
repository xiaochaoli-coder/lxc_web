<script lang="ts" setup>
import { api_pageList } from '@valulu/api/vipBenefit'
import { BenefitType } from '@valulu/enums'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination'
import { $t } from '@/utils'
import BenefitCard from './BenefitCard.vue'

const router = useRouter()

const { loading, data, page, pageSize, total, reload } = usePagination(
  (page, pageSize) => api_pageList({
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
    middleware: async (_context, next) => {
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
        total: res.list.length === list.length ? res.total : 0
      }
    }
  }
)

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onReload() {
  paginationRef.value?.reload()
}

function goVip() {
  router.push('/pages/vip/index')
}
</script>

<template>
  <view class="benefits-panel">
    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      :data="data"
      :loading="loading"
      :total="total"
      class="scroll-view"
      data-key="uniqueKey"
      padding-bottom="32rpx"
      @reload="reload"
    >
      <template #default="{ data: benefitList }">
        <view class="card-list">
          <BenefitCard v-for="item in benefitList" :key="item.uniqueKey" :card-info="item" @success="onReload" />
        </view>
      </template>
      <template #empty>
        <view class="empty-wrapper">
          <v-empty />
          <wd-button class="benefit-upgrade-btn" type="primary" @click="goVip">
            {{ $t('benefit.upgrade') }}
          </wd-button>
        </view>
      </template>
    </Pagination>
  </view>
</template>

<style lang="less" scoped>
.benefits-panel {
  height: 100%;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  padding: 8rpx 0 0;
}

.empty-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.benefit-upgrade-btn {
  width: 448rpx;
  margin-top: 32rpx;
}
</style>
