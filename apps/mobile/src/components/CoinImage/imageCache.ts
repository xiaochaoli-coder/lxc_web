import type { Task } from './download.js'
import downLoadQueue from './download.js'

export default class ImageCache {
  static setCache(src: string) {
    // 创建图片下载任务
    const task: Task = {
      // 图片路径
      filePath: ImageCache.createFilePath(src),
      url: src,
      isDownload: false
    }
    // 添加图片下载任务
    downLoadQueue.add(task)
  }

  static getCache(src: string) {
    const filePath = ImageCache.createFilePath(src)
    return ImageCache.isExistFile(filePath)
  }

  static createFilePath(src: string) {
    return `_doc/imageCache/${src}`
  }

  static isExistFile(filePath: string): Promise<string | null> {
    return new Promise(resolve => {
      plus.io.resolveLocalFileSystemURL(filePath, () => resolve(filePath), () => resolve(null))
    })
  }
}
