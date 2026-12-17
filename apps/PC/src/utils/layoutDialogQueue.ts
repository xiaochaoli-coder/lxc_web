import { useAppStoreHook } from '@/stores/app'

export type DialogType = 'pending' | 'open' | 'skip'

export interface Dialog {
  weight: number
  type: DialogType
  onOpen: () => any
}

const dialogQueue: Array<SubDialog> = []
let state: 'init' | 'pending' | 'done' = 'init'
let current = -1

function isRunInApp() {
  return useAppStoreHook().isRunInApp
}

function next() {
  current = current + 1
  // console.log('next', current)
  if (current === dialogQueue.length) {
    state = 'done'
    current = -1
    // console.log('queue done')
  } else if (dialogQueue[current].type === 'open') {
    if (isRunInApp()) {
      return next()
    }
    dialogQueue[current].onOpen()
  } else if (dialogQueue[current].type === 'skip') {
    return next()
  }
}

export function start() {
  if (!dialogQueue.length) return
  if (isRunInApp()) {
    state = 'done'
    current = -1
    return
  }
  dialogQueue.sort((a, b) => a.weight - b.weight)
  // console.log('dialogQueue', JSON.parse(JSON.stringify(dialogQueue)))
  state = 'pending'
  next()
}

export function clear() {
  dialogQueue.length = 0
  state = 'init'
  current = -1
}

export class SubDialog {
  weight: number
  type: DialogType
  onOpen: () => any

  constructor(dialog: Dialog) {
    this.weight = dialog.weight
    this.type = dialog.type
    this.onOpen = dialog.onOpen

    dialogQueue.push(this)
  }

  setOpen() {
    // console.log('setOpen', this.weight)
    if (isRunInApp()) {
      if (state !== 'done') {
        this.type = 'skip'
        if (dialogQueue[current]?.weight === this.weight) {
          next()
        }
      }
      return
    }
    if (state === 'done') {
      return this.onOpen()
    } else {
      this.type = 'open'
      if (state === 'init') return
      if (!dialogQueue[current] || dialogQueue[current].weight !== this.weight) return
      this.onOpen()
    }
  }

  setSkip() {
    // console.log('setSkip', this.weight)
    if (state !== 'done') {
      this.type = 'skip'
      if (!dialogQueue[current] || dialogQueue[current].weight !== this.weight) return
      next()
    }
  }

  done() {
    // console.log('done', this.weight)
    if (state !== 'done') {
      // console.log(current)
      // console.log(dialogQueue[current].weight, this.weight)
      if (!dialogQueue[current] || dialogQueue[current].weight !== this.weight) return
      next()
    }
  }
}
