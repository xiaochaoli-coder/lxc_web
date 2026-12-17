import type { Directive } from 'vue'

type Options = Partial<{
  distance: number
  duration: number
}>

const defaultOptions: Options = {
  distance: 80,
  duration: 500
}

const weakMap = new WeakMap<Element, Animation>()

const ob = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting && weakMap.has(entry.target)) {
      weakMap.get(entry.target)?.play()
      ob.unobserve(entry.target)
    }
  }
})

export function useDirectives(options: Options = {}) {
  options = Object.assign({}, defaultOptions, options)
  const vSlideIn: Directive = {
    mounted(el: HTMLElement, binding) {
      // 支持的方向：'up'（默认）、'left'、'right'
      const direction = binding.value || 'up'
      
      let transformStart = ''
      let transformEnd = ''
      
      switch (direction) {
        case 'left':
          transformStart = `translateX(-${options.distance}px)`
          transformEnd = `translateX(0)`
          break
        case 'right':
          transformStart = `translateX(${options.distance}px)`
          transformEnd = `translateX(0)`
          break
        case 'up':
        default:
          transformStart = `translateY(${options.distance}px)`
          transformEnd = `translateY(0)`
          break
      }
      
      const animation = el.animate([{
        transform: transformStart,
        opacity: 0
      }, {
        transform: transformEnd,
        opacity: 1
      }], {
        duration: options.duration,
        easing: 'ease-in-out',
        fill: 'forwards'
      })
      animation.pause()
      ob.observe(el)
      weakMap.set(el, animation)
    },
    unmounted(el: HTMLElement) {
      ob.unobserve(el)
    }
  }

  return {
    vSlideIn
  }
}
