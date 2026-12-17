# ValueScan + monorepo

## VS Code Formatting Support

[VS Code Formatting Support](https://github.com/antfu/eslint-config?tab=readme-ov-file#ide-support-auto-fix-on-save)

## JetBrains Tool Optimization

Mark the following directories as **Excluded**:

- apps/mobile/unpackage/resources = UniApp local build output
- apps/mobile/src/uni_modules = UniApp plugin directory
- apps/PC/public/charting_library = TradingView

## PC

-

## mobile

### Android Studio Installation

- JetBrains Framework (compatible with JetBrains suite)
  1. Go to [JetBrains official site](https://www.jetbrains.com.cn/)
  2. header -> Developer Tools -> Plugins and Services -> Toolbox App
  3. Download and install
  4. Open Toolbox App from system tray (bottom-right on Windows)
  5. Click gear icon (top-right) -> Settings
  6. For installation directory, **enter a path on another drive** e.g. "D:\JetBrains"
  7. Return to main [Tools] view, scroll to find Android Studio and click [Install]
- Standalone download
  1. Go to [Android Studio download page](https://developer.android.google.cn/studio?hl=zh-cn)

### Android Studio First Run

1. When prompted: Android Studio First Run: Unable to access Android SDK add-on list
   1. Click [Setup Proxy]
   2. Select [Auto-detect proxy settings]
   3. Check [Automatic proxy configuration URL] and enter "https://mirrors.aliyun.com"
   4. Click [Check Connection] at bottom-left to test
   5. Click [OK]
   6. If the same prompt appears again, ignore it
2. Install Type: select [Custom - You can customize installation settings and components installed.]
3. After [Next], note Android SDK Location - **do not use C: drive, SDK is large and will fill C: drive**. Enter e.g. "D:\Android\Sdk"
4. [Next] until setup completes
5. Change Gradle installation directory
   1. Open Settings
   2. [Build, Execution, Deployment] -> [Build Tools] -> [Gradle] -> General Settings
   3. In Gradle user home enter e.g. "D:\Android\\.gradle"

### Android Build

1. Refer to [Android Native Project Config](https://nativesupport.dcloud.net.cn/AppDocs/usesdk/android.html)

2. Log in to [Developer Center](https://dev.dcloud.net.cn/)

3. [My Apps] -> Find ValueScan Appid and note it (contact owner if no project)

4. [Android Cloud Certificate] -> [Certificate Details] -> Note the following:

   ```bash
   Alias: ***

   ...

   Certificate fingerprint:
   MD5: ***
   SHA1: ***
   SHA256: ***
   Signature algorithm: SHA256withRSA
   ```

   [View certificate password] -> Note the password (contact owner if unable to view)

   Return and download the certificate

5. Download Android offline SDK [Android Offline SDK - Release](https://nativesupport.dcloud.net.cn/AppDocs/download/android.html#android-离线sdk-正式版)
6. Extract and open HBuilder-Integrate-AS folder with Android Studio

7. If Android Studio reports "Received status code 400 from server: Bad Request" when downloading dependencies
   1. Open gradle.properties
      - 1 If you modified Gradle install directory in **Android Studio First Run**, find the file in that directory
      - 2 Otherwise default path is C:\Users\<username>\\.gradle\gradle.properties
   2. Comment out systemProp proxy-related config
   3. Return to Android Studio and click [Try Again] in the blue area (top-right)

8. Delete the folder under simpleDemo/src/main/assets/apps; HBuilder build output will go here later

9. simpleDemo/src/main/assets/data -> Replace appid with Appid from Developer Center

10. Rename the certificate from step 4 to app.keystore and place in simpleDemo/src/main/assets

11. Replace simpleDemo/src/main/res contents with apps/mobile/unpackage/android/res

12. Replace simpleDemo/src/main/AndroidManifest.xml with apps/mobile/unpackage/android/AndroidManifest.xml

13. Open simpleDemo/src/build.gradle, replace com.android.simple with package name com.valuescan.app (use com.valuescan.app.dev for test builds)
    - meta-data android:value should match Developer Center -> [My Apps] -> [ValueScan] -> [Platform Info] -> [View Offline Key]

14. Open simpleDemo/src/build.gradle
    1. Replace com.android.simple with package name com.valuescan.app

    2. Update version in android.defaultConfig.versionName

    3. Add the following (output filename config) under android:

       ```groovy
       android.applicationVariants.all {
           variant ->
               variant.outputs.all {
                   outputFileName = "valuescan${defaultConfig.versionName}.apk"
               }
       }
       ```

15. Android Studio menu -> [Build] -> [Generate Signed Bundle or APK ...] -> [APK] ->
    1. Key store path: select certificate path simpleDemo/src/main/assets/app.keystore (from step 10)
    2. Key store password: enter certificate password (from step 4)
    3. Key alias: enter certificate alias (from step 4)
    4. Key password: enter certificate password (from step 4)
    5. Check [Remember passwords]
    6. [Next]
    7. Select [release]
    8. [Create]

16. Get the **.apk** file from simpleDemo/release
