<script setup lang="ts">
import PrivacyPolicyLink from './PrivacyPolicyLink.vue'

const props = defineProps<{
  customNav?: boolean
}>()
const emit = defineEmits<{
  nav: [string]
}>()
</script>

<template>
  <div class="page-container">
    <h1 class="main-heading">
      ĐIỀU KHOẢN VÀ ĐIỀU KIỆN SỬ DỤNG DỊCH VỤ
    </h1>
    
    <h2 class="title">
      Lời Mở Đầu
    </h2>
    <p class="paragraph">
      Chào mừng Quý khách đến với Valuescan. Trước khi truy cập hoặc sử dụng trang web valuescan.ai, ứng dụng di động và các dịch vụ có liên quan (sau đây gọi chung là "Dịch vụ") do Valuescan (sau đây gọi là "chúng tôi") vận hành, Quý khách vui lòng đọc kỹ các Điều khoản và Điều kiện Sử dụng Dịch vụ này (sau đây gọi là "Điều khoản").
    </p>

    <h2 id="acceptance" class="title">
      1. CHẤP NHẬN ĐIỀU KHOẢN
    </h2>
    <p class="paragraph">
      Bằng việc truy cập hoặc sử dụng Dịch vụ dưới bất kỳ hình thức nào, Quý khách xác nhận đã hiểu rõ và đồng ý bị ràng buộc bởi toàn bộ nội dung được quy định trong các Điều khoản này. Quyền truy cập và sử dụng Dịch vụ của Quý khách chỉ được cấp với điều kiện Quý khách chấp nhận toàn bộ các Điều khoản. Trong trường hợp Quý khách không đồng ý với bất kỳ nội dung nào của Điều khoản này hoặc không thừa nhận quyền đơn phương sửa đổi Điều khoản của chúng tôi vào bất kỳ thời điểm nào, Quý khách phải ngay lập tức chấm dứt mọi hành vi truy cập và sử dụng Dịch vụ. Hành động đăng ký tài khoản của Quý khách hoặc việc sử dụng Dịch vụ sẽ bị coi là sự xác nhận rằng Quý khách đã hiểu đầy đủ và hoàn toàn chấp thuận tất cả các quy định tại Điều khoản này, bao gồm mọi sửa đổi, bổ sung mà chúng tôi có thể thực hiện trong tương lai.
    </p>

    <h2 id="service-description" class="title">
      2. BẢN CHẤT VÀ PHẠM VI DỊCH VỤ
    </h2>
    <p class="paragraph">
      Valuescan là một nền tảng dịch vụ dữ liệu toàn diện được xây dựng trên cơ sở dữ liệu. Các dịch vụ và dữ liệu do chúng tôi cung cấp bao gồm, nhưng không giới hạn ở, các danh mục chính sau đây:
    </p>
    <p class="paragraph">
      (i) Dữ liệu chuỗi công khai: bao gồm thông tin về số dư tài sản, lịch sử giao dịch, phân bổ địa chỉ ví, và các chỉ số on-chain liên quan khác;
    </p>
    <p class="paragraph">
      (ii) Dữ liệu từ các sàn giao dịch: bao gồm các chỉ số tích lũy vốn cho thị trường phái sinh (hợp đồng tương lai) và thị trường giao ngay (spot);
    </p>
    <p class="paragraph">
      (iii) Dữ liệu thị trường tiền mã hóa tổng hợp: bao gồm các chỉ số về biến động giá, khối lượng giao dịch, vốn hóa thị trường và các chỉ số thị trường tổng hợp khác;
    </p>
    <p class="paragraph">
      (iv) Các bộ dữ liệu khác có liên quan đến thị trường tiền mã hóa, được phát triển và cập nhật bởi chúng tôi.
    </p>

    <h2 id="user-accounts" class="title">
      3. TÀI KHOẢN NGƯỜI DÙNG
    </h2>
    <p class="paragraph">
      3.1. Tính Khả Dụng của Tài Khoản: Để truy cập và sử dụng đầy đủ các tính năng của Dịch vụ, Quý khách phải hoàn tất quy trình đăng ký tài khoản. Quý khách xác nhận và bảo đảm rằng mình đã đủ mười tám (18) tuổi hoặc đã đạt độ tuổi trưởng thành theo quy định của pháp luật tại khu vực pháp lý mà Quý khách cư trú. Quý khách cam kết cung cấp các thông tin chân thực, chính xác, cập nhật và đầy đủ trong suốt quá trình đăng ký và có trách nhiệm duy trì tính chính xác của những thông tin đó.
    </p>

    <p class="paragraph">
      3.2. Nghĩa vụ Bảo mật Thông tin Tài khoản: Quý khách cam kết giữ bí mật thông tin đăng nhập tài khoản và không tiết lộ cho bất kỳ bên thứ ba nào. Nghiêm cấm mọi hành vi cho mượn, chuyển nhượng, chuyển giao hoặc bán tài khoản cũng như thông tin đăng nhập cho bất kỳ cá nhân hoặc tổ chức nào khác. Quý khách không được phép sử dụng tài khoản của người dùng khác mà không có sự cho phép bằng văn bản rõ ràng từ chủ tài khoản đó.
    </p>

    <p class="paragraph">
      3.3. Trách nhiệm đối với Tài khoản: Quý khách hoàn toàn chịu trách nhiệm về việc bảo mật mật khẩu và mọi hoạt động phát sinh từ tài khoản của mình. Quý khách có nghĩa vụ thông báo cho chúng tôi ngay lập tức khi phát hiện bất kỳ hành vi sử dụng trái phép hoặc vi phạm bảo mật nào liên quan đến tài khoản. Mọi hoạt động diễn ra dưới tài khoản của Quý khách, bất kể có được Quý khách ủy quyền hay không, đều sẽ được coi là do Quý khách thực hiện và Quý khách phải chịu mọi trách nhiệm và tổn thất phát sinh từ các hoạt động đó.
    </p>

    <p class="paragraph">
      3.4. Hạn chế về Khu vực Pháp lý và Đình chỉ Tài khoản: Do các yêu cầu về pháp lý và quy định, việc truy cập hoặc sử dụng Dịch vụ của chúng tôi có thể bị hạn chế tại một số khu vực pháp lý nhất định. Chúng tôi bảo lưu quyền hạn chế hoặc chặn quyền truy cập Dịch vụ đối với người dùng tại bất kỳ khu vực pháp lý nào theo quyết định riêng của mình. Trong trường hợp chúng tôi có căn cứ hợp lý để tin rằng Quý khách đã vi phạm các Điều khoản này, quy định pháp luật hiện hành hoặc vì lý do an ninh, bảo mật, chúng tôi có toàn quyền hạn chế, tạm ngưng hoặc chấm dứt vĩnh viễn quyền truy cập Dịch vụ của Quý khách mà không cần báo trước. Trong phạm vi có thể, chúng tôi sẽ thông báo cho Quý khách về hành động đó.
    </p>

    <p class="paragraph">
      3.5. Thông tin Liên hệ: Quý khách đồng ý rằng chúng tôi có thể gửi các thông báo quan trọng, bao gồm cả thông báo dịch vụ và thông báo pháp lý, đến địa chỉ email hoặc các phương thức liên lạc khác mà Quý khách đã cung cấp. Quý khách không thể từ chối nhận các thông báo loại này và có trách nhiệm duy trì tính chính xác, đầy đủ và cập nhật của thông tin liên hệ. Chúng tôi không chịu bất kỳ trách nhiệm nào nếu Quý khách không nhận được thông báo do lỗi thông tin liên hệ từ phía Quý khách.
    </p>

    <h2 id="user-data-privacy" class="title">
      4. DỮ LIỆU NGƯỜI DÙNG VÀ QUYỀN RIÊNG TƯ
    </h2>
    <p class="paragraph">
      4.1. Chính sách Quyền riêng tư của chúng tôi (có thể được xem tại
      <template v-if="customNav">
        <a class="link color-text-brand-1 cursor-pointer" @click="emit('nav', 'privacy')">
          [Liên kết Chính sách Quyền riêng tư]
        </a>
      </template>
      <template v-else>
        <PrivacyPolicyLink type="privacy">
          [Liên kết Chính sách Quyền riêng tư]
        </PrivacyPolicyLink>
      </template>
      ) quy định chi tiết cách thức chúng tôi thu thập, sử dụng và tiết lộ thông tin của Quý khách. Bằng việc đăng ký tài khoản trên trang web hoặc ứng dụng di động của chúng tôi, hoặc bằng cách sử dụng Dịch vụ, Quý khách đồng ý cho phép chúng tôi thu thập, sử dụng và tiết lộ thông tin của Quý khách theo mô tả trong Chính sách Quyền riêng tư đó. Quý khách có thể xem toàn văn Chính sách Quyền riêng tư thông qua trang web hoặc ứng dụng di động của chúng tôi bất cứ lúc nào. Chúng tôi khuyến nghị Quý khách nên xem xét chính sách này thường xuyên để theo kịp các cập nhật.
    </p>

    <p class="paragraph">
      4.2. Quý khách ủy quyền cho Valuescan kết nối với ví tiền mã hóa hoặc địa chỉ email do Quý khách chỉ định để đăng ký tài khoản. Chúng tôi chỉ ghi lại các thông tin này theo mô tả trong Chính sách Quyền riêng tư của chúng tôi và sẽ chỉ sử dụng chúng cho mục đích cung cấp Dịch vụ.
    </p>

    <p class="paragraph">
      4.3. Chúng tôi tuân thủ các luật bảo vệ dữ liệu hiện hành, bao gồm, nhưng không giới hạn ở, Quy định Bảo vệ Dữ Liệu Chung (GDPR) và Pháp lệnh về Dữ liệu Cá nhân (PDPO) của Hồng Kông.
    </p>

    <h2 id="subscription-payment" class="title">
      5. ĐĂNG KÝ DỊCH VỤ VÀ THANH TOÁN
    </h2>
    <p class="paragraph">
      5.1. Valuescan cung cấp các tính năng cao cấp trả phí thông qua nhiều gói đăng ký khác nhau, bao gồm, nhưng không giới hạn ở:
    </p>

    <ul class="ml-50px">
      <li>Gói Đăng ký Hàng tháng</li>
      <li>Gói Đăng ký Hàng quý</li>
      <li>Gói Đăng ký Hàng năm</li>
    </ul>

    <p class="paragraph">
      5.2. Bằng việc lựa chọn một gói đăng ký trả phí, Quý khách đồng ý thanh toán mức phí đăng ký theo mô tả tại thời điểm lựa chọn.
    </p>

    <p class="paragraph">
      5.3. Vào thời điểm kết thúc thời gian dùng thử miễn phí (nếu có), chúng tôi sẽ tự động tính phí Quý khách thông qua phương thức thanh toán đã chọn, dựa trên thông tin chi tiết mà Quý khách đã cung cấp khi bắt đầu dùng thử.
    </p>

    <p class="paragraph">
      5.4. Quý khách có thể chấm dứt tài khoản của mình bất cứ lúc nào theo quy trình do chúng tôi quy định. Tuy nhiên, Quý khách vẫn chịu trách nhiệm về mọi hoạt động được thực hiện trước khi chấm dứt tài khoản. Việc chấm dứt dịch vụ sẽ không dẫn đến bất kỳ khoản hoàn tiền nào.
    </p>

    <h2 id="user-invite" class="title">
      6. Chính Sách và Điều Khoản Chương Trình Giới Thiệu Người Dùng
    </h2>
    <p class="paragraph">
      6.1. Valuescan có thể theo thời gian thiết lập và triển khai riêng biệt "Chính Sách và Điều Khoản Chương Trình Giới Thiệu Người Dùng" (sau đây gọi là "Chính Sách Giới Thiệu") để quy định các chương trình cung cấp phần thưởng, hoa hồng hoặc các ưu đãi tương tự cho người dùng.
    </p>
    <p class="paragraph">
      6.2. Chính Sách Giới Thiệu này là một phần không thể tách rời của Điều Khoản Dịch vụ. Bằng việc sử dụng Dịch vụ, bạn đồng ý chịu sự ràng buộc bởi Chính Sách Giới Thiệu có hiệu lực tại thời điểm đó.
    </p>
    <p class="paragraph">
      6.3. Việc bạn tiếp tục sử dụng Dịch vụ được xem như bạn đã đọc, hiểu và chấp nhận bản cập nhật này của Điều Khoản Dịch vụ, và đồng ý chịu sự ràng buộc bởi Chính Sách Giới Thiệu. Chính Sách Giới Thiệu có thể được sửa đổi riêng biệt.
    </p>
    <p class="paragraph">
      6.4. Bạn có thể xem toàn văn Chính Sách Giới Thiệu hiện đang có hiệu lực thông qua
      <template v-if="customNav">
        <a class="link color-text-brand-1 cursor-pointer" @click="emit('nav', 'invite')">
          [Chính sách Mời]
        </a>
      </template>
      <template v-else>
        <PrivacyPolicyLink type="invite">
          [Chính sách Mời]
        </PrivacyPolicyLink>
      </template>
    </p>

    <h2 id="user-conduct" class="title">
      7. HÀNH VI CỦA NGƯỜI DÙNG
    </h2>
    <p class="paragraph">
      7.1. Quý khách đồng ý không sử dụng Dịch vụ cho các mục đích sau:
    </p>
    <p class="paragraph">
      Bất kỳ mục đích bất hợp pháp nào hoặc để xúi giục, hướng dẫn thực hiện bất kỳ hoạt động bất hợp pháp nào;
    </p>
    <p class="paragraph">
      Tiến hành hoặc tạo điều kiện cho các hoạt động rửa tiền;
    </p>
    <p class="paragraph">
      Tham gia vào bất kỳ hoạt động gian lận nào;
    </p>
    <p class="paragraph">
      Vi phạm các Điều khoản này hoặc bất kỳ luật và quy định hiện hành nào dưới bất kỳ hình thức nào.
    </p>

    <p class="paragraph">
      7.2. Quý khách cam kết sẽ không:
    </p>
    <p class="paragraph">
      (i) Sử dụng hoặc đưa vào bất kỳ phương thức thu thập hoặc trích xuất dữ liệu tự động nào, hoặc truy cập, thu thập, giám sát hoặc sao chép bất kỳ nội dung nào của Dịch vụ một cách trái phép;
    </p>
    <p class="paragraph">
      (ii) Thực hiện bất kỳ hành động nào gây nhiễu loạn, làm gián đoạn, gây gánh nặng quá mức cho Dịch vụ hoặc bất kỳ máy chủ hoặc mạng nào được liên kết với Dịch vụ, hoặc gây ảnh hưởng tiêu cực đến chất lượng hoặc chức năng của Dịch vụ;
    </p>
    <p class="paragraph">
      (iii) Đưa virus, trojan hoặc phần mềm độc hại khác vào trang web hoặc nền tảng, hoặc hạn chế, cấm hoặc gây nhiễu loạn việc sử dụng Dịch vụ của bất kỳ người dùng nào khác, hoặc vi phạm, bỏ qua hoặc lách mọi biện pháp bảo mật nhằm hạn chế hoặc ngăn chặn quyền truy cập vào nền tảng hoặc Dịch vụ;
    </p>
    <p class="paragraph">
      (iv) Cố gắng truy cập trái phép vào Dịch vụ hoặc bất kỳ hệ thống máy tính hoặc mạng nào, bao gồm nhưng không giới hạn thông qua hành vi hack, sử dụng trái phép mật khẩu của người khác hoặc bất kỳ phương thức nào khác;
    </p>
    <p class="paragraph">
      (v) Sử dụng nhãn hiệu, logo, tên hoặc biểu tượng của chúng tôi hoặc của bất kỳ bên thứ ba nào được hiển thị trên trang web hoặc nền tảng của chúng tôi mà không có sự cho phép rõ ràng.
    </p>

    <p class="paragraph">
      7.3. Nếu Quý khách (dù trực tiếp hay theo yêu cầu của Quý khách) tải lên, đăng, công bố hoặc truyền tải bất kỳ thông tin nào trên trang web của chúng tôi hoặc thông qua chúng tôi, hoặc nếu Quý khách giao tiếp với bất kỳ người dùng nào khác, Quý khách đồng ý chịu toàn bộ trách nhiệm đối với tất cả nội dung đăng tải và thông tin giao tiếp đó. Quý khách cam kết chỉ sử dụng Dịch vụ một cách hợp pháp và thận trọng, nghiêm cấm mọi hành vi lạm dụng (bao gồm nhưng không giới hạn: phỉ báng, quấy rối, xúi giục, thu thập dữ liệu người dùng khác cho mục đích cá nhân, phát tán virus, trojan hoặc hành vi hack). Quý khách giữ quyền sở hữu đối với nội dung nói trên, nhưng Quý khách đồng ý cấp cho chúng tôi một giấy phép toàn cầu, miễn phí bản quyền, không thể hủy ngang để sử dụng, sao chép, phân phối, xuất bản và truyền tải nội dung đó bằng bất kỳ phương tiện nào.
    </p>
    <p class="paragraph">
      Valuescan có quyền tạm ngưng hoặc chặn tài khoản của Quý khách hoặc xóa nội dung mà không cần thông báo trước cho Quý khách và không chịu bất kỳ trách nhiệm nào đối với Quý khách. Nội dung không phù hợp do bên thứ ba đăng tải là trách nhiệm duy nhất của người đăng tải đó. Chúng tôi có thể không sàng lọc hoặc xem xét trước những nội dung như vậy và hoàn toàn không chịu trách nhiệm đối với chúng.
    </p>

    <h2 id="intellectual-property" class="title">
      8. SỞ HỮU TRÍ TUỆ
    </h2>
    <p class="paragraph">
      8.1. Dịch vụ cùng với toàn bộ nội dung, tính năng và chức năng gốc hiện có và trong tương lai sẽ mãi là tài sản độc quyền của Valuescan và các bên cấp phép cho chúng tôi.
    </p>

    <p class="paragraph">
      8.2. Người dùng không được phép sao chép, tải xuống, lưu trữ, truyền tải, sửa đổi, tạo ra các sản phẩm phái sinh, phân phối, bán, cấp phép hoặc khai thác bất kỳ phần nào của Dịch vụ và nội dung của chúng tôi một cách bất hợp pháp hoặc trái với các Điều khoản này, nếu không có sự cho phép bằng văn bản rõ ràng từ Valuescan, các nhà cung cấp bên thứ ba của chúng tôi và các chủ sở hữu tương ứng (nếu có).
    </p>

    <p class="paragraph">
      8.3. Quý khách được phép xuất bản lại một phần hoặc toàn bộ nội dung trang web của chúng tôi dưới dạng ảnh chụp màn hình mà không có bất kỳ sửa đổi nào (gọi chung hoặc riêng lẻ là "Ảnh chụp màn hình"), và/hoặc đặt một hoặc nhiều liên kết đến trang web của chúng tôi (gọi chung hoặc riêng lẻ là "Liên kết") trên trang web, blog hoặc nền tảng phi thương mại của riêng Quý khách (gọi chung hoặc riêng lẻ là "Nền tảng của Quý khách"), với các điều kiện sau:
    </p>
    <ul class="list list-none list-item-spaced">
      <p class="paragraph">
        (i) Bất kỳ Liên kết nào cũng phải được ghi nhãn là "Liên kết tới valuescan.ai" và không được sử dụng nhãn nào khác;
      </p>
      <p class="paragraph">
        (ii) Ảnh chụp màn hình phải được ghi chú rõ "Nguồn: Ảnh chụp màn hình từ valuescan.ai" và phải đảm bảo tính toàn vẹn của nội dung;
      </p>
      <p class="paragraph">
        (iii) Không được chứa thông tin cá nhân hoặc nội dung nhạy cảm của bên thứ ba.
      </p>
    </ul>
    <p class="paragraph">
      Khi tham chiếu nội dung nền tảng, Nền tảng của Quý khách bị cấm đăng tải bất kỳ nội dung nào bất hợp pháp, có tính chất đe dọa, phỉ báng, kích động, lăng mạ, hoặc bằng cách khác làm tổn hại đến uy tín, hình ảnh của Valuescan (theo quyết định riêng của chúng tôi). Nghiêm cấm việc thể hiện hoặc ngụ ý rằng Quý khách hoặc bất kỳ bên thứ ba nào khác có mối quan hệ đối tác không được ủy quyền với Valuescan, và nghiêm cấm mọi tuyên bố gây hiểu lầm. Quý khách đồng ý rằng chúng tôi bảo lưu toàn bộ quyền thu hồi giấy phép cung cấp Liên kết hoặc Ảnh chụp màn hình được cấp tại đây bất cứ lúc nào theo quyết định riêng của chúng tôi, mà không cần thông báo trước và không chịu bất kỳ trách nhiệm nào. Khi được chúng tôi thông báo ngừng cung cấp Liên kết hoặc Ảnh chụp màn hình trên Nền tảng của Quý khách, Quý khách cam kết sẽ gỡ bỏ ngay lập tức tất cả các Liên kết hoặc Ảnh chụp màn hình đó khỏi Nền tảng của Quý khách muộn nhất là hai (2) ngày sau khi nhận được thông báo của chúng tôi.
    </p>

    <h2 id="disclaimer-indemnity" class="title">
      9. MIỄN TRỪ TRÁCH NHIỆM VÀ BỒI THƯỜNG
    </h2>
    <p class="paragraph">
      9.1. Thông tin được cung cấp trên trang web này chỉ nhằm mục đích tham khảo và không được diễn giải như một lời chào mua, khuyến nghị đầu tư, tư vấn tài chính, tư vấn giao dịch hoặc bất kỳ loại tư vấn nào khác. Quý khách không nên coi bất kỳ nội dung nào trên trang web này là các loại tư vấn đó. Valuescan không đưa ra bất kỳ ý kiến xác định nào về giá trị kỳ vọng của bất kỳ loại tiền tệ, chứng khoán hoặc công cụ tài chính nào khác và không khuyến nghị Quý khách mua, bán hoặc nắm giữ bất kỳ loại tiền mã hóa nào. Chúng tôi không chịu trách nhiệm cho bất kỳ tổn thất nào phát sinh từ các giao dịch do Quý khách thực hiện dựa trên thông tin tham khảo từ trang web này. Nếu không có sự đồng ý bằng văn bản rõ ràng trước đó từ Valuescan, Quý khách đồng ý sẽ không sử dụng dịch vụ hoặc thông tin do chúng tôi cung cấp cho bất kỳ mục đích thương mại nào. Trước khi đưa ra bất kỳ quyết định đầu tư nào, vui lòng tự mình thực hiện thẩm định kỹ lưỡng và tham khảo ý kiến cố vấn tài chính của Quý khách.
    </p>

    <p class="paragraph">
      9.2. Tất cả thông tin do Valuescan cung cấp đều được cung cấp "nguyên trạng" mà không có bất kỳ bảo đảm nào dưới bất kỳ hình thức nào. Valuescan không bảo đảm về tính chính xác, đầy đủ, kịp thời, bảo mật, khả dụng, tính toàn vẹn hoặc bất kỳ khía cạnh nào khác của Dịch vụ hoặc bất kỳ thông tin được cung cấp nào. Việc Quý khách sử dụng trang web, dịch vụ trang web và nội dung cập nhật của chúng tôi, cũng như việc Quý khách xem, tải xuống nội dung (bao gồm nhưng không giới hạn ở các giao diện lập trình ứng dụng như video Valuescan và API Valuescan) đều do Quý khách tự quyết định và tự chịu rủi ro. Chúng tôi không đưa ra bất kỳ tuyên bố, trình bày, bảo đảm (dù là rõ ràng hay ngụ ý) hoặc cam kết nào về: chất lượng, độ chính xác, tính kịp thời, tính đầy đủ, khả năng truy cập liên tục, độ rõ ràng, độ phân giải, tính liên tục không bị gián đoạn, tốc độ, tính phù hợp cho một mục đích cụ thể (ngay cả khi chúng tôi đã được thông báo trước về mục đích cụ thể đó); tính đúng đắn của dữ liệu tài chính và khối lượng giao dịch, lợi nhuận giao dịch, độ chính xác của hoán đổi token, tính bảo mật của giao dịch, lợi nhuận đầu tư/đăng ký dự kiến, thất bại trong mã hóa hoặc không mã hóa, hỏng dữ liệu, chất lượng hoặc số lượng phần thưởng trao đổi; hành động hoặc không hành động của người dùng khác trên trang web của chúng tôi, hoặc độ tin cậy của trang web, dịch vụ trang web, nội dung hoặc nội dung cập nhật của chúng tôi, bao gồm nhưng không giới hạn ở tính bảo mật hoặc bí mật, không có virus máy tính, sâu, trojan và khả năng bảo vệ tuyệt đối khỏi hacker của bên thứ ba.
    </p>

    <p class="paragraph">
      9.3. Bất kỳ kiểm tra tín dụng, xếp hạng, lịch sử kiện tụng, báo cáo nhân sự chủ chốt hoặc thông tin khác (bất kể thông tin đó có được cung cấp bởi chính bên gọi vốn hoặc bên thứ ba hay không) có thể được cung cấp trong nội dung của chúng tôi liên quan đến bất kỳ bên gọi vốn hoặc bên thứ ba nào đều dựa trên các trang web bên thứ ba, nhà cung cấp dịch vụ và tổ chức. Chúng tôi không giám sát hoặc kiểm soát các trang web bên thứ ba và không đưa ra bất kỳ tuyên bố hoặc cam kết nào về bên thứ ba, do đó chúng tôi không thể đảm bảo và không chịu trách nhiệm về độ tin cậy, hiệu lực hoặc tính chính xác của thông tin bên thứ ba như vậy. Quý khách đồng ý rằng trong mọi trường hợp, chúng tôi sẽ không chịu bất kỳ trách nhiệm trực tiếp hay gián tiếp nào đối với bất kỳ thiệt hại, tổn thất hoặc thương tích nào phát sinh từ hoặc liên quan đến bất kỳ bên thứ ba nào, bất kỳ hàng hóa, dịch vụ, thông tin, tài nguyên và/hoặc nội dung nào được cung cấp bởi bên thứ ba, bất kỳ giao dịch hoặc giao tiếp nào của Quý khách với bên thứ ba, hoặc việc Quý khách sử dụng hoặc dựa vào bất kỳ nội dung nào ở trên.
    </p>

    <p class="paragraph">
      9.4. Trong phạm vi tối đa được pháp luật cho phép, trong mọi trường hợp, công ty chúng tôi và bất kỳ cổ đông, giám đốc, nhân viên điều hành, đại lý, đại diện hoặc nhân viên nào của chúng tôi sẽ không chịu trách nhiệm về bất kỳ thiệt hại, tổn thất, mất khách hàng, mất lợi nhuận, mất lãi, mất vốn gốc, mất cơ hội kinh doanh, mất cơ hội đầu tư, mất dữ liệu, chi phí sửa chữa hoặc bảo trì máy tính bảng, điện thoại thông minh, điện thoại di động, máy tính hoặc thiết bị khác, thiệt hại đặc biệt, thiệt hại gián tiếp hoặc hậu quả nào phát sinh từ hoặc liên quan đến bất kỳ việc sử dụng (hoặc không thể sử dụng) trang web, nội dung cập nhật, nội dung, dịch vụ trang web, dịch vụ hoặc sản phẩm của chúng tôi, hoặc bất kỳ vi phạm nào của chúng tôi đối với bất kỳ quy định nào của các Điều khoản này hoặc các điều khoản khác của thỏa thuận tham chiếu, hoặc bất kỳ sự trình bày sai sự thật, sơ suất hoặc hành vi gian lận nào của bất kỳ bên gọi vốn nào, cho dù trong các tình huống đó là do virus, hack của bên thứ ba hoặc phần mềm độc hại nhúng gây ra, hoặc phát sinh từ việc dựa vào hoặc sử dụng thông tin, nội dung, liên kết bên thứ ba, dịch vụ hoặc sản phẩm được giới thiệu hoặc mô tả trên trang web, dịch vụ trang web hoặc nội dung cập nhật của chúng tôi, ngay cả khi công ty chúng tôi đã được thông báo trước về khả năng xảy ra việc sử dụng hoặc phụ thuộc như vậy.
    </p>

    <p class="paragraph">
      9.5. Chúng tôi bảo lưu quyền báo cáo bất kỳ hoạt động, dữ liệu hoặc cá nhân nào cho và hợp tác theo bất kỳ cách thức cần thiết nào với: (i) cơ quan thực thi pháp luật; (ii) cơ quan quản lý tài chính; (iii) nhà cung cấp dịch vụ internet, quản trị viên của mạng hoặc cơ sở máy tính; và (iv) nhà cung cấp dịch vụ bên thứ ba. Quý khách thừa nhận và chấp nhận rằng việc báo cáo hoặc hợp tác như vậy có thể bao gồm, nhưng không giới hạn ở việc cung cấp thông tin liên quan đến Quý khách và/hoặc việc Quý khách sử dụng Dịch vụ, chẳng hạn như địa chỉ email, địa chỉ IP hoặc thông tin cá nhân khác của Quý khách. Ngoài ra, chúng tôi có thể tiết lộ bất kỳ thông tin nào mà chúng tôi cho là cần thiết để tuân thủ luật, quy định, trát đòi hầu tòa hoặc thủ tục tố tụng khác hoặc yêu cầu của chính phủ, cơ quan quản lý có thẩm quyền.
    </p>

    <p class="paragraph">
      9.6. Trừ khi bị luật hiện hành cấm, Quý khách đồng ý bồi thường, bảo vệ và giữ cho chúng tôi và các cổ đông, giám đốc, nhân viên điều hành, nhân viên, đối tác, cố vấn, nhà thầu, nhà cung cấp dịch vụ, đại lý, công ty liên kết, người kế thừa và người được chuyển nhượng của chúng tôi vô hại trước mọi khiếu kiện, hành động, thủ tục và yêu cầu (dù bị đe dọa hay thực tế) do bất kỳ bên thứ ba nào khởi xướng, và tất cả các tổn thất, trách nhiệm, thiệt hại, phán quyết, chi phí và phí tổn (bao gồm phí pháp lý hợp lý) liên quan đến: (i) việc Quý khách sử dụng và truy cập Dịch vụ; (ii) việc Quý khách vi phạm bất kỳ điều khoản nào trong các Điều khoản này; (iii) việc Quý khách vi phạm bất kỳ luật, quy tắc hoặc quy định hiện hành nào; (iv) bất kỳ khiếu nại nào cho rằng bất kỳ thông tin nào do Quý khách cung cấp cho chúng tôi đã xâm phạm, chiếm đoạt hoặc bằng cách khác vi phạm quyền của bất kỳ bên thứ ba nào; (v) bất kỳ tranh chấp nào giữa Quý khách với bất kỳ bên thứ ba nào liên quan đến Dịch vụ. Chúng tôi bảo lưu quyền, với chi phí của chính mình, để đảm nhận việc bào chữa độc quyền đối với bất kỳ vấn đề nào khác mà Quý khách phải bồi thường cho chúng tôi; trong trường hợp đó, Quý khách đồng ý hợp tác với chúng tôi trong việc đưa ra các biện pháp bào chữa khả thi cho các khiếu nại đó.
    </p>

    <h2 id="termination" class="title">
      10. CHẤM DỨT
    </h2>
    <p class="paragraph">
      Chúng tôi có thể sửa đổi, chấm dứt hoặc tạm ngưng quyền truy cập của Quý khách vào Dịch vụ của chúng tôi ngay lập tức vì bất kỳ lý do gì, mà không cần thông báo trước hoặc chịu trách nhiệm, bao gồm nhưng không giới hạn do Quý khách vi phạm các Điều khoản này.
    </p>

    <h2 id="limitation-of-liability" class="title">
      11. GIỚI HẠN TRÁCH NHIỆM
    </h2>
    <p class="paragraph">
      Trong mọi trường hợp, Valuescan, hoặc các giám đốc, nhân viên, đối tác, đại lý, nhà cung cấp hoặc công ty liên kết của chúng tôi, sẽ không chịu trách nhiệm pháp lý đối với bất kỳ thiệt hại gián tiếp, ngẫu nhiên, đặc biệt, hậu quả hoặc trừng phạt nào phát sinh từ hoặc liên quan đến việc Quý khách truy cập hoặc sử dụng hoặc không thể truy cập hoặc sử dụng Dịch vụ, bao gồm nhưng không giới hạn ở lợi nhuận, dữ liệu, việc sử dụng, uy tín hoặc các tổn thất vô hình khác.
    </p>

    <h2 id="changes-to-terms" class="title">
      12. THAY ĐỔI ĐIỀU KHOẢN
    </h2>
    <p class="paragraph">
      ValueScan bảo lưu quyền tự ý thay đổi Thỏa thuận này bất cứ lúc nào dựa trên tình hình vận hành thị trường và các biến động thị trường. Các sửa đổi như vậy sẽ được thực hiện bằng cách ghi đè và cập nhật các Điều khoản này, và mọi thay đổi đối với Thỏa thuận này sẽ có hiệu lực ngay lập tức đối với người dùng Dịch vụ. Việc bạn tiếp tục sử dụng Dịch vụ sau bất kỳ thay đổi nào như vậy được xem như bạn đã chấp nhận các Điều khoản mới. Vui lòng định kỳ xem xét trang web để theo dõi các Điều khoản có hiệu lực tại thời điểm đó.
    </p>

    <h2 id="general-terms" class="title">
      13. ĐIỀU KHOẢN CHUNG
    </h2>
    <p class="paragraph">
      13.1. Các Điều khoản này (cùng với bất kỳ điều khoản, chính sách hoặc thỏa thuận nào khác được tham chiếu trong các Điều khoản này) tạo thành toàn bộ thỏa thuận giữa Quý khách và chúng tôi liên quan đến việc Quý khách sử dụng Dịch vụ và thay thế cho mọi thông tin liên lạc trước đó hoặc đồng thời giữa Quý khách và chúng tôi về Dịch vụ, cho dù là điện tử, bằng miệng hay bằng văn bản.
    </p>
    <p class="paragraph">
      13.2. Quý khách đồng ý rằng không tồn tại bất kỳ mối quan hệ liên doanh, đại lý, quan hệ đối tác hoặc quan hệ thuê mướn nào giữa Quý khách và chúng tôi do các Điều khoản này hoặc việc sử dụng Dịch vụ gây ra.
    </p>
    <p class="paragraph">
      13.3. Trong mọi trường hợp, chúng tôi sẽ không chịu trách nhiệm về bất kỳ sự thất bại hoặc chậm trễ nào trong việc thực hiện nghĩa vụ do nguyên nhân trực tiếp hoặc gián tiếp nằm ngoài tầm kiểm soát hợp lý của chúng tôi (bao gồm nhưng không giới hạn ở kiểm soát của chính phủ, đình công, ngừng việc, tai nạn, hành động chiến tranh hoặc khủng bố, bạo loạn dân sự hoặc quân sự, đại dịch, hoặc thiên tai, và gián đoạn, mất mát hoặc hỏng hóc của các dịch vụ tiện ích, truyền thông hoặc máy tính (phần mềm và phần cứng)).
    </p>
    <p class="paragraph">
      13.4. Nếu bất kỳ quy định nào của các Điều khoản này bị coi là vô hiệu hoặc không thể thực thi theo luật hiện hành, thì quy định vô hiệu hoặc không thể thực thi đó sẽ được coi là được thay thế bằng một quy định có hiệu lực và có thể thực thi được và sẽ không ảnh hưởng đến hiệu lực hoặc khả năng thực thi của phần còn lại.
    </p>
    <p class="paragraph">
      13.5. Bất kỳ tiêu đề hoặc tiêu đề chương nào được đưa vào các Điều khoản này chỉ nhằm mục đích thuận tiện cho việc tham khảo và sẽ không ảnh hưởng đến ý nghĩa hoặc giải thích các Điều khoản này.
    </p>

    <h2 id="dispute-resolution" class="title">
      14. GIẢI QUYẾT TRANH CHẤP
    </h2>
    <p class="paragraph">
      14.1. Các Điều khoản này và bất kỳ khiếu nại, tranh chấp hoặc thủ tục pháp lý nào khác giữa Quý khách và chúng tôi, bao gồm nhưng không giới hạn ở bất kỳ khiếu nại hoặc tranh chấp nào phát sinh từ hoặc liên quan đến các Điều khoản này hoặc việc Quý khách sử dụng hoặc truy cập Dịch vụ, sẽ được điều chỉnh và giải thích theo luật pháp của Đặc khu hành chính Hồng Kông.
    </p>
    <p class="paragraph">
      14.2. Quý khách đồng ý rằng mọi tranh chấp, bất đồng hoặc khiếu nại phát sinh từ hoặc liên quan đến các Điều khoản này giữa Quý khách và chúng tôi sẽ được chuyển đến Trung tâm Trọng tài Quốc tế Hồng Kông (HKIAC) để giải quyết bằng trọng tài một cách không thể hủy ngang, và sẽ được tiến hành bằng tiếng Anh theo các quy tắc trọng tài của Trung tâm này; phán quyết trọng tài là cuối cùng và ràng buộc đối với cả hai bên.
    </p>

    <h2 id="contact-us" class="title">
      15. LIÊN HỆ CHÚNG TÔI
    </h2>
    <p class="paragraph">
      Nếu Quý khách có bất kỳ câu hỏi nào về các điều khoản này, vui lòng liên hệ với chúng tôi qua
      <a href="mailto:support@Valuescan.io" class="link">support@Valuescan.io</a>.
    </p>

    <h2 id="language" class="title">
      16. NGÔN NGỮ
    </h2>
    <p class="paragraph">
      Tất cả các thông tin liên lạc và thông báo được đưa ra hoặc đưa ra theo các Điều khoản này phải bằng tiếng Anh. Nếu chúng tôi cung cấp bản dịch tiếng Việt của các Điều khoản này, phiên bản tiếng Anh của các Điều khoản này sẽ được ưu tiên trong trường hợp có bất kỳ mâu thuẫn nào.
    </p>
  </div>
</template>

<style lang="scss" scoped>
@import './style.scss';
</style>
