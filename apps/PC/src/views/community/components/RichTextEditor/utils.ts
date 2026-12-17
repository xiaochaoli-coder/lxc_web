import { ButtonView, Plugin } from 'ckeditor5'
import { MessagePlugin } from 'tdesign-vue-next'
import { useAppStore } from '@/stores/app'
import { getPostUploadToken, uploadPostMedia } from '@/utils/oss'

const appStore = useAppStore()

/** 不将换行转为 br 的元素（保留原有空白语义） */
const SKIP_NEWLINE_TO_BR_TAGS = new Set(['PRE', 'CODE', 'SCRIPT', 'STYLE', 'TEXTAREA'])

/**
 * CKEditor / HTML 渲染会折叠或丢弃纯文本里的 `\n`，加载前把文本节点内的换行转成 `<br>`，
 * 避免「吃掉」换行。仅处理文本节点，不动标签之间的格式化换行。
 */
export function normalizeRichTextNewlinesForCkeditor(html: string): string {
  if (!html || typeof html !== 'string' || !/\r?\n/.test(html)) return html
  if (typeof document === 'undefined') return html

  const template = document.createElement('template')
  template.innerHTML = html

  function processNode(node: Node) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element
      if (SKIP_NEWLINE_TO_BR_TAGS.has(el.tagName)) return
      Array.from(node.childNodes).forEach(processNode)
      return
    }
    if (node.nodeType !== Node.TEXT_NODE) return

    const textNode = node as Text
    const raw = textNode.data
    if (!/\r?\n/.test(raw)) return

    const parent = textNode.parentNode
    if (!parent) return

    const normalized = raw.replace(/\r\n/g, '\n')
    const parts = normalized.split('\n')
    const fragment = document.createDocumentFragment()
    parts.forEach((part, index) => {
      if (part) fragment.appendChild(document.createTextNode(part))
      if (index < parts.length - 1) fragment.appendChild(document.createElement('br'))
    })
    parent.replaceChild(fragment, textNode)
  }

  Array.from(template.content.childNodes).forEach(processNode)
  return template.innerHTML
}

// 富文本组件图片上传
export class RichTextUploadAdapter {
  private loader: any
  private imgLimit = 3 // 图片大小限制 MB
  constructor(loader: any) {
    this.loader = loader
  }

  async _getUploadToken() {
    const uploadToken = await getPostUploadToken()
    if (uploadToken) {
      return uploadToken
    }
    return null
  }

  async _checkFile(file: any) {
    const isImage = ['image/gif', 'image/png', 'image/jpeg', 'image/jpg'].includes(file!.type)
    if (!isImage) {
      MessagePlugin.error($t('community.uploadNotSupport'))
      return false
    }
    if (file!.size / 1024 / 1024 > this.imgLimit) {
      MessagePlugin.error($t('community.pictureMaxSizeWarn'))
      return false
    }
    return true
  }
  
  upload() {
    return this.loader.file.then(async (file: any) => {
      const isFile = await this._checkFile(file)
      if (!isFile) {
        return Promise.reject(new Error(' '))
      }
      const uploadToken = await this._getUploadToken()
      if (!uploadToken) {
        MessagePlugin.error($t('user.uploadFailedTryAgain'))
        return Promise.reject(new Error(' '))
      }
      const url = await uploadPostMedia(uploadToken, file)
      if (url) {
        return { default: url }
      }
      return Promise.reject(new Error(' '))
    })
  }
}
// 自定义插入视频按钮插件
export class InsertVideoPlugin extends Plugin {
  init() {
    const btnIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="16" viewBox="0 0 20 16" fill="none">
      <path d="M12.3535 7.84089L8.10352 10.6699L8.10352 5.01187L12.3535 7.84089Z" stroke-width="2"/>
      <path d="M19.0403 0V15.6803H0V0H19.0403ZM2.04 14.0003H17.0003V1.68H2.04V14.0003Z"/>
    </svg>`
    
    const editor = this.editor
    // 添加按钮到组件
    editor.ui.componentFactory.add('insertVideo', (locale: any) => {
      const button = new ButtonView(locale)
      // 按钮配置
      button.set({
        label: $t('community.insertVideo'),
        icon: btnIcon,
        tooltip: true,
        class: 'insert-video-toolbar-button'
      })

      // 点击事件处理
      button.on('execute', () => {
        editor.fire('insertVideoClicked') // 触发自定义事件
      })

      return button
    })
  }
}

// 自定义代币提及按钮
export class InsertMentionPlugin extends Plugin {
  init() {
    const btnIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20.1663 12.0002C20.1663 9.83431 19.3063 7.7564 17.7747 6.22485C16.2433 4.69349 14.166 3.83334 12.0003 3.83325C9.83437 3.83325 7.75646 4.69331 6.22491 6.22485C4.69337 7.7564 3.83331 9.83431 3.83331 12.0002C3.8334 14.166 4.69355 16.2432 6.22491 17.7747C7.75646 19.3062 9.83437 20.1663 12.0003 20.1663C14.1661 20.1662 16.2432 19.3061 17.7747 17.7747C19.3062 16.2432 20.1662 14.1661 20.1663 12.0002ZM22.1663 12.0002C22.1662 14.6965 21.0953 17.2822 19.1888 19.1887C17.2822 21.0953 14.6966 22.1662 12.0003 22.1663C9.30394 22.1663 6.71747 21.0953 4.81085 19.1887C2.90441 17.2822 1.8334 14.6964 1.83331 12.0002C1.83331 9.30388 2.90423 6.71741 4.81085 4.81079C6.71747 2.90417 9.30394 1.83325 12.0003 1.83325C14.6965 1.83334 17.2823 2.90435 19.1888 4.81079C21.0954 6.71741 22.1663 9.30388 22.1663 12.0002Z" fill="currentColor"/>
      <path d="M10.9545 6.17993V7.97095H8.95447V6.17993H10.9545Z" fill="currentColor"/>
      <path d="M10.9545 16.0291V17.8201H8.95447V16.0291H10.9545Z" fill="currentColor"/>
      <path d="M14.0571 6.17993V7.97095H12.0571V6.17993H14.0571Z" fill="currentColor"/>
      <path d="M14.0571 16.0291V17.8201H12.0571V16.0291H14.0571Z" fill="currentColor"/>
      <path d="M13.7673 9.06445C13.7673 9.01281 13.7252 8.97093 13.6736 8.9707H10.283V10.6641H13.6736C13.7251 10.6638 13.7673 10.6219 13.7673 10.5703V9.06445ZM15.7673 10.5703C15.7673 11.7264 14.8298 12.6638 13.6736 12.6641H8.28296V6.9707H13.6736C14.8298 6.97093 15.7673 7.90827 15.7673 9.06445V10.5703Z" fill="currentColor"/>
      <path d="M14.5505 12.7581C14.5505 12.7063 14.5085 12.6644 14.4568 12.6643H10.283V15.0295H14.4568C14.5083 15.0294 14.5503 14.9873 14.5505 14.9358V12.7581ZM16.5505 14.9358C16.5503 16.0919 15.6129 17.0294 14.4568 17.0295H8.28296V10.6643H14.4568C15.6131 10.6644 16.5505 11.6018 16.5505 12.7581V14.9358Z" fill="currentColor"/>
      </svg>`
    
    const editor = this.editor
    // 添加按钮到组件
    editor.ui.componentFactory.add('insertMention', (locale: any) => {
      const button = new ButtonView(locale)
      // 按钮配置
      button.set({
        label: $t('community.insertMention'),
        icon: btnIcon,
        tooltip: true,
        class: 'insert-mention-toolbar-button'
      })

      // 点击事件处理
      button.on('execute', () => {
        editor.fire('insertMentionClicked') // 触发自定义事件
      })

      return button
    })
  }
}

// 自定义话题提及按钮
export class InsertTopicMentionPlugin extends Plugin {
  init() {
    const btnIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4.5 8.66669H19.5" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="bevel"/>
      <path d="M8.66669 4.5V19.5" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="bevel"/>
      <path d="M15.3333 4.5V19.5" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="bevel"/>
      <path d="M4.5 15.3333H19.5" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="bevel"/>
      </svg>`
    const editor = this.editor
    // 添加按钮到组件
    editor.ui.componentFactory.add('insertTopicMention', (locale: any) => {
      const button = new ButtonView(locale)
      // 按钮配置
      button.set({
        label: $t('community.insertTopicMention'),
        icon: btnIcon,
        tooltip: true,
        class: 'insert-mention-toolbar-button'
      })

      // 点击事件处理
      button.on('execute', () => {
        editor.fire('insertTopicMentionClicked') // 触发自定义事件
      })

      return button
    })
  }
}
