---
hide:
  - navigation
  - toc
---

# Tài liệu SDK PyMT5

> ℹ️ **Account ID / Session ID**: Khi kết nối qua `Connect` / `ConnectEx`, MetaRPC tự động tạo một GUID phiên terminal và trả về trong `terminalInstanceGuid`. Bạn không cần gọi `GetId` hay cung cấp header `id` trước khi kết nối. Các lệnh gọi tiếp theo (như đăng ký hoặc yêu cầu lệnh) tự động dùng ID phiên này.

!!! info "Dùng SDK MT5 cùng MetaRPC"

    MetaRPC cung cấp API và hạ tầng terminal được lưu trữ cho lập trình viên. Bạn xây ứng dụng khách trên Windows, macOS hoặc Linux; tài khoản sàn và quyết định giao dịch vẫn thuộc về bạn.

    Bắt đầu với hướng dẫn thiết lập API, thử khu thử nghiệm trên trình duyệt, hoặc nối quy trình sao chép lệnh.

    [Thiết lập API và giá](https://mrpc.pro/start/api?lang=vi&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [Thử khu thử nghiệm API](https://mrpc.pro/api?lang=vi&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [Xem sao chép lệnh](https://mrpc.pro/start/copier?lang=vi&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Đọc tóm tắt tài khoản MT5 bằng Python](https://mrpc.pro/sdks/python?lang=vi&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_vi&platform=mt5#request) qua REST. Ví dụ riêng này cần một terminal dùng thử đã kết nối. Giữ khóa API trên máy chủ của bạn.

<details>
<summary>Hướng dẫn và video demo MT5</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_vi">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>Ví dụ chỉ đọc bằng 16 ngôn ngữ</summary>
<p>
<a lang="en" dir="auto" href="https://mrpc.pro/sdks/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_en&amp;platform=mt5#request">English</a> ·
<a lang="es" dir="auto" href="https://mrpc.pro/sdks/python?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_es&amp;platform=mt5#request">Español</a> ·
<a lang="pt" dir="auto" href="https://mrpc.pro/sdks/python?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_pt&amp;platform=mt5#request">Português</a> ·
<a lang="fr" dir="auto" href="https://mrpc.pro/sdks/python?lang=fr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_fr&amp;platform=mt5#request">Français</a> ·
<a lang="ru" dir="auto" href="https://mrpc.pro/sdks/python?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ru&amp;platform=mt5#request">Русский</a> ·
<a lang="zh" dir="auto" href="https://mrpc.pro/sdks/python?lang=zh&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_zh&amp;platform=mt5#request">中文</a> ·
<a lang="ja" dir="auto" href="https://mrpc.pro/sdks/python?lang=ja&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ja&amp;platform=mt5#request">日本語</a> ·
<a lang="ko" dir="auto" href="https://mrpc.pro/sdks/python?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ko&amp;platform=mt5#request">한국어</a> ·
<a lang="vi" dir="auto" href="https://mrpc.pro/sdks/python?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_vi&amp;platform=mt5#request">Tiếng Việt</a> ·
<a lang="id" dir="auto" href="https://mrpc.pro/sdks/python?lang=id&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_id&amp;platform=mt5#request">Bahasa Indonesia</a> ·
<a lang="th" dir="auto" href="https://mrpc.pro/sdks/python?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_th&amp;platform=mt5#request">ไทย</a> ·
<a lang="tr" dir="auto" href="https://mrpc.pro/sdks/python?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_tr&amp;platform=mt5#request">Türkçe</a> ·
<a lang="ar" dir="auto" href="https://mrpc.pro/sdks/python?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ar&amp;platform=mt5#request">العربية</a> ·
<a lang="hi" dir="auto" href="https://mrpc.pro/sdks/python?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_hi&amp;platform=mt5#request">हिन्दी</a> ·
<a lang="bn" dir="auto" href="https://mrpc.pro/sdks/python?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_bn&amp;platform=mt5#request">বাংলা</a> ·
<a lang="ur" dir="auto" href="https://mrpc.pro/sdks/python?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ur&amp;platform=mt5#request">اردو</a>
</p>
</details>

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python đầy đủ để tự động hóa giao dịch MetaTrader 5 qua gRPC &amp; REST — kết nối, truyền tick trực tiếp và thực hiện giao dịch từ bất kỳ ứng dụng Python nào.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">lớp API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ giao thức REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminal đám mây</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">môi trường chạy</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Bắt đầu</div>
      <div class="hx-gcTitle">Khởi động nhanh</div>
      <p class="hx-gcDesc">Dự án đầu tiên của bạn từ đầu trong 10 phút. Kết nối, đọc số dư, đặt một giao dịch.</p>
      <div class="hx-gcCount">10 phút · thực hành</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Học</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Mới ở đây? Bắt đầu với cài đặt, cấu hình và tổng quan về cách SDK được tổ chức.</p>
      <div class="hx-gcCount">cài đặt · tổng quan</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Kiến trúc</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Tổng quan kiến trúc — các lớp thấp, trung và sugar khớp với nhau thế nào.</p>
      <div class="hx-gcCount">cấu trúc · các lớp</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Hệ sinh thái</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Phản chiếu chiến lược giữa các tài khoản — PyMT5 kết hợp với PyCopier thế nào (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Tham chiếu · Cấp thấp</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Lớp gRPC / protobuf trực tiếp. Kiểm soát tối đa mọi yêu cầu và phản hồi.</p>
      <div class="hx-gcCount">gRPC thô · kiểm soát đầy đủ</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Tham chiếu · Cấp trung</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Lớp bọc gọn trên MT5Account với kiểu Python gốc và các phương thức tiện lợi.</p>
      <div class="hx-gcCount">ít hơn 30–50% mã</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Tham chiếu · Cấp cao</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Thao tác một dòng, tính khối lượng theo rủi ro và mặc định thông minh.</p>
      <div class="hx-gcCount">một dòng · theo rủi ro</div>
    </div>
  </a>

</div>

</div>
