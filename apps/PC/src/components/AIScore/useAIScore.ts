import { useAppStore } from '@/stores/app'

export function useAIScore() {
  const appStore = useAppStore()
  
  function getColor(options: { level?: number, score?: number }) {
    const { level, score = 0 } = options
    const colorValue = 500
    if (level) {
      if (level === 1) return appStore.semanticColor.state.success[colorValue]
      if (level === 2) return appStore.semanticColor.state.yellow[colorValue]
      if (level === 3) return appStore.semanticColor.state.warning[colorValue]
      return appStore.semanticColor.state.warning[colorValue]
    } else {
      if (score >= 80) return appStore.semanticColor.state.warning[colorValue] // (0, 45) | [80, ∞) => 3 级风险
      if (score >= 55) return appStore.semanticColor.state.success[colorValue] // [55, 80) => 1 级风险
      if (score >= 45) return appStore.semanticColor.state.yellow[colorValue] // [45, 55) => 2 级风险
      return appStore.semanticColor.state.warning[colorValue]
    }
  }

  function getBackground(options: { level?: number, score?: number }) {
    const { level, score = 0 } = options
    if (level) {
      if (level === 1) return appStore.semanticColor.alpha.green
      if (level === 2) return appStore.semanticColor.alpha.yellow
      if (level === 3) return appStore.semanticColor.alpha.orange
      return appStore.semanticColor.alpha.orange
    } else {
      if (score >= 80) return appStore.semanticColor.alpha.orange // (0, 45) | [80, ∞) => 3 级风险
      if (score >= 55) return appStore.semanticColor.alpha.green // [55, 80) => 1 级风险
      if (score >= 45) return appStore.semanticColor.alpha.yellow // [45, 55) => 2 级风险
      return appStore.semanticColor.alpha.orange
    }
  }

  return {
    getColor,
    getBackground
  }
}
