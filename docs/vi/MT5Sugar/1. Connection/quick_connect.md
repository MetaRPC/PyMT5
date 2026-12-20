# Kết nối nhanh đến cluster MT5 (`quick_connect`)

> **Phương thức Sugar:** Cách đơn giản nhất để kết nối đến máy chủ MT5 bằng tên cluster.

**Thông tin API:**

* **Phương thức:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Giá trị trả về:** None (phát sinh exception nếu thất bại)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký phương thức

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Có | - | Tên định danh cluster MT5 (ví dụ: "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Không | `30` | Số giây chờ terminal sẵn sàng |
| `**kwargs` | - | Không | - | Dành cho các tùy chọn kết nối tương thích trong tương lai |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `None` | Không trả về giá trị nếu thành công; phát sinh exception nếu thất bại |

**Exception có thể phát sinh:**

- `RuntimeError` nếu không truy cập được thông tin đăng nhập trong MT5Account
- `Exception` nếu kết nối đến cluster thất bại

---

## 🏛️ Nội dung chính

**Chức năng:**

- Kết nối đến máy chủ MT5 bằng tên cluster
- Dùng thông tin đăng nhập từ MT5Account
- Xác thực kết nối với terminal
- Chờ tối đa 30 giây để terminal sẵn sàng
- Cập nhật session GUID từ máy chủ

**Đặc điểm chính:**

- Cách kết nối đơn giản nhất (chỉ cần tên cluster)
- Bên trong dùng connect_by_server_name
- Chờ cho đến khi terminal sẵn sàng hoặc hết thời gian chờ
- Phù hợp để kết nối lại hoặc chuyển tài khoản

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.quick_connect()
    ↓ xác thực thông tin đăng nhập
    ↓ gọi
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ chờ terminal sẵn sàng (timeout 30 giây)
    ↓ cập nhật session GUID
```

**Chuỗi lời gọi:**

1. Sugar truy cập MT5Account bên dưới
2. Xác nhận các thuộc tính user và password tồn tại
3. Gọi Account.connect_by_server_name() với tên cluster
4. Account gửi request gRPC ConnectEx đến terminal
5. Terminal xác thực thông tin đăng nhập và kết nối
6. Chờ terminal_is_alive, với thời gian chờ 30 giây
7. Cập nhật session GUID từ phản hồi của máy chủ
8. Trả về khi thành công hoặc phát sinh exception

**File liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Khi nào nên dùng

**Dùng `quick_connect()` khi:**

- Kết nối lần đầu đến máy chủ MT5
- Kết nối lại sau khi bị ngắt
- Chuyển giữa cluster demo/live
- Muốn kết nối đơn giản, không cần cấu hình phức tạp

**Không nên dùng khi:**

- Cần tham số kết nối tùy chỉnh
- Chưa biết tên cluster
- Muốn kết nối không chặn

---

## 🔗 Ví dụ

### Ví dụ 1: Kết nối cơ bản

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Tạo account có thông tin đăng nhập
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Kết nối đến cluster demo FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Kết nối thành công")

    # Kiểm tra kết nối
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Số dư: ${balance}")
```

### Ví dụ 2: Kết nối với thời gian chờ tùy chỉnh

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Chờ tối đa 60 giây để terminal sẵn sàng
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Đã kết nối")
```

### Ví dụ 3: Tự động kết nối lại khi thất bại

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Lần thử kết nối {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Kết nối thành công")
            break

        except Exception as e:
            print(f"Lần thử {attempt} thất bại: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 giây
                print(f"Thử lại sau {wait_time} giây...")
                await asyncio.sleep(wait_time)
            else:
                print("Tất cả các lần thử kết nối đều thất bại")
                raise

    # Xác minh kết nối
    if await sugar.ping():
        print("Máy chủ đang phản hồi")
```

---

## Lỗi thường gặp

**Lỗi 1: Sai tên cluster**
```python
# LỖI: Tên cluster không tồn tại hoặc bị nhập sai
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Dấu gạch nối sai
except Exception as e:
    print(e)  # Kết nối thất bại
```

**Cách khắc phục:** Dùng chính xác tên cluster do broker cung cấp
```python
# Lấy tên cluster từ tài liệu của broker
await sugar.quick_connect("FxPro-MT5 Demo")  # Đúng
```

**Lỗi 2: Chưa thiết lập thông tin đăng nhập**
```python
# LỖI: Tạo MT5Account mà không có thông tin đăng nhập
account = MT5Account(id_=uuid4())  # Chưa có user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Cách khắc phục:** Luôn dùng create() kèm thông tin đăng nhập
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Lỗi 3: Không xử lý lỗi kết nối**

```python
# Không xử lý lỗi
await sugar.quick_connect("FxPro-MT5 Demo")
# Nếu thất bại, chương trình sẽ dừng đột ngột
```

**Cách khắc phục:** Bọc lời gọi trong try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Đã kết nối")
except Exception as e:
    print(f"Kết nối thất bại: {e}")
    # Xử lý lỗi an toàn
```

---

## Mẹo hữu ích

**Mẹo 1: Lưu tên cluster trong config**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Mẹo 2: Xác minh kết nối sau khi kết nối**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Xác minh cả kênh lẫn máy chủ
assert sugar.is_connected(), "Kênh chưa kết nối"
assert await sugar.ping(), "Máy chủ không phản hồi"

print("Kết nối đầy đủ và đã được xác minh")
```

**Mẹo 3: Chuyển giữa demo và live**
```python
# Kết nối đến demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Đang giao dịch trên DEMO")

# Sau đó có thể chuyển sang live (nếu dùng tài khoản khác)
# Lưu ý: cần tạo MT5Account mới với thông tin đăng nhập live
# quick_connect() dùng thông tin đăng nhập hiện có
```

**Mẹo 4: Dùng context để tự dọn dẹp**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Thực hiện các thao tác giao dịch
        balance = await sugar.get_balance()
        print(f"Số dư: ${balance}")

    finally:
        # Dọn dẹp nếu cần
        print("Phiên đã kết thúc")
```

---

## 📚 Xem thêm

- [is_connected](is_connected.md) - Kiểm tra trạng thái kết nối
- [ping](ping.md) - Kiểm tra khả năng phản hồi của máy chủ
