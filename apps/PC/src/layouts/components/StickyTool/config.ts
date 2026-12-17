import type { Icon } from '@valulu/svg-library'
import { $t } from '@/utils'

export const floatingToolActions = [
  'valueClaw',
  'marketAnalysis',
  'points',
  'rebate',
  'ai',
  'guide',
  'app',
  'social',
  'more'
] as const

export type FloatingToolAction = typeof floatingToolActions[number]

export interface FloatingToolItem {
  id: FloatingToolAction
  title: string
  analyticsKey: number
  icon?: Icon
  image?: string
  color?: string
}

export const floatingToolLayoutConfig = {
  launcherSize: 52,
  itemSize: 96,
  labelHeight: 30,
  radius: 80,
  minRadius: 72,
  viewportPadding: 20,
  menuPadding: 16,
  edgeArcDeg: 120,
  cornerArcDeg: 94,
  centerArcDeg: 170,
  dashboardArcDeg: 252,
  halfArcDeg: 138,
  quarterArcDeg: 72,
  edgeActivationPadding: 12,
  halfVisibleCount: 4,
  quarterVisibleCount: 2
}

export function useFloatingToolItems() {
  return computed((): FloatingToolItem[] => [
    {
      id: 'valueClaw',
      title: $t('layout.valueClaw'),
      analyticsKey: 2,
      icon: 'AiChipRobot',
      color: 'var(--v-bg-brand-1)'
    },
    {
      id: 'marketAnalysis',
      title: $t('layout.stickyMarket'),
      analyticsKey: 3,
      icon: 'PointChart',
      color: 'var(--v-bg-brand-1)'
    },
    {
      id: 'points',
      title: $t('points.pointQuickTitle'),
      analyticsKey: 7,
      icon: 'CoinsStack',
      color: 'var(--v-bg-brand-1)'
    },
    {
      id: 'rebate',
      title: $t('route.ReferralFriends'),
      analyticsKey: 10,
      icon: 'GiveGift',
      color: 'var(--v-state-warning-500)'
    },
    {
      id: 'ai',
      title: $t('layout.AI'),
      analyticsKey: 1,
      icon: 'CustomerSupport3',
      color: 'var(--v-bg-brand-1)'
    },
    {
      id: 'guide',
      title: $t('layout.quickGuideMini'),
      analyticsKey: 4,
      icon: 'HelpQuestion1',
      color: 'var(--v-bg-brand-1)'
    },
    {
      id: 'app',
      title: 'App',
      analyticsKey: 5,
      icon: 'ScanCode',
      color: 'var(--v-bg-brand-1)'
    },
    {
      id: 'social',
      title: $t('layout.social'),
      analyticsKey: 6,
      icon: 'CommunityIcon',
      color: 'var(--v-bg-brand-1)'
    }
  ])
}
