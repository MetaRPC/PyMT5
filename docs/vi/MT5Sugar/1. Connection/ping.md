# Ping máy chủ MT5 (`ping`)

> **Phương thức Sugar:** Kiểm tra khả năng phản hồi của máy chủ bằng một request nhẹ.

**Thông tin API:**

* **Phương thức:** `sugar.ping(timeout: float = 5.0)`
* **Giá trị trả về:** `True` nếu máy chủ phản hồi, ngược lại là `False`
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký phương thức

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | Không | `5.0` | thời gian chờ tính bằng giây cho lần ping |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `bool` | `True` nếu máy chủ phản hồi trước khi hết thời gian chờ, ngược lại là `False` |

---

## 🏛️ Nội dung chính

**Chức năng:**

- Gửi request nhẹ đến máy chủ MT5
- Chờ phản hồi trước khi hết thời gian chờ
- Kiểm tra tình trạng thực tế của máy chủ (không chỉ trạng thái kênh)
- Trả về False nếu hết thời gian chờ hoặc xảy ra lỗi

**Đặc điểm chính:**

- Dùng get_symbols_total() làm request ping
- thời gian chờ mặc định là 5 giây
- Bắt TimeoutError và mọi exception
- Không thay đổi trạng thái nào

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.ping()
    ↓ được giới hạn bởi `asyncio.timeout`
MT5Service.get_symbols_total(selected_only=True)
    ↓ gọi
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar bọc request trong context `asyncio.timeout`
2. Gọi Service.get_symbols_total() với selected_only=True
3. Service chuyển tiếp đến Account.symbols_total()
4. Account gửi request gRPC đến terminal
5. Nếu nhận được phản hồi trước khi hết thời gian chờ, trả về True
6. Nếu hết thời gian chờ hoặc xảy ra exception, trả về False

**File liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Khi nào nên dùng

**Dùng `ping()` khi:**

- Cần kiểm tra máy chủ có thực sự phản hồi hay không
- Xác thực kết nối sau thời gian chờ
- Thực hiện kiểm tra tình trạng trong hệ thống giám sát
- Trước thao tác quan trọng

**Không nên dùng khi:**

- Chỉ cần biết trạng thái kênh (dùng `is_connected()`)
- Đang thực hiện thao tác thực tế (không cần ping trước)
- Cần kiểm tra với tần suất cao (tốn tài nguyên không cần thiết)

---

## 🔗 Ví dụ

### Ví dụ 1: Ping máy chủ cơ bản

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping máy chủ
    responsive = await sugar.ping()

    if responsive:
        print("Máy chủ đang phản hồi")
    else:
        print("Máy chủ không phản hồi")

# Kết quả:
# Máy chủ đang phản hồi
```

### Ví dụ 2: Ping với thời gian chờ tùy chỉnh

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping nhanh với timeout 2 giây
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Máy chủ phản hồi trong vòng 2 giây")
    else:
        print("Máy chủ phản hồi chậm hoặc không phản hồi")
```

### Ví dụ 3: Theo dõi tình trạng kết nối

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Kiểm tra cả kênh lẫn máy chủ
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Tình trạng: TỐT")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Tình trạng: LỖI ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Đang kết nối lại...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Lỗi thường gặp

**Lỗi 1: Ping trước mọi thao tác**
```python
# KHÔNG NÊN: ping trước mỗi thao tác
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Tốn tài nguyên không cần thiết!
```

**Cách khắc phục:** Ping định kỳ, không ping trước từng thao tác
```python
# Ping một lần lúc bắt đầu
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Sau đó thực hiện thao tác mà không ping lại
for _ in range(100):
    balance = await sugar.get_balance()
```

**Lỗi 2: thời gian chờ quá ngắn**
```python
# LỖI: timeout 0.1 giây quá ngắn
responsive = await sugar.ping(timeout=0.1)
# Có thể thất bại dù kết nối vẫn tốt
```

**Cách khắc phục:** Dùng thời gian chờ hợp lý (2–5 giây)
```python
# Dành đủ thời gian cho request đi-về qua mạng
responsive = await sugar.ping(timeout=3.0)
```

**Lỗi 3: Không xử lý kết quả False**
```python
# Không xử lý khi ping thất bại
if not await sugar.ping():
    pass  # Tiếp theo cần làm gì?
```

**Cách khắc phục:** Triển khai logic khôi phục
```python
if not await sugar.ping():
    print("Ping thất bại — đang thử kết nối lại")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Kết nối lại thất bại: {e}")
```

---

## Mẹo hữu ích

**Mẹo 1: Kết hợp với is_connected để kiểm tra đầy đủ**

```python
# Kiểm tra kết nối đầy đủ
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Kiểm tra kênh nhanh
    server_ok = await sugar.ping()     # Kiểm tra máy chủ thực tế

    return channel_ok and server_ok

# Dùng trước thao tác quan trọng
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Mẹo 2: Tăng thời gian chờ theo từng bước**
```python
# Thử ping nhanh trước, sau đó tăng thời gian chờ
async def smart_ping(sugar):
    # Thử nhanh (1 giây)
    if await sugar.ping(timeout=1.0):
        return True

    # Thử lại với thời gian dài hơn (5 giây)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Mẹo 3: Ghi log độ trễ ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # mili giây

    if responsive:
        print(f"Độ trễ ping: {latency:.1f}ms")
    else:
        print("Ping: hết thời gian chờ")

    return responsive
```

---

## 📚 Xem thêm

- [is_connected](is_connected.md) - Kiểm tra trạng thái kênh
- [quick_connect](quick_connect.md) - Kết nối đến cluster MT5
