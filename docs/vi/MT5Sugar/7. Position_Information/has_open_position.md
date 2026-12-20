# Kiểm tra có vị thế hay không (`has_open_position`)

> **Sugar method:** Kiểm tra nhanh có vị thế nào đang mở hay không, có thể lọc theo symbol.

**Thông tin API:**

* **Phương thức:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Giá trị trả về:** `True` nếu có vị thế, nếu không thì `False`
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Lọc theo symbol (`None` = kiểm tra mọi symbol) |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `bool` | `True` nếu có vị thế khớp bộ lọc, nếu không thì `False` |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Kiểm tra có vị thế nào đang mở hay không
- Có thể lọc theo symbol
- Trả về boolean (True/False)
- Kiểm tra hiệu quả mà không cần lấy thông tin chi tiết

**Cách hoạt động chính:**

- Không truyền symbol: kiểm tra BẤT KỲ vị thế nào đang mở
- Có truyền symbol: chỉ kiểm tra vị thế của symbol đó
- So khớp symbol có phân biệt chữ hoa chữ thường
- Trả về False nếu không có vị thế

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.has_open_position()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ checks len(position_infos) > 0
    ↓ or any(pos.symbol == symbol)
    ↓ returns boolean
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders()
2. Nếu không có symbol: kiểm tra độ dài position_infos có lớn hơn 0 hay không
3. Nếu có symbol: kiểm tra có vị thế nào khớp symbol hay không
4. Trả về True nếu tìm thấy, nếu không thì False

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1359`
- Service: `src/pymt5/mt5_service.py:742`

---

## Khi nào nên dùng

**Dùng `has_open_position()` khi:**

- Cần kiểm tra nhanh trước khi thực hiện thao tác
- Cần xác nhận không có vị thế trước khi hành động
- Cần rẽ nhánh logic dựa trên trạng thái vị thế
- Cần kiểm tra sơ bộ trước khi chạy

**Không nên dùng khi:**

- Cần số lượng vị thế (dùng `count_open_positions()`)
- Cần thông tin chi tiết vị thế (dùng `get_open_positions()`)
- Cần vị thế cụ thể (dùng `get_position_by_ticket()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Kiểm tra trước khi mở vị thế

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Chỉ mở nếu chưa có vị thế nào
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Đã mở vị thế #{ticket}")
    else:
        print("Đã có vị thế đang mở, bỏ qua")
```

### Ví dụ 2: Kiểm tra riêng theo symbol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kiểm tra symbol cụ thể
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Vị thế EURUSD: {'Có' if has_eurusd else 'Không'}")
    print(f"Vị thế GBPUSD: {'Có' if has_gbpusd else 'Không'}")

    # Chỉ mở nếu chưa có vị thế EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Ví dụ 3: Chờ đến khi tất cả vị thế đã đóng

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Đóng tất cả vị thế
    await sugar.close_all_positions()

    print("Đang chờ tất cả vị thế đóng...")

    # Chờ đến khi không còn vị thế nào
    while await sugar.has_open_position():
        print("Vẫn còn vị thế đang mở...")
        await asyncio.sleep(2)

    print("Đã đóng tất cả vị thế")
```

---

## Lỗi thường gặp

**Lỗi 1: Symbol phân biệt chữ hoa chữ thường**
```python
# LỖI: Chữ hoa/chữ thường trong symbol có ý nghĩa
has_pos = await sugar.has_open_position("eurusd")
# Trả về False nếu các vị thế dùng "EURUSD"
```

**Cách xử lý:** Dùng symbol viết hoa
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Lỗi 2: Nhầm với method đếm số lượng**
```python
# has_open_position trả về bool, không phải số lượng
if await sugar.has_open_position():
    # Không biết có BAO NHIÊU vị thế
    pass
```

**Cách xử lý:** Dùng method đếm nếu cần biết số lượng
```python
count = await sugar.count_open_positions()
print(f"Có {count} vị thế")
```

**Lỗi 3: Không dùng await (method async)**
```python
# LỖI: Quên dùng await
if sugar.has_open_position():  # Missing await
    pass
```

**Cách xử lý:** Luôn dùng await với method async
```python
if await sugar.has_open_position():
    pass
```

---

## Mẹo hữu ích

**Mẹo 1: Mẫu kiểm tra nhanh trước khi thao tác**
```python
# Mẫu thường dùng: kiểm tra trước khi hành động
if await sugar.has_open_position("EURUSD"):
    print("Đang có giao dịch EURUSD")
else:
    # Có thể mở vị thế mới
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Mẹo 2: Kiểm tra nhiều symbol**
```python
# Kiểm tra hiệu quả nhiều symbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: đang giao dịch")
    else:
        print(f"{symbol}: không có vị thế")
```

**Mẹo 3: Dùng làm assertion**
```python
# Đảm bảo không có vị thế trước khi kiểm tra
assert not await sugar.has_open_position(), "Must start with no positions"

# Chạy logic kiểm tra
ticket = await sugar.buy_market(volume=0.01)

# Xác minh vị thế đã được mở
assert await sugar.has_open_position(), "Position should be open"
```

---

## 📚 Xem thêm

- [count_open_positions](count_open_positions.md) - Lấy số lượng vị thế
- [get_open_positions](get_open_positions.md) - Lấy tất cả vị thế
- [get_positions_by_symbol](get_positions_by_symbol.md) - Lấy vị thế theo symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Đóng tất cả vị thế
