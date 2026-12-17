# ValueScan + monorepo

## VS Code 格式化支持

[VS Code 格式化支持](https://github.com/antfu/eslint-config?tab=readme-ov-file#ide-support-auto-fix-on-save)

## JetBrains 工具优化

将以下目录标记为**已排除**

- apps/mobile/unpackage/resources = uni 本地打包输出文件
- apps/mobile/src/uni_modules = uni 插件目录
- apps/PC/public/charting_library = TradingView

## PC

-

## mobile

### Android Studio 安装

- JetBrains 框架（适配 JetBrains 全家桶）
  1. 进入[JetBrains 官网](https://www.jetbrains.com.cn/)
  2. header -> 开发者工具 -> 插件和服务 -> Toolbox App
  3. 下载，安装
  4. win 右下角隐藏图标中打开 Toolbox App
  5. 右上角齿轮 -> 设置
  6. 工具安装位置，**输入其他盘下载地址**如"D:\JetBrains"
  7. 回到 [工具] 主界面，下滑找到 Android Studio 点击 [安装]
- 单独下载
  1. 进入[Android Studio 下载页](https://developer.android.google.cn/studio?hl=zh-cn)

### Android Studio 首次进入

1. 出现：Android Studio First Run: Unable to access Android SDK add-on list
   1. 点击 [Setup Proxy]
   2. 选择 [Auto-detect proxy settings]
   3. 勾选 [Automatic proxy configuration URL] 并输入"https://mirrors.aliyun.com"
   4. 点击左下角 [Check Connection] 进行测试
   5. 点击 [OK]
   6. 随后还会再次提示 Android Studio First Run: Unable to access Android SDK add-on list，无视即可
2. Install Type 选择 [Custom You can customize installation settings and components installed.]
3. [Next] 后注意Android SDK Location，**不要选择 C 盘，SDK 巨大 C 盘会炸**，输入如"D:\Android\Sdk"
4. [Next] 直到配置完成
5. 修改 Gradle 安装目录
   1. 打开设置 Settings
   2. [Build, Execution, Deployment] -> [Build Tools] -> [Gradle] -> General Settings
   3. 在 Gradle user home 输入如 "D:\Android\\.gradle"

### 安卓打包

1. 参考 [Android 原生工程配置](https://nativesupport.dcloud.net.cn/AppDocs/usesdk/android.html)

2. 登录 [开发者中心](https://dev.dcloud.net.cn/)

3. [我的应用] -> 找到 ValueScan 对应 Appid 并记录（无项目找负责人）

4. [Android 云端证书] -> [ 证书详情 ] -> 记录该部分内容

   ```bash
   别名： ***

   ...

   证书指纹：
   MD5: ***
   SHA1: ***
   SHA256: ***
   签名算法名称： SHA256withRSA
   ```

   [查看证书密码] -> 记录密码（无法查看证书找负责人）

   返回，下载证书

5. 下载 Android 离线 SDK [Android 离线SDK - 正式版](https://nativesupport.dcloud.net.cn/AppDocs/download/android.html#android-离线sdk-正式版)
6. 解压后，用 Android Studio 打开 HBuilder-Integrate-AS 文件夹

7. Android Studio 会自动下载相关依赖，如果报错 Received status code 400 from server: Bad Request
   1. 打开 gradle.properties
      - 1 如果在 **Android Studio 首次进入** 流程中已经修改了 Gradle 安装目录，则在目录下找到该文件
      - 2 如果没有修改安装目录，则默认路径在 C:\Users\用户\\.gradle\gradle.properties
   2. 注释 systemProp 开头代理相关的配置
   3. 返回 Android Studio 点击右上角蓝色区域 [Try Again]

8. 删除 simpleDemo/src/main/assets/apps 下面的文件夹，后续 HBuilder 打包后的资源会放在这里

9. simpleDemo/src/main/assets/data -> 替换 appid 为开发者中心中的 Appid

10. 将第 4 步下载的证书改名为 app.keystore 放在 simpleDemo/src/main/assets 目录下

11. 替换 simpleDemo/src/main/res 中的内容为 apps/mobile/unpackage/android/res 中的内容

12. 替换 simpleDemo/src/main/AndroidManifest.xml 为 apps/mobile/unpackage/android/AndroidManifest.xml

13. 打开 simpleDemo/src/build.gradle 替换 com.android.simple 为包名 com.valuescan.app（如果是测试版用
    com.valuescan.app.dev）
    - meta-data 中的 android:value 对应开发者中心 -> [我的应用] -> [ValueScan] -> [各平台信息] -> [查看离线Key]

14. 打开 simpleDemo/src/build.gradle
    1. 替换 com.android.simple 为包名 com.valuescan.app

    2. 在 android.defaultConfig.versionName 中修改版本号

    3. 新增以下代码（安装包名称配置）到 android 下

       ```groovy
       android.applicationVariants.all {
           variant ->
               variant.outputs.all {
                   outputFileName = "valuescan${defaultConfig.versionName}.apk"
               }
       }
       ```

15. Android Studio 左上角 -> [Build] -> [Generate Signed Bundle or APK ...] -> [APK] ->
    1. Key store path 选择证书地址 simpleDemo/src/main/assets/app.keystore（第十步保存地址）
    2. Key store password 输入证书密码（第四步记录）
    3. Key alias 输入证书别名（第四步记录）
    4. Key password 输入证书密码（第四步记录）
    5. 勾选 [Remember passwords]
    6. [Next]
    7. 选中 [release]
    8. [Create]

16. 在 simpleDemo/release 中获取 **.apk** 安装包
