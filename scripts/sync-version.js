// 自动同步版本号脚本，从 apps/mobile/package.json 读取版本号，同步到所有相关配置文件
const fs = require('fs')
const path = require('path')

const packageJsonPath = path.resolve(__dirname, '../apps/mobile/package.json')
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'))
const version = packageJson.version
// 版本号格式为: x.y.z,xyz为两位数，新版本的判断依据是versionCode的大小
const versionCode = Number(version.split('.').map(v => v.padStart(2, '0')).join('')) + '00'

console.log('========================================')
console.log(`📦 当前版本: ${version}`)
console.log(`📦 版本代码: ${versionCode}`)
console.log('========================================')
console.log('')
console.log('🔄 开始同步版本号...')
console.log('')

// 1. 更新 manifest.config.ts
const manifestConfigPath = path.resolve(__dirname, '../apps/mobile/manifest.config.ts')

if (fs.existsSync(manifestConfigPath)) {
  let manifestConfig = fs.readFileSync(manifestConfigPath, 'utf-8')

  // 更新 versionName
  manifestConfig = manifestConfig.replace(/['"]?versionName['"]?\s*:\s*['"][^'"]*['"]/, `'versionName': '${version}'`)

  // 更新 versionCode
  manifestConfig = manifestConfig.replace(/['"]?versionCode['"]?\s*:\s*['"][^'"]*['"]/, `'versionCode': '${versionCode}'`)

  fs.writeFileSync(manifestConfigPath, manifestConfig, 'utf-8')
  console.log('✅ 更新 manifest.config.ts')
  console.log('   versionName: ' + version)
  console.log('   versionCode: ' + versionCode)
} else {
  console.log('⚠️  未找到 manifest.config.ts')
}

// 2. 更新 dcloud_control.xml
const dcloudControlPath = path.resolve(__dirname, '../apps/mobile/HBuilder-Integrate-AS/simpleDemo/src/main/assets/data/dcloud_control.xml')

if (fs.existsSync(dcloudControlPath)) {
  let dcloudControl = fs.readFileSync(dcloudControlPath, 'utf-8')
  dcloudControl = dcloudControl.replace(/appver="[^"]*"/, `appver="${version}"`)
  fs.writeFileSync(dcloudControlPath, dcloudControl, 'utf-8')
  console.log('✅ 更新 dcloud_control.xml')
  console.log('   appver: ' + version)
} else {
  console.log('⚠️  未找到 dcloud_control.xml')
}

// 3. 更新 build.gradle
const buildGradlePath = path.resolve(__dirname, '../apps/mobile/HBuilder-Integrate-AS/simpleDemo/build.gradle')

if (fs.existsSync(buildGradlePath)) {
  let buildGradle = fs.readFileSync(buildGradlePath, 'utf-8')
  buildGradle = buildGradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
  buildGradle = buildGradle.replace(/versionName\s+"[^"]*"/, `versionName "${version}"`)
  fs.writeFileSync(buildGradlePath, buildGradle, 'utf-8')
  console.log('✅ 更新 build.gradle')
  console.log('   versionCode: ' + versionCode)
  console.log('   versionName: ' + version)
} else {
  console.log('⚠️  未找到 build.gradle')
}

// 4. 更新 manifest.json
const manifestJsonPath = path.resolve(__dirname, '../apps/mobile/src/manifest.json')

if (fs.existsSync(manifestJsonPath)) {
  let manifestJson = JSON.parse(fs.readFileSync(manifestJsonPath, 'utf-8'))
  manifestJson.versionName = version
  manifestJson.versionCode = versionCode
  // 兼容
  manifestJson.version = {
    name: version,
    code: versionCode
  }
  fs.writeFileSync(manifestJsonPath, JSON.stringify(manifestJson, null, 2), 'utf-8')
  console.log('✅ 更新 manifest.json')
  console.log('   versionName: ' + version)
  console.log('   versionCode: ' + versionCode)
  console.log('   version.name: ' + version)
  console.log('   version.code: ' + versionCode)
} else {
  console.log('⚠️  未找到 manifest.json（需要先生成本地资源）')
}

console.log('')
console.log('========================================')
console.log('🎉 版本号同步完成！')
console.log('========================================')
console.log('')
console.log('📝 已同步的配置文件：')
console.log('  1. apps/mobile/manifest.config.ts')
console.log('  2. HBuilder-Integrate-AS/.../dcloud_control.xml')
console.log('  3. HBuilder-Integrate-AS/.../build.gradle')
console.log('  4. HBuilder-Integrate-AS/.../manifest.json')
console.log('')
