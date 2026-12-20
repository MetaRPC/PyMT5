# Kiểm tra trạng thái kết nối (`is_connected`)

> **Phương thức Sugar:** Kiểm tra kết nối gRPC đến máy chủ MT5 có đang hoạt động hay không.

**Thông tin API:**

* **Phương thức:** `sugar.is_connected()`
* **Giá trị trả về:** `True` nếu đã kết nối, ngược lại là `False`
* **Cấp API:** Cao (MT5Sugar)
* **Loại:** phương thức đồng bộ (không dùng async/await)

---

## Chữ ký phương thức

```python
def is_connected(self) -> bool
```

---

## 🔽 Tham số đầu vào

None

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `bool` | `True` nếu kênh gRPC ở trạng thái READY hoặc IDLE, ngược lại là `False` |

---

## 🏛️ Nội dung chính

**Chức năng:**

- Kiểm tra trạng thái kết nối của kênh gRPC
- Trả về True nếu trạng thái là READY hoặc IDLE
- Trả về False nếu kênh không khả dụng hoặc đang ở trạng thái lỗi
- Không thử kết nối (kiểm tra không chặn)

**Đặc điểm chính:**

- phương thức đồng bộ (không cần await)
- Có thể gọi an toàn bất cứ lúc nào (có xử lý exception)
- Không thay đổi trạng thái kết nối
- Trả về False khi xảy ra bất kỳ exception nào

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.is_connected()
    ↓ truy cập
MT5Service.get_account()
    ↓ kiểm tra trạng thái kênh
grpc.Channel.get_state(try_to_connect=False)
    ↓ trả về
ChannelConnectivity enum (READY/IDLE/...)
```

**Chuỗi lời gọi:**

1. Sugar truy cập MT5Account bên dưới thông qua service
2. Kiểm tra tài khoản có thuộc tính channel hay không
3. Gọi channel.get_state() với try_to_connect=False
4. So sánh trạng thái với READY hoặc IDLE
5. Trả về True nếu đã kết nối, ngược lại trả về False
6. Bắt mọi exception và trả về False

**File liên quan:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Khi nào nên dùng

**Dùng `is_connected()` khi:**

- Cần kiểm tra kết nối trước khi thực hiện thao tác
- Triển khai giám sát tình trạng kết nối
- Xác thực trạng thái trước thao tác quan trọng
- Xây dựng logic thử kết nối lại

**Không nên dùng khi:**

- Muốn ping máy chủ (dùng `ping()`)
- Cần kiểm tra máy chủ có thực sự phản hồi hay không
- Muốn thiết lập kết nối (dùng `quick_connect()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Kiểm tra kết nối cơ bản

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Tạo instance MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Kiểm tra kết nối (không cần await vì đây là method đồng bộ)
if sugar.is_connected():
    print("Đã kết nối đến máy chủ MT5")
else:
    print("Chưa kết nối")

# Kết quả:
# Đã kết nối đến máy chủ MT5
```

### Ví dụ 2: Thao tác có điều kiện

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Kết nối trước
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kiểm tra trước khi thao tác
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Số dư: ${balance}")
    else:
        print("Không thể lấy balance vì chưa kết nối")
```

### Ví dụ 3: Vòng lặp theo dõi kết nối

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Theo dõi kết nối mỗi 10 giây
    while True:
        if sugar.is_connected():
            print("Kết nối ổn định")
        else:
            print("Mất kết nối — đang kết nối lại...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Lỗi thường gặp

**Lỗi 1: Nhầm với ping**
```python
# is_connected() chỉ kiểm tra trạng thái kênh, không kiểm tra tình trạng máy chủ
if sugar.is_connected():
    # Kênh đang mở nhưng máy chủ có thể không phản hồi
    pass
```

**Cách khắc phục:** Dùng ping() để kiểm tra tình trạng máy chủ thực tế
```python
# Kiểm tra trạng thái kênh
channel_ok = sugar.is_connected()

# Kiểm tra khả năng phản hồi của máy chủ
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Đã kết nối đầy đủ và máy chủ đang phản hồi")
```

**Lỗi 2: Dùng await (phương thức này là đồng bộ)**
```python
# LỖI: is_connected() không phải async
connected = await sugar.is_connected()  # SyntaxError
```

**Cách khắc phục:** Gọi mà không dùng await
```python
# Đúng: lời gọi đồng bộ
connected = sugar.is_connected()
```

**Lỗi 3: Cho rằng False đồng nghĩa với lỗi vĩnh viễn**
```python
if not sugar.is_connected():
    print("Kết nối đã mất vĩnh viễn")
    # Chưa chắc đúng — có thể kết nối vẫn đang khởi tạo
```

**Cách khắc phục:** Kết hợp với logic thử lại
```python
if not sugar.is_connected():
    print("Chưa kết nối — đang thử kết nối")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Mẹo hữu ích

**Mẹo 1: Kiểm tra nhanh trước khi chạy**
```python
# Kiểm tra trước thao tác quan trọng
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Tiếp tục thực hiện thao tác
balance = await sugar.get_balance()
```

**Mẹo 2: Dùng assertion để debug**
```python
# Đảm bảo đã kết nối khi chạy test
assert sugar.is_connected(), "Cần kết nối trước khi chạy test"

# Chạy các thao tác test
await sugar.buy_market(volume=0.01)
```

**Mẹo 3: Ghi log khi trạng thái kết nối thay đổi**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Đã khôi phục kết nối")
        else:
            print("Mất kết nối")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Xem thêm

- [ping](ping.md) - Kiểm tra khả năng phản hồi của máy chủ
- [quick_connect](quick_connect.md) - Kết nối đến cluster MT5
