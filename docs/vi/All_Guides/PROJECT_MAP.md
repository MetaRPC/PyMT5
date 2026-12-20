# 🗺️ Bản đồ dự án PyMT5

> Toàn bộ dự án được trình bày trong một cây thư mục có chú giải và liên kết. **Các liên kết trỏ đến trang *tổng quan* của từng nhóm, không trỏ trực tiếp đến trang phương thức** — mở trang tổng quan để xem danh sách phương thức.

---

## 🧱 Ba lớp của SDK

PyMT5 gồm ba lớp tách biệt. Bạn có thể bắt đầu viết mã ở bất kỳ lớp nào.

| Lớp | Mã nguồn | Chức năng | Tổng quan |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Lớp tiện ích xây trên Service: tính khối lượng theo rủi ro, chuẩn hóa giá/khối lượng, helper offset theo point, đóng/hủy hàng loạt. | [Tổng quan MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Facade có kiểu dữ liệu: chữ ký hàm rõ ràng, trả về dữ liệu Python sẵn dùng (không phải proto thô). Phần lớn mã sẽ dùng lớp này. | [Tổng quan MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC cấp thấp: proto request/reply, kết nối/session, tự kết nối lại và streaming. Các lớp khác đều dựa trên lớp này. | [Tổng quan MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Cây thư mục repository

- **`PyMT5/`** — thư mục gốc repo (ví dụ/dự án demo; SDK có thể import nằm trong package `pymt5`)
  - **`src/pymt5/`** — package dùng trong câu lệnh `import`
    - `mt5_service.py` — mã nguồn **Lớp 2** → [Tổng quan MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — mã nguồn **Lớp 3** → [Tổng quan MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — lớp gRPC cấp thấp
    - `mt5_account.py` — mã nguồn **Lớp 1** → [Tổng quan MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, helper kết nối và thử lại
    - `*_pb2.py` / `*_pb2_grpc.py` — stub gRPC/protobuf được tạo tự động (hợp đồng giao tiếp thô)
  - **`examples/`** — ví dụ có thể chạy (menu đánh số), khởi chạy từ `main.py`
    - `main.py` — menu tương tác / trình chạy CLI → [Bắt đầu](GETTING_STARTED.md)
    - **`0_common/`** — helper dùng chung (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (thông tin MT5 của bạn) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Tổng quan MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Tổng quan MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Tổng quan MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Tổng quan Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [User Code Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — trang tài liệu này (xem sơ đồ bên dưới)
  - **`tests/`** — unit test
  - `mkdocs.yml` — cấu hình trang tài liệu · `.github/workflows/` — CI

---

## 📚 Cây thư mục tài liệu

- **`docs/`**
  - [Trang chủ](../index.md) — trang mở đầu
  - **`All_Guides/`** — các hướng dẫn (Bắt đầu, Dự án đầu tiên, Bảng thuật ngữ, Sync và Async, gRPC Streaming, ENUM, mã trả về, …); mở từ thanh điều hướng bên trái hoặc [trang tài liệu](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — tài liệu gRPC cấp thấp → [tổng quan](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(bên trong có trang cho từng phương thức)*
  - **`MT5Service/`** — tài liệu facade có kiểu dữ liệu → [tổng quan](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(bên trong có trang cho từng phương thức)*
  - **`MT5Sugar/`** — tài liệu API tiện ích → [tổng quan](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(bên trong có trang cho từng phương thức)*
  - **`Strategies/`** — năm bộ điều phối → [tổng quan](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(bên trong có trang cho từng chiến lược)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — tài nguyên và giao diện

> Các thư mục `MT5Account/`, `MT5Service/`, `MT5Sugar/` và `Strategies/` chứa trang cho từng phương thức/chiến lược. Theo thiết kế, bản đồ này chỉ liên kết đến trang **tổng quan** — mỗi trang tổng quan là mục lục dẫn đến các trang chi tiết.

---

## 🎯 Nên dùng lớp nào?

- **Phần lớn ứng dụng giao dịch → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Tính khối lượng theo rủi ro và tự chuẩn hóa giúp tránh bị từ chối do giá lệch hoặc khối lượng không hợp lệ.
- **Tự quản lý khâu khớp lệnh → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Dùng các lời gọi có kiểu dữ liệu khi bạn tự tính khối lượng và chuẩn hóa.
- **Kiểm soát ở cấp giao thức → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Làm việc trực tiếp với cấu trúc proto thô và stream.
