# ValueScan + monorepo

## VS Code 格式化支援

[VS Code 格式化支援](https://github.com/antfu/eslint-config?tab=readme-ov-file#ide-support-auto-fix-on-save)

## JetBrains 工具優化

將以下目錄標記為**已排除**

- apps/mobile/unpackage/resources = uni 本地打包輸出檔案
- apps/mobile/src/uni_modules = uni 外掛程式目錄
- apps/PC/public/charting_library = TradingView

## PC

-

## mobile

### Android Studio 安裝

- JetBrains 框架（適配 JetBrains 全家桶）
  1. 進入[JetBrains 官網](https://www.jetbrains.com.cn/)
  2. header -> 開發者工具 -> 外掛程式和服務 -> Toolbox App
  3. 下載、安裝
  4. win 右下角隱藏圖示中開啟 Toolbox App
  5. 右上角齒輪 -> 設定
  6. 工具安裝位置，**輸入其他磁碟機路徑**如"D:\JetBrains"
  7. 回到 [工具] 主介面，下滑找到 Android Studio 點擊 [安裝]
- 單獨下載
  1. 進入[Android Studio 下載頁](https://developer.android.google.cn/studio?hl=zh-cn)

### Android Studio 首次進入

1. 出現：Android Studio First Run: Unable to access Android SDK add-on list
   1. 點擊 [Setup Proxy]
   2. 選擇 [Auto-detect proxy settings]
   3. 勾選 [Automatic proxy configuration URL] 並輸入"https://mirrors.aliyun.com"
   4. 點擊左下角 [Check Connection] 進行測試
   5. 點擊 [OK]
   6. 隨後會再次提示 Android Studio First Run: Unable to access Android SDK add-on list，無視即可
2. Install Type 選擇 [Custom You can customize installation settings and components installed.]
3. [Next] 後注意 Android SDK Location，**不要選擇 C 碟，SDK 巨大 C 碟會爆**，輸入如"D:\Android\Sdk"
4. [Next] 直到設定完成
5. 修改 Gradle 安裝目錄
   1. 開啟設定 Settings
   2. [Build, Execution, Deployment] -> [Build Tools] -> [Gradle] -> General Settings
   3. 在 Gradle user home 輸入如 "D:\Android\\.gradle"

### 安卓打包

1. 參考 [Android 原生工程配置](https://nativesupport.dcloud.net.cn/AppDocs/usesdk/android.html)

2. 登入 [開發者中心](https://dev.dcloud.net.cn/)

3. [我的應用] -> 找到 ValueScan 對應 Appid 並記錄（無專案找負責人）

4. [Android 雲端憑證] -> [憑證詳情] -> 記錄該部分內容

   ```bash
   別名： ***

   ...

   憑證指紋：
   MD5: ***
   SHA1: ***
   SHA256: ***
   簽章演算法名稱： SHA256withRSA
   ```

   [檢視憑證密碼] -> 記錄密碼（無法檢視憑證找負責人）

   返回，下載憑證

5. 下載 Android 離線 SDK [Android 離線SDK - 正式版](https://nativesupport.dcloud.net.cn/AppDocs/download/android.html#android-离线sdk-正式版)
6. 解壓後，用 Android Studio 開啟 HBuilder-Integrate-AS 資料夾

7. Android Studio 會自動下載相關依賴，若報錯 Received status code 400 from server: Bad Request
   1. 開啟 gradle.properties
      - 1 若在 **Android Studio 首次進入** 流程中已修改 Gradle 安裝目錄，則在該目錄下找到該檔案
      - 2 若未修改安裝目錄，則預設路徑在 C:\Users\用戶\\.gradle\gradle.properties
   2. 註解 systemProp 開頭代理相關的配置
   3. 返回 Android Studio 點擊右上角藍色區域 [Try Again]

8. 刪除 simpleDemo/src/main/assets/apps 下面的資料夾，後續 HBuilder 打包後的資源會放在這裡

9. simpleDemo/src/main/assets/data -> 替換 appid 為開發者中心中的 Appid

10. 將第 4 步下載的憑證改名為 app.keystore 放在 simpleDemo/src/main/assets 目錄下

11. 替換 simpleDemo/src/main/res 中的內容為 apps/mobile/unpackage/android/res 中的內容

12. 替換 simpleDemo/src/main/AndroidManifest.xml 為 apps/mobile/unpackage/android/AndroidManifest.xml

13. 開啟 simpleDemo/src/build.gradle 替換 com.android.simple 為套件名稱 com.valuescan.app（若為測試版用 com.valuescan.app.dev）
    - meta-data 中的 android:value 對應開發者中心 -> [我的應用] -> [ValueScan] -> [各平台資訊] -> [檢視離線Key]

14. 開啟 simpleDemo/src/build.gradle
    1. 替換 com.android.simple 為套件名稱 com.valuescan.app

    2. 在 android.defaultConfig.versionName 中修改版本號

    3. 新增以下程式碼（安裝包名稱配置）到 android 下

       ```groovy
       android.applicationVariants.all {
           variant ->
               variant.outputs.all {
                   outputFileName = "valuescan${defaultConfig.versionName}.apk"
               }
       }
       ```

15. Android Studio 左上角 -> [Build] -> [Generate Signed Bundle or APK ...] -> [APK] ->
    1. Key store path 選擇憑證位址 simpleDemo/src/main/assets/app.keystore（第十步儲存位址）
    2. Key store password 輸入憑證密碼（第四步記錄）
    3. Key alias 輸入憑證別名（第四步記錄）
    4. Key password 輸入憑證密碼（第四步記錄）
    5. 勾選 [Remember passwords]
    6. [Next]
    7. 選中 [release]
    8. [Create]

16. 在 simpleDemo/release 中取得 **.apk** 安裝包
