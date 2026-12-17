# ValueScan + monorepo

## Hỗ trợ định dạng VS Code

[Hỗ trợ định dạng VS Code](https://github.com/antfu/eslint-config?tab=readme-ov-file#ide-support-auto-fix-on-save)

## Tối ưu công cụ JetBrains

Đánh dấu các thư mục sau là **Đã loại trừ** (Excluded):

- apps/mobile/unpackage/resources = Thư mục output build local của UniApp
- apps/mobile/src/uni_modules = Thư mục plugin UniApp
- apps/PC/public/charting_library = TradingView

## PC

-

## mobile

### Cài đặt Android Studio

- Khung JetBrains (tương thích JetBrains suite)
  1. Truy cập [Trang chủ JetBrains](https://www.jetbrains.com.cn/)
  2. header -> Công cụ nhà phát triển -> Plugin và dịch vụ -> Toolbox App
  3. Tải xuống và cài đặt
  4. Mở Toolbox App từ khay hệ thống (góc dưới bên phải trên Windows)
  5. Bấm biểu tượng bánh răng (góc trên bên phải) -> Cài đặt
  6. Với thư mục cài đặt, **nhập đường dẫn ổ khác** ví dụ "D:\JetBrains"
  7. Quay lại màn hình [Công cụ], cuộn tìm Android Studio và bấm [Cài đặt]
- Tải riêng
  1. Truy cập [Trang tải Android Studio](https://developer.android.google.cn/studio?hl=zh-cn)

### Lần chạy đầu Android Studio

1. Khi hiện: Android Studio First Run: Unable to access Android SDK add-on list
   1. Bấm [Setup Proxy]
   2. Chọn [Auto-detect proxy settings]
   3. Chọn [Automatic proxy configuration URL] và nhập "https://mirrors.aliyun.com"
   4. Bấm [Check Connection] góc dưới bên trái để kiểm tra
   5. Bấm [OK]
   6. Nếu hiện lại thông báo tương tự, bỏ qua
2. Install Type: chọn [Custom - You can customize installation settings and components installed.]
3. Sau [Next], lưu ý Android SDK Location - **không dùng ổ C, SDK rất lớn sẽ làm đầy ổ C**. Nhập ví dụ "D:\Android\Sdk"
4. [Next] đến khi hoàn tất
5. Thay đổi thư mục cài Gradle
   1. Mở Settings
   2. [Build, Execution, Deployment] -> [Build Tools] -> [Gradle] -> General Settings
   3. Trong Gradle user home nhập ví dụ "D:\Android\\.gradle"

### Build Android

1. Tham khảo [Cấu hình dự án Android Native](https://nativesupport.dcloud.net.cn/AppDocs/usesdk/android.html)

2. Đăng nhập [Trung tâm nhà phát triển](https://dev.dcloud.net.cn/)

3. [Ứng dụng của tôi] -> Tìm Appid ValueScan và ghi chú (liên hệ chủ sở hữu nếu không có dự án)

4. [Chứng chỉ đám mây Android] -> [Chi tiết chứng chỉ] -> Ghi chú nội dung sau:

   ```bash
   Alias: ***

   ...

   Certificate fingerprint:
   MD5: ***
   SHA1: ***
   SHA256: ***
   Signature algorithm: SHA256withRSA
   ```

   [Xem mật khẩu chứng chỉ] -> Ghi chú mật khẩu (liên hệ chủ sở hữu nếu không xem được)

   Quay lại và tải chứng chỉ

5. Tải Android offline SDK [Android Offline SDK - Bản chính thức](https://nativesupport.dcloud.net.cn/AppDocs/download/android.html#android-离线sdk-正式版)
6. Giải nén và mở thư mục HBuilder-Integrate-AS bằng Android Studio

7. Nếu Android Studio báo "Received status code 400 from server: Bad Request" khi tải dependency
   1. Mở gradle.properties
      - 1 Nếu đã sửa thư mục Gradle trong **Lần chạy đầu Android Studio**, tìm file trong thư mục đó
      - 2 Nếu không, đường dẫn mặc định là C:\Users\<username>\\.gradle\gradle.properties
   2. Chú thích các dòng systemProp liên quan proxy
   3. Quay lại Android Studio và bấm [Try Again] vùng màu xanh (góc trên bên phải)

8. Xóa thư mục dưới simpleDemo/src/main/assets/apps; output build HBuilder sẽ đặt ở đây sau

9. simpleDemo/src/main/assets/data -> Thay appid bằng Appid từ Trung tâm nhà phát triển

10. Đổi tên chứng chỉ bước 4 thành app.keystore và đặt vào simpleDemo/src/main/assets

11. Thay nội dung simpleDemo/src/main/res bằng apps/mobile/unpackage/android/res

12. Thay simpleDemo/src/main/AndroidManifest.xml bằng apps/mobile/unpackage/android/AndroidManifest.xml

13. Mở simpleDemo/src/build.gradle, thay com.android.simple bằng package name com.valuescan.app (dùng com.valuescan.app.dev cho bản test)
    - meta-data android:value phải khớp Trung tâm nhà phát triển -> [Ứng dụng của tôi] -> [ValueScan] -> [Thông tin nền tảng] -> [Xem Offline Key]

14. Mở simpleDemo/src/build.gradle
    1. Thay com.android.simple bằng package name com.valuescan.app

    2. Cập nhật phiên bản trong android.defaultConfig.versionName

    3. Thêm đoạn sau (cấu hình tên file output) vào dưới android:

       ```groovy
       android.applicationVariants.all {
           variant ->
               variant.outputs.all {
                   outputFileName = "valuescan${defaultConfig.versionName}.apk"
               }
       }
       ```

15. Menu Android Studio -> [Build] -> [Generate Signed Bundle or APK ...] -> [APK] ->
    1. Key store path: chọn đường dẫn chứng chỉ simpleDemo/src/main/assets/app.keystore (bước 10)
    2. Key store password: nhập mật khẩu chứng chỉ (bước 4)
    3. Key alias: nhập alias chứng chỉ (bước 4)
    4. Key password: nhập mật khẩu chứng chỉ (bước 4)
    5. Chọn [Remember passwords]
    6. [Next]
    7. Chọn [release]
    8. [Create]

16. Lấy file **.apk** từ simpleDemo/release
