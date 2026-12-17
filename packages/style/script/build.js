import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const processFile = async () => {
    try {
        const inputPath = path.resolve(__dirname, '..', 'mixins.less')

        const content = await readFile(inputPath, { encoding: 'utf-8' })
        const converted = content.replace(/(\d+)(?=px)/g, (match) => {
            return parseInt(match) * 2
        }).replace(/px/g, 'rpx')

        const outputPath = path.resolve(__dirname, '..', 'mixins.uni.less')
        await writeFile(outputPath, converted)

        console.log('转换完成：' + outputPath)
    } catch (err) {
        console.error('错误详情：', err.stack)
    }
}

processFile().then()