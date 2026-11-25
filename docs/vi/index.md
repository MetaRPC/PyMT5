---
hide:
  - navigation
  - toc
---

# Tài liệu SDK PyMT5

> ℹ️ **Account ID / Session ID**: Khi kết nối qua `Connect` / `ConnectEx`, MetaRPC tự động tạo một GUID phiên terminal và trả về trong `terminalInstanceGuid`. Bạn không cần gọi `GetId` hay cung cấp header `id` trước khi kết nối. Các lệnh gọi tiếp theo (như đăng ký hoặc yêu cầu lệnh) tự động dùng ID phiên này.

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
