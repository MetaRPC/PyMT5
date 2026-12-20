# Bắt đầu với PyMT5

> **Thiết lập nhanh và tổng quan** - Bắt đầu tự động hóa giao dịch bằng PyMT5 (Python cho MetaTrader 5) chỉ trong vài phút.

---

## 🎯 PyMT5 là gì?

**PyMT5** là thư viện client Python có kiểu dữ liệu rõ ràng, sẵn sàng cho môi trường production, dùng để kết nối với terminal **MetaTrader 5** qua **gRPC** hiệu năng cao. Thư viện loại bỏ các lớp wrapper C++ DLL phức tạp và cung cấp khả năng giao dịch trực tiếp, ổn định bằng mã chương trình.

Thư viện được tổ chức thành **ba lớp** có thể kết hợp linh hoạt:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC thô, protobuf đầu vào/đầu ra, toàn quyền kiểm soát.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — object có kiểu dữ liệu, tham số đơn giản.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — helper gọn trong một dòng.

Xem [Bản đồ dự án](PROJECT_MAP.md) để hiểu các lớp phối hợp với nhau như thế nào.

### 🌟 Ưu điểm chính

-  **Thông lượng cao**: gRPC streaming gốc cho tick giá và thao tác giao dịch có độ trễ dưới một mili giây.
-  **Kiến trúc ba lớp**: gRPC cấp thấp (`MT5Account`), phương thức wrapper có kiểu dữ liệu (`MT5Service`) và lớp tiện ích cấp cao (`MT5Sugar`).
-  **Kết nối ổn định**: Tự kết nối lại, backoff theo cấp số nhân và tự phục hồi channel trong suốt quá trình chạy.
-  **Bao phủ đầy đủ**: Toàn bộ API terminal MT5 — tài khoản, dữ liệu thị trường, giao dịch và streaming theo thời gian thực — trên cả ba lớp.

---

## 📦 Cài đặt và tải xuống

Có hai cách dùng PyMT5 — lấy **dự án hoàn chỉnh có sẵn** hoặc chỉ lấy **protobuf stub** rồi tự xây client.

### 1 · Lấy toàn bộ dự án (khuyến nghị)

Đây là bộ hoàn chỉnh gồm ba lớp (`MT5Sugar` / `MT5Service` / `MT5Account`), wrapper có kiểu dữ liệu và các stub được tạo tự động — tất cả đã kết nối sẵn với nhau. SDK ba lớp được phân phối **cùng repository**, vì vậy hãy clone repository rồi cài client cấp thấp từ `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # cài MetaRpcMT5 (MT5Account + protobuf stub)
python examples/read_account.py     # chạy lần đầu ở chế độ chỉ đọc
```

Cách này cung cấp `MT5Account` (cấp thấp) từ package `MetaRpcMT5` đã cài, **cùng với** `MT5Service` và `MT5Sugar` (các lớp trung/cao trong `src/pymt5/`) và thư mục `examples/` có thể chạy.

> 🎓 **Mới bắt đầu? Hãy lấy toàn bộ repo bằng lệnh `git clone` ở trên.** Đây là cách thuận tiện nhất: bạn có đủ **ba lớp** (`MT5Account` → `MT5Service` → `MT5Sugar`) và các **ví dụ viết cho từng lớp** để chạy thử và đọc mã nguồn. Hãy làm quen với SDK theo cách này trước; khi đã nắm rõ rồi, bạn có thể tự xây client từ proto thô (cách 2 bên dưới).

> Cả hai cách import đều dùng được: `from MetaRpcMT5 import MT5Account` và `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Chỉ lấy proto và tự xây client (gRPC thô)

**Dành cho người dùng nâng cao đã quen với SDK.** Bỏ qua các lớp của thư viện và gọi gateway trực tiếp bằng stub đã tạo. Stub nằm trong thư mục **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` và các helper).

**Chỉ tải thư mục `package/`** (không cần tải cả repo), ví dụ:

```bash
# A) nhanh nhất — chỉ lấy thư mục con (không tải lịch sử git)
npx degit MetaRPC/PyMT5/package package

# B) dùng git — sparse-checkout chỉ thư mục package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Sau đó cài runtime gRPC và protobuf cùng với package này:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Các file nguồn **`.proto`** thô (dùng để tạo lại stub cho ngôn ngữ hoặc phiên bản khác) có tại **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Các stub không hoạt động độc lập — hãy lấy toàn bộ thư mục `package/MetaRpcMT5/`, không lấy từng file riêng lẻ.** Mỗi file `*_pb2.py` import các file cùng cấp và thư mục con `helpers/`. Cách này cung cấp **gRPC thô, không kèm SDK ba lớp** — xem [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API Key và xác thực

Để kết nối đến endpoint production của MetaRPC (`mt5.mrpc.pro:443`), bạn cần API key:

1. **Đăng ký**: Tạo tài khoản miễn phí tại [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Tạo API Key**: Trong dashboard MetaRPC Portal tại [https://mrpc.pro/my](https://mrpc.pro/my), mở **API Keys** để tạo và sao chép API token cá nhân.
3. **Cấu hình kết nối**: Truyền API key/token cùng địa chỉ máy chủ (`mt5.mrpc.pro:443`) trong cấu hình kết nối — hoặc đặt biến môi trường `MRPC_API_KEY` thay vì ghi cứng key vào mã nguồn.

> 💡 **`TRIAL` / không cần key.** Chưa có tài khoản? Truyền nguyên giá trị `TRIAL` làm key để thử kết nối. Khi sử dụng bình thường, hãy dùng key cá nhân miễn phí sau khi đăng ký.

Bạn cũng cần tài khoản **demo** MT5 (login/password/server, ví dụ `MetaQuotes-Demo`) — xem [MT5 cho người mới bắt đầu](MT5_For_Beginners.md) để tạo tài khoản (một cú nhấp cho $1 hoặc miễn phí trong terminal MT5).

### 🆔 Session ID được tạo tự động

Bạn không cần gọi `GetId` hay tự truyền header `id`. Khi gọi `Connect` / `ConnectEx`, máy chủ tạo GUID cho session terminal (`terminalInstanceGuid`), sau đó SDK tự đính kèm GUID này cùng `APIKey` vào mọi request và stream tiếp theo.

---

## 🔌 Kết nối và đọc thông tin tài khoản

Chỉ cần client cấp thấp để kết nối và đọc dữ liệu:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Số dư: {summary.account_balance}, vốn chủ sở hữu: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Giao dịch đầu tiên (demo)

Dùng **Sugar** bọc account để đặt giao dịch trên tài khoản demo chỉ bằng một dòng:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # vị thế demo với khối lượng nhỏ
print("đã mở #", ticket)
await sugar.close_position(ticket)
```

Các helper giao dịch sẽ phát sinh exception nếu broker từ chối lệnh — hãy bọc lời gọi trong `try/except`. Xem [Mã trả về và mô hình error](RETURN_CODES_REFERENCE.md).

---

## 🪜 Chuyển xuống lớp thấp hơn

Sugar bọc Service, còn Service bọc Account — hãy dùng lớp thấp hơn khi cần chức năng mà lớp phía trên không cung cấp:

```python
service = sugar.service          # MT5Service — object có kiểu dữ liệu
account = service.get_account()  # MT5Account — protobuf thô

quote = await service.get_symbol_tick("EURUSD")   # tick có kiểu dữ liệu → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # *Data từ raw protobuf
```

---

## 🗺️ Lộ trình đọc tài liệu

Để khai thác PyMT5 hiệu quả, bạn có thể đọc tài liệu theo thứ tự sau:

1.  **[Dự án đầu tiên](Your_First_Project.md)** - Xây dựng và chạy dự án hoàn chỉnh trong 10 phút.
2.  **[Bản đồ dự án](PROJECT_MAP.md)** - Tìm hiểu ba lớp kiến trúc và luồng tương tác.
3.  **[Bảng thuật ngữ](GLOSSARY.md)** - Các thuật ngữ thiết yếu về MetaTrader 5 và giao dịch thuật toán.
4.  **[MT5 cho người mới bắt đầu](MT5_For_Beginners.md)** - Hướng dẫn từng bước cài đặt terminal và tạo tài khoản demo.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Đăng ký nhận tick, giao dịch, DOM và cập nhật vị thế.
6.  **[Mã trả về](RETURN_CODES_REFERENCE.md)** - Danh mục đầy đủ mã trả về từ broker và gateway.
7.  **[Hệ sinh thái SDK](SDK_Ecosystem.md)** - Cách PyMT5 kết hợp với **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) để sao chép giao dịch giữa các tài khoản.
