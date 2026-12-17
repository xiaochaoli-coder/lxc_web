<script setup lang="ts">
import type { ValueClawQuota, ValueClawScheduleTask, ValueClawSession } from '@valulu/api/valueClaw'
import type { Mode, SessionType, ValueClawAccessBlockedReason } from './types'
import dayjs from 'dayjs'
import ScrollView from '@/components/ScrollView'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user.ts'
import {
  getValueClawChatModeTabStyle,
  VALUE_CLAW_CHAT_SIDEBAR_WIDTH_PX,
  VALUE_CLAW_SESSION_TITLE_MAX
} from './config'
import ModeIcon from './Main/ModeIcon.vue'
import SidebarCreditPanel from './SidebarCreditPanel.vue'
import SidebarSettingsDialog from './SidebarSettingsDialog.vue'
import { getValueClawModeI18n, useValueClawAnalysisModeList, useValueClawChatModeList } from './utils/modeLabels'
import { sessionListId } from './utils/sessionListId'

interface Props {
  expanded: boolean
  presentation: 'inline' | 'drawer'
  sessionType: SessionType
  sessionMode: Mode
  activeMode: Mode | null
  activeSessionId: string | null
  editingSessionId: string | null
  sessions: ValueClawSession[]
  sessionsInitialLoading?: boolean
  unreadSessionIds?: string[]
  scheduleTasks?: ValueClawScheduleTask[]
  scheduleTasksLoading?: boolean
  scheduleTasksVisible?: boolean
  pendingScheduleTaskSwitchIds?: string[]
  accessReady: boolean
  canUseChat: boolean
  blockedReason: ValueClawAccessBlockedReason | null
  quota: ValueClawQuota | null
  quotaLoading?: boolean
  showTgEntry?: boolean
  tgBindingLoading?: boolean
  tgBound?: boolean
  tgButtonLabel?: string
  /** 濠电姷鏁告慨鐑藉极閹间礁纾婚柣鎰惈缁犳澘鈹戦悩宕囶暡闁稿骸绉电换婵囩節閸屾粌顣虹紓浣插亾閻庯綆鍋佹禍婊堟煙閹规劖纭惧ù鐘欏洦鐓曢柡鍐ㄥ€归崵鈧梺瀹狀潐閸ㄥ潡骞冨▎鎾崇骇闁瑰濮冲鎾绘⒒娴ｇ儤鍤€闁硅绻濋獮鍐磼閻愵亖鍋撴笟鈧浠嬵敇閻愯尪鈧灝鈹戦埥鍡楃仩闁圭⒈鍋婇幃妯荤瑹閳ь剙顫忓ú顏勭畾鐟滃繒绮绘繝姘厓鐟滄粓宕滃杈╃煓闁圭儤顨呯粈?z-index闂傚倸鍊搁崐鎼佸磹閻戣姤鍊块柨鏃堟暜閸嬫挾绮☉妯诲櫧闁活厽鐟╅弻鐔告綇妤ｅ啯顎嶉梺绋垮椤ㄥ﹪寮诲☉妯兼殕闁逞屽墴瀹曟垵鈽夊鍛啍闂傚倸鍊搁…顒勫磻閸曨個娲晝閳ь剝鐏嬮棅顐㈡处閹告挳寮搁弮鈧穱濠囧Χ閸曨剦妯傜紓浣筋嚙濡瑩濡甸崟顖氬唨闁靛ě灞炬闂佽崵濮甸崝褏鎹㈠┑瀣摕闁靛牆顦幑鑸点亜閹捐泛浠掑瑙勬礈缁辨挻鎷呴搹鐟扮闂佺儵鏅╅崹鍫曟偘椤曗偓瀵粙顢樿閺咃綁姊虹紒妯哄妞ゆ洦鍘界粋宥嗐偅閸愨斁鎷绘繛杈剧秬濞咃絿鏁☉姘辩＜閻庯綆浜炵粻鑽も偓瑙勬礃濞茬喎螞閸愩劉妲堥柛妤冨仦椤撳潡姊绘担椋庝覆缂佽弓绮欏鐢割敆閸曨偆顦у┑鐘诧工閻楀﹪鎮￠弴鐔虹闁瑰瓨绻傞懜褰掓偨椤栥倗绋荤紒缁樼箞濡啫鈽夐崡鐐插闂備胶绮幐楣冨窗閺嶎厼钃熼柣鏂垮悑閻掍粙鏌ㄩ弴妤€浜鹃梺鍝勵儑閸犳劙濡甸崟顔剧杸闁哄洨鍋為悘浣虹磽娴ｄ粙鍝洪悽顖涱殔椤洩绠涘☉妯溾晝鎲歌箛娑欏仾闁告洦鍨遍埛鎴︽煕濠靛棗顏悗姘卞娣囧﹪顢曢敐鍥╃暤闂佷紮绲块弻澶愬Φ閹版澘绠虫繝闈涙处濞呮捇姊绘担铏瑰笡闁瑰摜顭堥～婵嬫晜閸撗呯劸闂佸湱铏庨崰妤呭煕閹烘鐓曢悘鐐插⒔閹冲懘鎮归幇顏勫祮闁哄本绋撻埀顒婄秵娴滄粓顢旈銏″癄婵犻潧顑嗛悡鐔兼煏韫囧鐒洪柣鎺斿亾濞艰鈹戠€ｎ偄鈧灚顨ラ悙鑼虎闁告梹纰嶇换娑氭嫚瑜忛悾鐢碘偓瑙勬礃閸ㄥ灝顕ｆ禒瀣╅柨婵嗗閻╁酣姊绘担绛嬫綈婵犮垺蓱閺呰埖鎯旈敐鍡╂綗闂佽顔栭崰姘卞婵傜绾ч柛顐ｇ☉婵＄晫绱掗埀顒傗偓锝庡枟閻? */
  popupZIndex?: number
  /** 闂傚倸鍊搁崐鎼佸磹閻戣姤鍤勯柛顐ｆ磵閳ь剨绠撳畷濂稿閳ュ啿绨ラ梻浣稿閸嬩線宕曟潏鈺冪焼濠㈣泛澶囬崑鎾诲礂婢跺﹣澹曢梻浣告啞濞诧箓宕滃▎鎾崇闁汇垹鎲￠埛鎴犵磼椤栨稒绀€濠⒀勭叀閹筹綀顦查棁澶嬬節婵犲倸顏柣顓熷浮閺岋紕浠﹂崜褎鍒涢梺鐐藉劵缁犳捇鐛€ｎ亖鏀介柛鎰╁妺婢规洟鏌熼崗鑲╂殬闁搞劎鍎ら崚濠囧箻椤旂晫鍘遍梺鍦亾濞兼瑧寰婄紒妯肩闁割偅绋戞慨鍌涗繆椤愩垺鍤囨い銏℃礋婵偓闁斥晛鍟崐閿嬬節閻㈤潧浠滄い鏇ㄥ弮瀹曟顫滈埀顒勭嵁閸愵喗鍊婚柦妯侯槺椤旀帞绱撻崒娆戝妽闁挎岸鏌嶈閸撴瑩鎮ユ總绋胯摕闁挎繂顦粻娑欍亜閹烘垵鈧綊骞夐懖鈺冪＝濞达絾褰冩禍楣冩⒑閸撴彃浜栭柛搴㈢叀閹ょ疀濞戞瑧鍘遍梺闈涱檧缁茶姤淇婃總鍛婄厱婵犻潧娲﹂妵婵嬫煛瀹€鈧崰鏍€佸▎鎾村殥闁靛牆娲ㄩ崢顖氣攽閻樻鏆柛鎾寸箞楠炲啴宕掗悙鍙夌€梺鍛婂姦閸犳牠鎮為崹顐犱簻闁圭儤鍨甸顏堟煕鐎ｎ亜鈧潡寮婚敓鐘茬倞闁靛鍎虫禒楣冩⒑缁嬫鍎滅紒韫矙濠€渚€姊洪幐搴ｇ畵婵炴潙鍊块幃鐐淬偅閸愨晝鍘撻梻浣哥仢椤戝棝藟閸儲鐓涚€光偓鐎ｎ剛袦婵犵鈧磭鍩ｇ€规洏鍔戦、姘跺川椤曞棛绀傞梻浣筋嚙濮橈箓锝炴径濞掑搫顫滈埀顒勫Υ閸愨晝绡€闁告剬鍛暰闂備胶绮崹鐓幬涢崟顐ｆ殰闂傚倷绶氬褔鏁嶈箛娑樺窛妞ゅ繐鎳愭禍? */
  showUserSettings?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  quotaLoading: false,
  sessionsInitialLoading: false,
  unreadSessionIds: () => [],
  scheduleTasks: () => [],
  scheduleTasksLoading: false,
  scheduleTasksVisible: false,
  pendingScheduleTaskSwitchIds: () => [],
  showTgEntry: false,
  tgBindingLoading: false,
  tgBound: false,
  tgButtonLabel: '',
  popupZIndex: 9100,
  showUserSettings: false
})

const emit = defineEmits<{
  create: [mode: Mode]
  selectMode: [mode: Mode]
  selectSession: [sessionId: string]
  startRename: [sessionId: string]
  saveSessionTitle: [payload: { id: string, title: string }]
  cancelRename: []
  delete: [item: ValueClawSession]
  toggleScheduleTask: [payload: { taskId: string, enabled: boolean }]
  editScheduleTask: [task: ValueClawScheduleTask]
  cancelScheduleTask: [task: ValueClawScheduleTask]
  blockedCta: []
  buyCredit: []
  openUser: []
  openTg: []
}>()

const appStore = useAppStore()
const userStore = useUserStore()

const sidebarWidth = `${VALUE_CLAW_CHAT_SIDEBAR_WIDTH_PX}px`

const defaultAvatar = new URL('@/assets/images/common/avatar.svg', import.meta.url).href

const modeList = useValueClawChatModeList()
const analysisModeList = useValueClawAnalysisModeList()

const name = computed(() => {
  if (!userStore.isLogin)
    return $t('valueClaw.notLoggedIn')
  return userStore.userInfo?.username || $t('valueClaw.defaultUsername')
})
const userIcon = computed(() => userStore.userInfo?.icon || defaultAvatar)

const settingsVisible = ref(false)

const settingsOverlayZIndex = computed(() => props.popupZIndex + 100)

const editingTitle = ref('')
const titleInputRef = useTemplateRef<unknown>('titleInput')

function normalizeSessionMode(mode: ValueClawSession['mode']): Mode {
  if (mode === 'job' || mode === 'strategy' || mode === 'interpretation' || mode === 'token_analysis')
    return mode
  return 'default'
}

function normalizeSessionType(type: ValueClawSession['type']): SessionType {
  return type === 'analysis' ? 'analysis' : 'chat'
}

const currentSession = computed(() =>
  props.sessions.find(item => sessionListId(item) === props.activeSessionId) ?? null
)

const selectedMode = computed<Mode | null>(() =>
  props.activeMode ?? (currentSession.value ? normalizeSessionMode(currentSession.value.mode) : props.sessionMode)
)

const currentModeList = computed(() =>
  props.sessionType === 'analysis' ? analysisModeList.value : modeList.value
)

const filteredSessions = computed(() => {
  if (!selectedMode.value)
    return props.sessions.filter(item => normalizeSessionType(item.type) === props.sessionType)
  return props.sessions.filter(
    item =>
      normalizeSessionType(item.type) === props.sessionType
      && normalizeSessionMode(item.mode) === selectedMode.value
  )
})

const showSessionsEmpty = computed(() =>
  !props.sessionsInitialLoading
  && !filteredSessions.value.length
)

const sessionsEmptyText = computed(() =>
  props.sessionType === 'analysis'
    ? $t('valueClaw.analysisSessionsEmpty')
    : $t('valueClaw.sessionsEmpty')
)

const showScheduleTasks = computed(() =>
  props.scheduleTasksVisible && props.sessionType === 'chat' && selectedMode.value === 'job'
)

const showScheduleTasksEmpty = computed(() =>
  !props.scheduleTasksLoading
  && !props.scheduleTasks.length
)

const iconColor = computed(() => appStore.semanticColor.icon['500'])
const dangerIconColor = computed(() => appStore.semanticColor.state.error['500'])

function sessionDisplayTitle(session: ValueClawSession) {
  return session.title?.trim() || $t('valueClaw.newChat')
}

function formatSessionListTime(session: ValueClawSession) {
  const raw = session.lastMessageTime ?? session.createTime
  if (!raw)
    return ''
  const time = dayjs(raw)
  if (!time.isValid())
    return ''
  return time.format('MM/DD HH:mm')
}

function resolveTitleInputInstance() {
  const raw = titleInputRef.value
  if (!raw)
    return null
  if (Array.isArray(raw))
    return raw.find(Boolean) ?? null
  return raw
}

function focusEditingTitleInput() {
  const instance = resolveTitleInputInstance() as {
    focus?: (options?: { cursor?: 'start' | 'end' | 'all' }) => void
    $el?: HTMLElement
  } | null
  if (!instance)
    return
  if (typeof instance.focus === 'function') {
    instance.focus({ cursor: 'all' })
    return
  }
  const input = instance.$el?.querySelector('input')
  if (input instanceof HTMLInputElement) {
    input.focus()
    input.select()
  }
}

watch(
  () => props.editingSessionId,
  async sessionId => {
    if (!sessionId) {
      editingTitle.value = ''
      return
    }
    const item = props.sessions.find(row => sessionListId(row) === sessionId)
    editingTitle.value = item ? sessionDisplayTitle(item) : ''
    await nextTick()
    focusEditingTitleInput()
  }
)

function isEditing(sessionId: string) {
  return props.editingSessionId === sessionId
}

function handleItemClick(item: ValueClawSession) {
  const id = sessionListId(item)
  if (isEditing(id))
    return
  emit('selectSession', id)
}

function handleStartRename(item: ValueClawSession) {
  emit('startRename', sessionListId(item))
}

function handleSaveTitle(item: ValueClawSession) {
  emit('saveSessionTitle', { id: sessionListId(item), title: editingTitle.value.trim() })
}

function handleTitleKeydown(_value: unknown, context: { e: KeyboardEvent }) {
  if (context.e.key === 'Escape')
    emit('cancelRename')
}

function handleDelete(item: ValueClawSession) {
  emit('delete', item)
}

function handleCreateSession() {
  if (props.sessionType !== 'chat')
    return
  emit('create', selectedMode.value ?? 'default')
}

function sessionHasUnread(sessionId: string) {
  return props.unreadSessionIds.includes(sessionId)
}

function getModeTabText(mode: Mode) {
  return getValueClawModeI18n(mode, 'label', props.sessionType)
}

function isScheduleTaskEnabled(task: ValueClawScheduleTask) {
  return task.status === 1
}

function isScheduleTaskSwitchDisabled(task: ValueClawScheduleTask) {
  if (props.pendingScheduleTaskSwitchIds.includes(task.id))
    return true
  if (task.status === 3 || task.status === 4)
    return true
  if (task.status === 1)
    return !task.pausable
  if (task.status === 2)
    return !task.resumable
  return true
}

function isScheduleTaskEditingDisabled(task: ValueClawScheduleTask) {
  return !task.editable
}

function isScheduleTaskCancelDisabled(task: ValueClawScheduleTask) {
  return !task.cancelable
}

function handleScheduleTaskToggle(task: ValueClawScheduleTask, enabled: boolean) {
  emit('toggleScheduleTask', { taskId: task.id, enabled })
}
</script>

<template>
  <div
    class="sidebar"
    :class="{
      'sidebar--drawer': presentation === 'drawer',
      'is-collapsed': !expanded,
    }"
    role="region"
    :aria-label="$t('valueClaw.sidebarAriaLabel')"
    :aria-hidden="!expanded"
    :inert="!expanded"
  >
    <div class="panel">
      <div class="sidebar-main">
        <div class="sidebar-nav">
          <div class="mode-tabs">
            <button
              v-for="item in currentModeList"
              :key="item.mode"
              type="button"
              class="mode-tab"
              :class="selectedMode === item.mode && 'is-active'"
              :style="getValueClawChatModeTabStyle(item.mode, selectedMode === item.mode)"
              @click="emit('selectMode', item.mode)"
            >
              <span class="mode-tab-icon">
                <ModeIcon :mode="item.mode" :size="28" />
              </span>
              <span class="mode-tab-label">{{ getModeTabText(item.mode) }}</span>
            </button>
          </div>
        </div>

        <div class="list-wrap">
          <div v-if="sessionType === 'chat'" class="list-create">
            <t-button size="small" theme="primary" variant="outline" block @click="handleCreateSession">
              {{ $t('valueClaw.newSession') }}
            </t-button>
          </div>
          <div class="section">
            <div class="recent-header">
              <span class="recent-label">{{ $t('valueClaw.recentChats') }}</span>
            </div>
            <ScrollView class="list-scroll list-scroll--sessions">
              <div v-if="showSessionsEmpty" class="list-empty">
                {{ sessionsEmptyText }}
              </div>
              <ul v-else-if="filteredSessions.length" class="list">
                <li
                  v-for="item in filteredSessions"
                  :key="sessionListId(item)"
                  class="item"
                  :class="{
                    'is-active': sessionListId(item) === activeSessionId,
                    'is-editing': isEditing(sessionListId(item)),
                  }"
                  @click="handleItemClick(item)"
                >
                  <div class="item-title-row">
                    <t-input
                      v-if="isEditing(sessionListId(item))"
                      ref="titleInput"
                      v-model="editingTitle"
                      size="small"
                      :maxlength="VALUE_CLAW_SESSION_TITLE_MAX"
                      class="item-title-input"
                      @click.stop
                      @blur="handleSaveTitle(item)"
                      @keydown="handleTitleKeydown"
                    />
                    <template v-else>
                      <div class="item-title">
                        {{ sessionDisplayTitle(item) }}
                      </div>
                      <span
                        v-if="sessionHasUnread(sessionListId(item))"
                        class="item-unread-dot"
                        aria-hidden="true"
                      />
                    </template>
                  </div>
                  <div class="item-meta-row">
                    <span
                      v-if="formatSessionListTime(item)"
                      class="item-time"
                    >{{ formatSessionListTime(item) }}</span>
                    <div class="item-actions" @click.stop>
                      <t-button
                        size="small"
                        theme="default"
                        variant="text"
                        class="item-action-btn"
                        :aria-label="$t('valueClaw.rename')"
                        @click="handleStartRename(item)"
                      >
                        <SvgIcon icon="PencilSquare" size="16" :color="iconColor" :fixed-color="false" />
                      </t-button>
                      <t-button
                        size="small"
                        theme="default"
                        variant="text"
                        class="item-action-btn"
                        :aria-label="$t('valueClaw.delete')"
                        @mousedown.prevent
                        @click="handleDelete(item)"
                      >
                        <SvgIcon icon="Delete1" size="16" :color="iconColor" :fixed-color="false" />
                      </t-button>
                    </div>
                  </div>
                </li>
              </ul>
            </ScrollView>
          </div>

          <div v-if="showScheduleTasks" class="task-section">
            <div class="recent-header recent-header--tasks">
              <span class="recent-label">{{ $t('valueClaw.myTasks') }}</span>
            </div>
            <ScrollView class="list-scroll list-scroll--tasks">
              <div v-if="showScheduleTasksEmpty" class="list-empty">
                {{ $t('valueClaw.scheduleTasksEmpty') }}
              </div>
              <ul v-else class="task-list">
                <li
                  v-for="task in scheduleTasks"
                  :key="task.id"
                  class="task-item"
                >
                  <div class="task-item-title" :class="isScheduleTaskEnabled(task) && 'is-active'">
                    {{ task.displayName }}
                  </div>
                  <div class="task-item-actions">
                    <t-switch
                      size="small"
                      :model-value="isScheduleTaskEnabled(task)"
                      :disabled="isScheduleTaskSwitchDisabled(task)"
                      @update:model-value="handleScheduleTaskToggle(task, $event)"
                    />
                    <t-button
                      size="small"
                      theme="default"
                      variant="text"
                      class="item-action-btn task-action-btn"
                      :disabled="isScheduleTaskEditingDisabled(task)"
                      :aria-label="$t('valueClaw.editTask')"
                      @click="emit('editScheduleTask', task)"
                    >
                      <SvgIcon icon="PencilSquare" size="16" :color="iconColor" :fixed-color="false" />
                    </t-button>
                    <t-button
                      size="small"
                      theme="default"
                      variant="text"
                      class="item-action-btn task-action-btn task-action-btn--danger"
                      :disabled="isScheduleTaskCancelDisabled(task)"
                      :aria-label="$t('valueClaw.cancelTask')"
                      @click="emit('cancelScheduleTask', task)"
                    >
                      <SvgIcon icon="Delete1" size="16" :color="dangerIconColor" :fixed-color="false" />
                    </t-button>
                  </div>
                </li>
              </ul>
            </ScrollView>
          </div>
        </div>
      </div>

      <div class="footer">
        <SidebarCreditPanel
          :loading="!accessReady || quotaLoading"
          :can-use-chat="canUseChat"
          :blocked-reason="blockedReason"
          :quota="quota"
          @cta="emit('blockedCta')"
          @buy="emit('buyCredit')"
        />

        <t-button
          v-if="showTgEntry"
          block
          size="small"
          class="btn-tg"
          :class="tgBound && 'btn-tg--bound'"
          :variant="tgBound ? 'base' : 'outline'"
          :theme="tgBound ? 'success' : 'default'"
          :loading="tgBindingLoading"
          @click="emit('openTg')"
        >
          {{ tgButtonLabel }}
        </t-button>

        <div class="user-row">
          <button type="button" class="user" @click="emit('openUser')">
            <t-avatar
              class="user-avatar"
              shape="circle"
              size="28px"
              :image="userIcon"
            />
            <span class="user-name">{{ name }}</span>
          </button>
          <button
            v-if="showUserSettings"
            type="button"
            class="user-more"
            :aria-label="$t('common.settings')"
            @click.stop="settingsVisible = true"
          >
            <SvgIcon icon="More" size="16" :color="iconColor" :fixed-color="false" />
          </button>
        </div>

        <SidebarSettingsDialog
          v-model:visible="settingsVisible"
          :overlay-z-index="settingsOverlayZIndex"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';

.sidebar {
  display: flex;
  flex-direction: column;
  flex: 1;
  align-self: stretch;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}

.sidebar--drawer {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  z-index: 30;
  width: v-bind(sidebarWidth);
  min-width: v-bind(sidebarWidth);
  flex-shrink: 0;
  background: var(--v-bg-dialog-000);
  border-right: 1px solid var(--v-border-200);
  box-shadow: 4px 0 16px rgba(0, 0, 0, 0.08);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
  transform: translateX(0);

  &.is-collapsed {
    transform: translateX(-100%);
    pointer-events: none;
    box-shadow: none;
    border-right-color: transparent;
  }
}

.sidebar:not(.sidebar--drawer) {
  flex: 1;
  align-self: stretch;
  min-height: 0;
  min-width: 0;
  width: v-bind(sidebarWidth);
  height: 100%;
  transition:
    width 0.3s ease,
    border-color 0.3s ease;

  &.is-collapsed {
    width: 0;
    border-right-color: transparent;
    border-right-width: 0;
    pointer-events: none;
  }
}

.panel {
  box-sizing: border-box;
  width: v-bind(sidebarWidth);
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  min-width: v-bind(sidebarWidth);

  :deep(.t-button) {
    border-radius: 0;
  }
}

.sidebar-main {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  overflow: hidden;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  padding: 12px;
  flex-shrink: 0;
  align-items: center;
  width: 116px;
}

.mode-tabs {
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: center;
  width: 100%;
}

.mode-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 92px;
  min-height: 72px;
  padding: 8px 6px;
  border: none;
  background: var(--v-bg-dialog-000);
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;

  &:not(.is-active) {
    color: var(--v-text-500);
  }

  &:not(.is-active):hover {
    background: var(--v-bg-50);
    color: var(--vc-mode-hover-border);
  }

  &.is-active {
    background: var(--vc-mode-active-bg);
    color: var(--vc-mode-active-color);
  }
}

.mode-tab-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.mode-tab-label {
  .text-caption-1();
  width: 100%;
  color: inherit;
  text-align: center;
  white-space: nowrap;
}

.list-wrap {
  flex: 1;
  min-height: 0;
  min-width: 256px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
  padding: 16px;
}

.section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.task-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-top: 16px;
  border-top: 1px solid var(--v-border-200);
}

.recent-header {
  display: flex;
  align-items: center;
  gap: 4px;
  padding-bottom: 16px;
  flex-shrink: 0;
}

.recent-label {
  flex: 1;
  min-width: 0;
  .text-caption-2();
  color: var(--v-text-400);
}

.list-create {
  flex-shrink: 0;
}

.list-scroll {
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.list-empty {
  .text-caption-2();
  color: var(--v-text-400);
  padding: 8px 12px;
  text-align: center;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.task-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.item {
  padding: 8px 12px;
  margin-bottom: 4px;
  cursor: pointer;
  background-color: transparent;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: var(--v-bg-100);
  }

  &:active:not(.is-editing) {
    background-color: var(--v-bg-brand-1-light);
  }

  &.is-active {
    background-color: var(--v-bg-brand-1-light);
  }

  &.is-editing {
    cursor: default;
  }
}

.item-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 20px;
}

.item-unread-dot {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--v-state-error-500);
}

.item-title {
  flex: 1;
  min-width: 0;
  height: 20px;
  .text-caption-1();
  line-height: 20px;
  color: var(--v-text-800);
  .text-overflow-ellipsis();
}

.item.is-active .item-title {
  color: var(--v-text-brand-1);
}

.item-title-input {
  flex: 1;
  min-width: 0;
  height: 20px;

  :deep(.t-input) {
    width: 100%;
    height: 20px;
    padding: 0;
    border-radius: 2px;
  }

  :deep(.t-input__wrap) {
    height: 20px;
    min-height: 20px;
    padding: 0;
  }

  :deep(.t-input__inner) {
    height: 20px;
    min-height: 20px;
    padding: 0 4px;
    font-size: 14px;
    line-height: 20px;
  }
}

.item-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-top: 4px;
  min-height: 24px;
}

.item-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 2px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}

.item-time {
  flex: 1;
  min-width: 0;
  .text-caption-2();
  color: var(--v-text-400);
  line-height: 24px;
  white-space: nowrap;
}

.item-action-btn {
  min-width: 24px;
  height: 24px;
  padding: 0 2px;
}

.item:hover .item-actions,
.item.is-active .item-actions,
.item.is-editing .item-actions {
  opacity: 1;
  pointer-events: auto;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 24px;
  margin-bottom: 16px;
  justify-content: space-between;
}

.task-item:last-child {
  margin-bottom: 0;
}

.task-item-title {
  .text-caption-1();
  flex: 1;
  min-width: 0;
  color: var(--v-text-800);
  line-height: 20px;
  white-space: nowrap;
  .text-overflow-ellipsis();
}

.task-item-title.is-active {
  color: var(--v-text-800);
}

.task-item-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  width: 96px;
  min-width: 96px;
  justify-content: flex-end;
}

.task-action-btn {
  min-width: 24px;
  flex-shrink: 0;
}

.task-action-btn--danger {
  color: var(--v-state-error-500);
}

.footer {
  flex-shrink: 0;
  margin-top: auto;
  padding: 12px;
  border-top: 1px solid var(--v-border-200);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.btn-tg:not(.btn-tg--bound) {
  color: var(--v-text-500);
}

.user-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.user {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  padding: 4px 0;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }
}

.user-more {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }
}

.user-avatar {
  flex-shrink: 0;
}

.user-name {
  .text-caption-1();
  color: var(--v-text-600);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar--drawer,
  .sidebar:not(.sidebar--drawer) {
    transition-duration: 0.01ms !important;
  }

  .item {
    transition-duration: 0.01ms !important;
  }

  .item-actions {
    transition-duration: 0.01ms !important;
  }
}
</style>
