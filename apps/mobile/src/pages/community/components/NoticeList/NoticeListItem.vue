<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import type { Icon } from '@/components/SvgIcon/types'
import {
  api_exists,
  api_getPostDetail,
  api_markAsRead,
  api_markFeedbackNoticeAsRead
} from '@valulu/api/community'
import { LocaleType, UserPermissionType } from '@valulu/enums'
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import { FeedbackReadStatus, NoticeType, ReadStatus } from '@/pages/community/components/NoticeList/types'
import { useOpenCommunityWeb } from '@/pages/community/hooks/useOpenCommunityWeb'
import { useAppStore } from '@/stores/app'
import { textEllipsis } from '@/utils'
import TemplateParser from '@/utils/templateParser'

const props = withDefaults(defineProps<{
  data: Record<string, any>
  showAvatar?: boolean
}>(), {
  showAvatar: true
})

const emit = defineEmits<{
  read: []
}>()

const appStore = useAppStore()
const router = useRouter()
const toast = useWotToast()
const { openPostDetail, openFeedbackDetail } = useOpenCommunityWeb()

const map = new Map<NoticeType, {
  icon: Icon
  title: Record<LocaleType, string>
}>()

map.set(NoticeType.LIKE, {
  icon: 'Like',
  title: {
    [LocaleType.ZH_CN]: '{{user}} {{multiple}}点赞了您的帖子',
    [LocaleType.ZH_TW]: '{{user}} {{multiple}}點贊了您的帖子',
    [LocaleType.EN_US]: '{{user}} {{multiple}}liked your post',
    [LocaleType.VI_VN]: '{{user}} {{multiple}}đã thích bài viết của bạn'
  }
})
map.set(NoticeType.REPOSTED, {
  icon: 'LinkShare3',
  title: {
    [LocaleType.ZH_CN]: '{{user}} {{multiple}}转发了您的帖子',
    [LocaleType.ZH_TW]: '{{user}} {{multiple}}轉發了您的帖子',
    [LocaleType.EN_US]: '{{user}} {{multiple}}reposted your post',
    [LocaleType.VI_VN]: '{{user}} {{multiple}}đã chia sẻ lại bài viết của bạn'
  }
})
map.set(NoticeType.COMMIT, {
  icon: 'ChatBubbleSquareSmiley2',
  title: {
    [LocaleType.ZH_CN]: '{{user}} 评论了你的帖子：{{commentContentSummary}}',
    [LocaleType.ZH_TW]: '{{user}} 評論了你的帖子：{{commentContentSummary}}',
    [LocaleType.EN_US]: '{{user}} commented on your post: {{commentContentSummary}}',
    [LocaleType.VI_VN]: '{{user}} đã bình luận về bài viết của bạn: {{commentContentSummary}}'
  }
})
map.set(NoticeType.REPLY, {
  icon: 'ChatBubbleSquareSmiley2',
  title: {
    [LocaleType.ZH_CN]: '{{user}} 回复了你的评论：{{commentContentSummary}}',
    [LocaleType.ZH_TW]: '{{user}} 回覆了你的評論：{{commentContentSummary}}',
    [LocaleType.EN_US]: '{{user}} replied to your comment: {{commentContentSummary}}',
    [LocaleType.VI_VN]: '{{user}} đã trả lời bình luận của bạn: {{commentContentSummary}}'
  }
})
map.set(NoticeType.FEATURED_PICK, {
  icon: 'Star1',
  title: {
    [LocaleType.ZH_CN]: '恭喜！您的帖子《{{postMessage}}》已被管理员精选到社区精选区，获得更多曝光。点击查看。',
    [LocaleType.ZH_TW]: '恭喜！您的帖子《{{postMessage}}》已被管理員精選到社群精選區，獲得更多曝光。點擊查看。',
    [LocaleType.EN_US]: 'Congratulations! Your post "{{postMessage}}" has been featured by moderators in Community Picks for more exposure. Click to view.',
    [LocaleType.VI_VN]: 'Chúc mừng! Bài viết "{{postMessage}}" của bạn đã được quản trị viên đưa vào mục Nổi bật cộng đồng để tiếp cận nhiều người hơn. Nhấn để xem.'
  }
})
map.set(NoticeType.FOLLOW, {
  icon: 'Star1',
  title: {
    [LocaleType.ZH_CN]: '{{user}} 关注了你',
    [LocaleType.ZH_TW]: '{{user}} 關注了你',
    [LocaleType.EN_US]: '{{user}} followed you',
    [LocaleType.VI_VN]: '{{user}} đã theo dõi bạn'
  }
})
map.set(NoticeType.FEEDBACK_CRASH, {
  icon: 'ChatBubbleSquareSmiley2',
  title: {
    [LocaleType.ZH_CN]: '您的反馈《{{postMessage}}》与已有建议相似, 已被标记为"撞车", 暂不发放奖励。',
    [LocaleType.ZH_TW]: '您的反饋《{{postMessage}}》與已有建議相似, 已被標記為"撞車", 暫不發放獎勵。',
    [LocaleType.EN_US]: 'Your feedback "{{postMessage}}" is similar to existing suggestions and has been marked as "duplicate", no reward will be issued temporarily.',
    [LocaleType.VI_VN]: 'Phản hồi "{{postMessage}}" của bạn tương tự đề xuất đã có và được đánh dấu trùng lặp, chưa phát thưởng.'
  }
})
map.set(NoticeType.FEEDBACK_REWARD, {
  icon: 'ChatBubbleSquareSmiley2',
  title: {
    [LocaleType.ZH_CN]: '恭喜! 您因反馈被采纳获得 {{days}} 天 {{vipType}}, 已发放至您的账户。',
    [LocaleType.ZH_TW]: '恭喜! 您因反饋被採納獲得 {{days}} 天 {{vipType}}, 已發放至您的賬戶。',
    [LocaleType.EN_US]: 'Congratulations! You have received a {{days}}-day {{vipType}} for your feedback acceptance. It has been added to your account.',
    [LocaleType.VI_VN]: 'Chúc mừng! Bạn đã nhận {{days}} ngày {{vipType}} vì phản hồi được chấp nhận.'
  }
})

const option = computed(() => map.get(Number(props.data.noticeType)) ?? map.get(NoticeType.REPOSTED)!)

const readStatus = ref(props.data.readStatus)

watch(() => props.data.readStatus, value => {
  readStatus.value = value
}, { immediate: true })

const isUnread = computed(() => {
  return readStatus.value === ReadStatus.UNREAD
    || readStatus.value === FeedbackReadStatus.UNREAD
})

const permissionTypesText = computed(() => ({
  [UserPermissionType.NORMAL]: $t('user.permissionNormal'),
  [UserPermissionType.VIP_EXPERIENCE]: $t('user.permissionVipTrial'),
  [UserPermissionType.VIP_PRO_EXPERIENCE]: $t('user.permissionVipProTrial'),
  [UserPermissionType.VIP]: $t('user.permissionVip'),
  [UserPermissionType.VIP_PRO]: $t('user.permissionVipPro')
}))

const avatars = computed(() => {
  const users = props.data.lastUsers ?? []
  return Array.isArray(users) ? users : []
})

const postPreview = computed(() => {
  const raw = props.data.postContent
    || props.data.postContentHtml
    || props.data.postSummary
    || props.data.postTitle
    || ''
  return String(raw).replace(/<[^>]*>?/g, '').trim()
})

const showPostPreview = computed(() => {
  return postPreview.value
    && ![NoticeType.FOLLOW, NoticeType.FEEDBACK_CRASH, NoticeType.FEEDBACK_REWARD].includes(Number(props.data.noticeType))
})

function formatNoticeTime(time?: string) {
  if (!time) return ''
  const parsed = dayjs(time)
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : time
}

async function markRead() {
  if ([NoticeType.FEEDBACK_CRASH, NoticeType.FEEDBACK_REWARD].includes(Number(props.data.noticeType))) {
    await api_markFeedbackNoticeAsRead({ ids: [props.data.id] })
    readStatus.value = FeedbackReadStatus.READ
  } else {
    await api_markAsRead({ ids: props.data.ids })
    readStatus.value = ReadStatus.READ
  }
  emit('read')
}

async function handleClick() {
  try {
    const noticeType = Number(props.data.noticeType)
    const isFeedbackNotice = [NoticeType.FEEDBACK_CRASH, NoticeType.FEEDBACK_REWARD].includes(noticeType)

    if (!isFeedbackNotice) {
      const res = await api_getPostDetail(props.data.postCode)
      if (!res && props.data.postCode) {
        toast.warning($t('community.noticePostDeleted'))
        await markRead()
        return
      }
    }

    if (props.data.commentId) {
      const exists = await api_exists({ commentId: props.data.commentId })
      if (!exists) {
        toast.warning($t('community.noticeCommentDeleted'))
        await markRead()
        return
      }
    }

    if (noticeType === NoticeType.FOLLOW) {
      const userId = props.data.lastUserIds?.[0] ?? avatars.value[0]?.userId
      if (userId) {
        router.push({
          path: '/pages/community/Personal',
          query: { userId: String(userId) }
        })
      }
    } else if (noticeType === NoticeType.FEEDBACK_CRASH) {
      openFeedbackDetail(props.data.postCode)
    } else if (noticeType === NoticeType.FEEDBACK_REWARD) {
      router.push('/pages/benefits/index')
    } else {
      openPostDetail(props.data.postCode, {
        scrollToComment: !!props.data.commentId
      })
    }

    await markRead()
  } catch (error) {
    console.error(error)
  }
}

const Message: FunctionalComponent = (_, { attrs }) => {
  const template = option.value.title[appStore.locale]
  const templateParser = new TemplateParser(template)
  templateParser.richOutput = false
  templateParser.setStrategy('user', () => {
    const splitSymbol = [LocaleType.ZH_CN, LocaleType.ZH_TW].includes(appStore.locale) ? '、' : ', '
    return avatars.value.map((v: any) => textEllipsis(v.userName, 6)).slice(0, 2).join(splitSymbol)
  })
  templateParser.setStrategy('multiple', () => {
    const number = avatars.value.length
    if (number > 2) {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
        case LocaleType.ZH_TW:
          return `和其他 ${number - 2} 人`
        case LocaleType.EN_US:
          return `and ${number - 2} others `
        case LocaleType.VI_VN:
          return `và ${number - 2} người khác `
        default:
          return ''
      }
    }
    return ''
  })
  templateParser.setStrategy('commentContentSummary', () => String(props.data.commentContentSummary ?? '').replace(/<[^>]*>?/g, ''))
  templateParser.setStrategy('postMessage', () => {
    const result = props.data.postTitle
      || props.data.postContent
      || props.data.postContentHtml
      || props.data.postSummary
      || ''
    return textEllipsis(String(result).replace(/<[^>]*>?/g, ''), 8)
  })
  templateParser.setStrategy('days', () => props.data.duration)
  templateParser.setStrategy('vipType', () => permissionTypesText.value[props.data.permissionType as UserPermissionType])
  return templateParser.parser({
    rootAttrs: attrs as Record<string, unknown>
  })
}
</script>

<template>
  <view class="notice-list-item" @click="handleClick">
    <view class="notice-list-item__icon">
      <view v-if="isUnread" class="notice-list-item__dot" />
      <SvgIcon
        :icon="option.icon"
        size="48"
        :color="appStore.semanticColor.icon['brand-1']"
      />
    </view>

    <view class="notice-list-item__body">
      <view class="notice-list-item__top">
        <view v-if="showAvatar && avatars.length" class="notice-list-item__avatars">
          <image
            v-for="(user, index) in avatars.slice(0, 2)"
            :key="`${user.userId}-${index}`"
            class="notice-list-item__avatar"
            :src="user.icon || '/static/my/avatar.png'"
            mode="aspectFill"
          />
          <text
            v-if="avatars.length > 2"
            class="notice-list-item__avatar-more text-caption-2 color-text-950"
          >
            +{{ avatars.length - 2 }}
          </text>
        </view>
        <text v-if="data.lastNoticeTime" class="notice-list-item__time text-caption-2 color-text-500">
          {{ formatNoticeTime(data.lastNoticeTime) }}
        </text>
      </view>

      <Message class="notice-list-item__message text-body-3b color-text-950" />

      <view v-if="showPostPreview" class="notice-list-item__preview text-caption-1 color-text-500">
        {{ postPreview }}
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.notice-list-item {
  display: flex;
  gap: 24rpx;
  padding: 32rpx 0;
  border-bottom: 1px solid var(--v-border-200);

  &__icon {
    position: relative;
    flex-shrink: 0;
    width: 48rpx;
    padding-top: 4rpx;
  }

  &__dot {
    position: absolute;
    top: 0;
    right: 0;
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: var(--v-state-error-500);
    transform: translate(50%, -50%);
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    margin-bottom: 12rpx;
  }

  &__avatars {
    display: flex;
    align-items: center;
    gap: 12rpx;
    min-width: 0;
  }

  &__avatar {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    flex-shrink: 0;
    background: var(--v-bg-100);
  }

  &__avatar-more {
    flex-shrink: 0;
  }

  &__time {
    flex-shrink: 0;
  }

  &__message {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: baseline;
    word-break: break-word;
  }

  &__preview {
    margin-top: 12rpx;
    padding-left: 16rpx;
    border-left: 4rpx solid var(--v-border-200);
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    white-space: pre-wrap;
    word-break: break-word;
  }
}
</style>
