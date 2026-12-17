import process from 'node:process'
import { defineManifestConfig } from '@uni-helper/vite-plugin-uni-manifest'
import { loadEnv } from 'vite'

const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd())

export default defineManifestConfig({
  'name': 'ValueScan',
  'appid': '__UNI__ABB36DD',
  'description': '',
  'versionName': '1.7.1',
  'versionCode': '1070100',
  'transformPx': false, // 选项已废弃，仅部分平台支持，不推荐新项目启用此配置（新建项目模板一般配置为 false）
  /* Web特有相关 */
  'h5': {
    title: env.VITE_APP_TITLE,
    router: {
      base: '/mobile/',
      mode: 'history'
    }
  },
  /* 5+App特有相关 */
  'app-plus': {
    usingComponents: true,
    nvueStyleCompiler: 'uni-app',
    compilerVersion: 3,
    splashscreen: {
      alwaysShowBeforeRender: true,
      waiting: false,
      autoclose: true,
      delay: 0
    },
    /* 模块配置：Camera&Gallery 为独立模块，云打包默认不含，选图/拍照需显式声明
     * @see https://uniapp.dcloud.net.cn/tutorial/app-modules.html
     * @see https://ask.dcloud.net.cn/article/283
     */
    modules: {
      Camera: {},
      Gallery: {}
    },
    /* 应用发布信息 */
    distribute: {
      /* android打包配置 */
      android: {
        permissions: [
          '<uses-permission android:name="android.permission.CHANGE_NETWORK_STATE" />',
          '<uses-permission android:name="android.permission.MOUNT_UNMOUNT_FILESYSTEMS" />',
          '<uses-permission android:name="android.permission.VIBRATE" />',
          '<uses-permission android:name="android.permission.READ_LOGS" />',
          '<uses-feature android:name="android.hardware.camera.autofocus" />',
          '<uses-permission android:name="android.permission.CAMERA" />',
          '<uses-permission android:name="android.permission.GET_ACCOUNTS" />',
          '<uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />',
          '<uses-permission android:name="android.permission.WAKE_LOCK" />',
          '<uses-permission android:name="android.permission.FLASHLIGHT" />',
          '<uses-feature android:name="android.hardware.camera" />',
          '<uses-permission android:name="android.permission.WRITE_SETTINGS" />',
          '<uses-permission android:name="android.permission.INTERNET" />',
          '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />',
          '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />',
          '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />',
          '<uses-permission android:name="android.permission.READ_PHONE_STATE" />',
          '<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />',
          '<uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />',
          '<uses-permission android:name="com.asus.msa.SupplementaryDID.ACCESS" />',
          '<uses-permission android:name="com.huawei.android.launcher.permission.CHANGE_BADGE" />',
          '<uses-permission android:name="android.permission.INSTALL_PACKAGES" />',
          '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />'
        ],
        abiFilters: ['armeabi-v7a', 'arm64-v8a', 'x86']
      },
      /* ios打包配置：相册/相机隐私描述，缺省会导致选图或上架被拒 */
      ios: {
        privacyDescription: {
          NSCameraUsageDescription: '用于拍摄头像、主页背景及社区发帖图片',
          NSPhotoLibraryUsageDescription: '用于从相册选择头像、主页背景及社区发帖图片',
          NSPhotoLibraryAddUsageDescription: '用于将图片保存到系统相册'
        }
      },
      /* SDK配置 */
      sdkConfigs: {
        // push: {
        //   unipush: {
        //     version: '2',
        //     offline: false,
        //     icons: {
        //       small: {
        //         xxhdpi: 'unpackage/res/icons/72x72.png'
        //       }
        //     }
        //   }
        // }
      },
      icons: {
        android: {
          hdpi: 'unpackage/res/icons/72x72.png',
          xhdpi: 'unpackage/res/icons/96x96.png',
          xxhdpi: 'unpackage/res/icons/144x144.png',
          xxxhdpi: 'unpackage/res/icons/192x192.png'
        },
        ios: {
          appstore: 'unpackage/res/icons/1024x1024.png',
          ipad: {
            'app': 'unpackage/res/icons/76x76.png',
            'app@2x': 'unpackage/res/icons/152x152.png',
            'notification': 'unpackage/res/icons/20x20.png',
            'notification@2x': 'unpackage/res/icons/40x40.png',
            'proapp@2x': 'unpackage/res/icons/167x167.png',
            'settings': 'unpackage/res/icons/29x29.png',
            'settings@2x': 'unpackage/res/icons/58x58.png',
            'spotlight': 'unpackage/res/icons/40x40.png',
            'spotlight@2x': 'unpackage/res/icons/80x80.png'
          },
          iphone: {
            'app@2x': 'unpackage/res/icons/120x120.png',
            'app@3x': 'unpackage/res/icons/180x180.png',
            'notification@2x': 'unpackage/res/icons/40x40.png',
            'notification@3x': 'unpackage/res/icons/60x60.png',
            'settings@2x': 'unpackage/res/icons/58x58.png',
            'settings@3x': 'unpackage/res/icons/87x87.png',
            'spotlight@2x': 'unpackage/res/icons/80x80.png',
            'spotlight@3x': 'unpackage/res/icons/120x120.png'
          }
        }
      },
      splashscreen: {
        androidStyle: 'default',
        android: {
          hdpi: 'unpackage/android/res/drawable-hdpi/splash.9.png',
          xhdpi: 'unpackage/android/res/drawable-xhdpi/splash.9.png',
          xxhdpi: 'unpackage/android/res/drawable-xxhdpi/splash.9.png'
        }
      }
    },
    darkmode: true,
    compatible: {
      ignoreVersion: true
    }
  },
  /* 快应用特有相关 */
  'quickapp': {},
  /* 小程序特有相关 */
  'mp-weixin': {
    appid: '',
    setting: {
      urlCheck: false
    },
    usingComponents: true,
    optimization: {
      subPackages: true
    },
    darkmode: true
  },
  'mp-alipay': {
    usingComponents: true
  },
  'mp-baidu': {
    usingComponents: true
  },
  'mp-toutiao': {
    usingComponents: true
  },
  'uniStatistics': {
    enable: false
  },
  'vueVersion': '3'
})
