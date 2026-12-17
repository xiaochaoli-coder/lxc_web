import ImageCache from './imageCache'

export interface Task {
  filePath: string
  url: string
  isDownload: boolean
}

class DownLoadQueue {
  taskList: Array<Task> = []

  constructor() {
    // 初始化任务队列
    this.taskList = []
  }

  add(task: Task) {
    task.isDownload = false
    this.taskList.push(task)
    this.consume().then()
  }

  async consume(): Promise<void> {
    if (this.taskList.length <= 0) {
      return
    }
    // 从下载队列中获取第 1 条数据
    const task = this.taskList[0]
    // 判断是否正在下载
    if (task.isDownload) {
      return
    }
    // 状态修改为正在下载
    task.isDownload = true
    // 判断是否已经下载过该图片
    if (await ImageCache.isExistFile(task.filePath)) {
      // 已经存在，无需重复下载, 进行下一个任务下载
      this.taskList.shift()
      return this.consume()
    }
    const downloadTask = plus.downloader.createDownload(task.url, {
      filename: task.filePath
    }, (download, status) => {
      // 进行下一个任务下载
      this.taskList.shift()
      this.consume()
    })
    // 开始执行下载任务
    downloadTask.start()
  }
}

export default new DownLoadQueue()
