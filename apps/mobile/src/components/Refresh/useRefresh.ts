export type RefreshHandler = () => any

let handlerId = 0

const handlers: Map<number, RefreshHandler> = new Map()

export async function triggerRefresh() {
  if (handlers.size === 0) return
  try {
    await Promise.allSettled(Array.from(handlers.values()).map(fn => fn()))
  } catch (error) {
  }
}

export function useRefresh(handler?: RefreshHandler) {
  const ids: number[] = []

  const resolvers: Map<number, (value: unknown) => void> = new Map()

  function register(handler: RefreshHandler) {
    const id = handlerId++
    ids.push(id)
    handlers.set(id, () => {
      return new Promise(resolve => {
        const res = handler()
        if (res instanceof Promise) {
          resolvers.set(id, resolve)
          res.finally(() => {
            resolve(undefined)
            resolvers.delete(id)
          })
        } else {
          resolve(undefined)
        }
      })
    })
    return id
  }

  function unregister(id: number) {
    handlers.delete(id)
  }

  onMounted(() => {
    if (handler) {
      register(handler)
    }
  })

  onUnmounted(() => {
    Array.from(resolvers.values()).forEach(resolver => resolver(undefined))
    ids.forEach(unregister)
  })

  return {
    register,
    unregister
  }
}
