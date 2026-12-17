<script lang="tsx" setup>
import type { FunctionalComponent } from 'vue'
import type { Icon } from '@/components/SvgIcon/index.ts'
import { api_exists, api_getPostDetail, api_markAsRead, api_markFeedbackNoticeAsRead } from '@valulu/api/community'
import { LocaleType, UserPermissionType } from '@valulu/enums'
import { MessagePlugin } from 'tdesign-vue-next'
import { useI18n } from 'vue-i18n'
import Avatar from '@/components/Avatar/index.ts'
import SvgIcon from '@/components/SvgIcon/index.ts'
import { useAppStore } from '@/stores/app.ts'
import { useCommunityStore } from '@/stores/community.ts'
import { formatTime, textEllipsis } from '@/utils'
import { stripHtmlToText } from '@/utils/communitySecurity'
import TemplateParser from '@/utils/templateParser.tsx'
import { FeedbackReadStatus, NoticeType, ReadStatus } from '@/views/community/components/NoticeList/types.ts'

interface Props {
  data: Record<string, any>
  showAvatar?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  data: () => ({}),
  showAvatar: true
})

const emit = defineEmits<{
  success: []
}>()

const router = useRouter()
const { t } = useI18n()

const map = new Map<NoticeType, {
  icon: Icon
  title: {
    [key in LocaleType]: string
  }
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
    [LocaleType.EN_US]: 'Your feedback "{{postMessage}}" is similar to existing suggestions and has been marked as "撞车", no reward will be issued temporarily.',
    [LocaleType.VI_VN]: 'Bạn đã gửi phản hồi "{{postMessage}}" tương tự với các đề xuất đã có, đã được đánh dấu là "撞車", không có phần thưởng sẽ được cấp tạm thời.'
  }
})
map.set(NoticeType.FEEDBACK_REWARD, {
  icon: 'ChatBubbleSquareSmiley2',
  title: {
    [LocaleType.ZH_CN]: '恭喜! 您因反馈被采纳获得 {{days}} 天 {{vipType}}, 已发放至您的账户。',
    [LocaleType.ZH_TW]: '恭喜! 您因反饋被採納獲得 {{days}} 天 {{vipType}}, 已發放至您的賬戶。',
    [LocaleType.EN_US]: 'Congratulations! You have received a {{days}}-day {{vipType}} for your feedback acceptance. It has been added to your account.',
    [LocaleType.VI_VN]: 'Chúc mừng! Bạn đã nhận được {{days}} ngày {{vipType}} cho phản hồi của bạn được chấp nhận. Nó đã được thêm vào tài khoản của bạn.'
  }
})

const communityStore = useCommunityStore()

async function handleTo() {
  try {
    async function done() {
      if ([NoticeType.FEEDBACK_CRASH, NoticeType.FEEDBACK_REWARD].includes(props.data.noticeType)) {
        await api_markFeedbackNoticeAsRead({
          ids: [props.data.id]
        })
      } else {
        await api_markAsRead({
          ids: props.data.ids
        })
      }
      // eslint-disable-next-line vue/no-mutating-props
      props.data.readStatus = ReadStatus.READ
      await communityStore.updateNoticeCount()
    }
    if (![NoticeType.FEEDBACK_CRASH, NoticeType.FEEDBACK_REWARD].includes(props.data.noticeType)) {
      const res = await api_getPostDetail(props.data.postCode)
      if (!res && props.data.postCode) {
        MessagePlugin.warning(t('community.noticePostDeleted')).then()
        return await done()
      }
    }
    if (props.data.commentId) {
      const res = await api_exists({
        commentId: props.data.commentId
      })
      if (!res) {
        MessagePlugin.warning(t('community.noticeCommentDeleted')).then()
        return await done()
      }
    }
    if (props.data.noticeType === NoticeType.FOLLOW) {
      router.push({
        name: 'CommunityPersonalDetail',
        params: { id: props.data.lastUserIds[0] }
      })
    } else if (props.data.noticeType === NoticeType.FEEDBACK_CRASH) {
      await router.push({
        name: 'CommunityFeedbackDetail',
        params: { id: props.data.postCode }
      })
    } else if (props.data.noticeType === NoticeType.FEEDBACK_REWARD) {
      await router.push('/user/benefits')
    } else {
      await router.push({
        name: 'CommunityPostDetail',
        params: { id: props.data.postCode },
        query: {
          commentId: props.data.commentId
        }
      })
    }
    await done()
  } catch (err) {
    console.error(err)
  }
}

const option = computed(() => map.get(props.data.noticeType)!)
const isUnread = computed(() => props.data.readStatus === ReadStatus.UNREAD || props.data.readStatus === FeedbackReadStatus.UNREAD)
const PermissionTypesText = computed(() => {
  return {
    [UserPermissionType.NORMAL]: $t('user.permissionNormal'),
    [UserPermissionType.VIP_EXPERIENCE]: $t('user.permissionVipTrial'),
    [UserPermissionType.VIP_PRO_EXPERIENCE]: $t('user.permissionVipProTrial'),
    [UserPermissionType.VIP]: $t('user.permissionVip'),
    [UserPermissionType.VIP_PRO]: $t('user.permissionVipPro')
  }
})
const appStore = useAppStore()

const Message: FunctionalComponent = (_, { attrs }) => {
  const template = option.value.title[appStore.locale]
  const templateParser = new TemplateParser(template)
  // 用户名等策略返回值按纯文本渲染，避免 innerHTML XSS
  templateParser.richOutput = false
  templateParser.setStrategy('user', () => {
    const splitSymbol = [LocaleType.ZH_CN, LocaleType.ZH_TW].includes(appStore.locale) ? '、' : ', '
    return props.data.lastUsers.map((v: any) => textEllipsis(v.userName, 6)).slice(0, 2).join(splitSymbol)
  })
  templateParser.setStrategy('multiple', () => {
    const number = props.data.lastUsers.length
    if (number > 2) {
      switch (appStore.locale) {
        case LocaleType.ZH_CN:
          return `和其他 ${number - 2} 人`
        case LocaleType.ZH_TW:
          return `和其他 ${number - 2} 人`
        case LocaleType.EN_US:
          return `and ${number - 2} others `
        case LocaleType.VI_VN:
          return `và ${number - 2} người khác `
        default:
          return '{{multiple}}'
      }
    }
    return ''
  })
  templateParser.setStrategy('commentContentSummary', () => stripHtmlToText(props.data.commentContentSummary))
  templateParser.setStrategy('postMessage', () => {
    const result = props.data.postTitle || props.data.postContent || props.data.postContentHtml || props.data.postSummary
    return textEllipsis(stripHtmlToText(result), 8)
  })
  templateParser.setStrategy('days', () => props.data.duration)
  templateParser.setStrategy('vipType', () => PermissionTypesText.value[props.data.permissionType as UserPermissionType])
  return templateParser.parser(attrs as Record<string, unknown>)
}

const postContentText = computed(() => stripHtmlToText(props.data.postContent))
</script>

<template>
  <div class="notice-list-item cursor-pointer" @click="handleTo">
    <div class="notice-list-item-icon">
      <i v-if="isUnread" class="notice-list-item-dot" />
      <SvgIcon
        :color="appStore.semanticColor.icon['brand-1']"
        :icon="option.icon"
        size="24"
      />
    </div>
    <div>
      <div class="flex flex-items-center flex-justify-between">
        <div v-if="props.showAvatar" class="mb-12px flex flex-items-center gap-12px">
          <Avatar v-for="(v, i) in props.data.lastUsers.slice(0, 2)" :key="i" :image="v.icon" size="36" />
          <div
            v-if="props.data.lastUsers.length > 2"
            class="w-36px h-36px text-body-3 color-text-950"
          >
            +{{ props.data.lastUsers.length - 2 }}
          </div>
        </div>
        <div v-if="props.data?.lastNoticeTime">
          {{ formatTime(props.data?.lastNoticeTime) }}
        </div>
      </div>
      <Message class="notice-list-item-message text-body-3b color-text-950" />
      <div
        v-if="postContentText"
        class="mt-12px text-body-3 color-text-500 paragraph"
      >
        {{ postContentText }}
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@/styles/mixin.less';

.notice-list-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid var(--v-border-200);

  &:last-child {
    border-bottom: none;
  }

  .paragraph {
    .text-overflow-ellipsis(3);
    word-break: break-word;
    white-space: pre-wrap;
    overflow-wrap: break-word;
  }
  .notice-list-item-message {
    word-break: break-all;
  }

  .notice-list-item-icon {
    position: relative;
    flex-shrink: 0;
  }

  .notice-list-item-dot {
    position: absolute;
    top: -4px;
    right: -4px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: var(--v-state-error-500);
    transform: translate(50%, -50%);
    pointer-events: none;
  }
}
</style>
