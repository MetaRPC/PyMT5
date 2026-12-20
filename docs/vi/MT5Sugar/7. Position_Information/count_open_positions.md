# Đếm số vị thế đang mở (`count_open_positions`)

> **Sugar method:** Trả về số vị thế đang mở, có thể lọc theo symbol.

**Thông tin API:**

* **Phương thức:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Giá trị trả về:** Số vị thế dưới dạng số nguyên
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Lọc theo symbol (`None` = đếm tất cả) |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `int` | Số vị thế đang mở (0 nếu không có vị thế nào) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Đếm số vị thế đang mở
- Có thể lọc theo symbol
- Trả về số lượng dưới dạng số nguyên
- Trả về 0 nếu không có vị thế nào

**Cách hoạt động chính:**

- Không truyền symbol: đếm TẤT CẢ vị thế
- Có truyền symbol: chỉ đếm vị thế của symbol đó
- So khớp symbol có phân biệt chữ hoa chữ thường
- Luôn trả về số nguyên (không bao giờ trả về None)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.count_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ counts len(position_infos)
    ↓ or sum(1 for pos if pos.symbol == symbol)
    ↓ returns count
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders()
2. Nếu không có symbol: trả về len(position_infos)
3. Nếu có symbol: đếm các vị thế khớp
4. Trả về số lượng dưới dạng số nguyên

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1368`
- Service: `src/pymt5/mt5_service.py:742`

---

## Khi nào nên dùng

**Dùng `count_open_positions()` khi:**

- Cần biết số lượng vị thế
- Cần giới hạn số vị thế tối đa
- Cần theo dõi số lượng vị thế
- Cần thống kê và lập báo cáo

**Không nên dùng khi:**

- Chỉ cần kiểm tra có vị thế hay không (dùng `has_open_position()`)
- Cần thông tin chi tiết về vị thế (dùng `get_open_positions()`)
- Cần lấy một vị thế cụ thể (dùng `get_position_by_ticket()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Đếm vị thế cơ bản

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Đếm tất cả vị thế
    total = await sugar.count_open_positions()
    print(f"Tổng số vị thế đang mở: {total}")

    # Đếm theo symbol
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### Ví dụ 2: Giới hạn số vị thế tối đa

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Kiểm tra trước khi mở vị thế
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Đã mở vị thế #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"Đã đạt số vị thế tối đa ({max_positions})")
```

### Ví dụ 3: Đặt giới hạn riêng cho từng symbol

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Đếm các vị thế EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Đã mở vị thế {symbol} ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Đã đạt số vị thế {symbol} tối đa")
```

---

## Lỗi thường gặp

**Lỗi 1: Symbol phân biệt chữ hoa chữ thường**
```python
# LỖI: Chữ hoa/chữ thường trong symbol có ý nghĩa
count = await sugar.count_open_positions("eurusd")
# Trả về 0 nếu các vị thế dùng "EURUSD"
```

**Cách xử lý:** Dùng symbol viết hoa
```python
count = await sugar.count_open_positions("EURUSD")
```

**Lỗi 2: Mong đợi None thay vì 0**
```python
# count_open_positions trả về 0, không phải None
count = await sugar.count_open_positions()

if count:  # This works (0 is falsy)
    print("Có vị thế")
```

**Cách xử lý:** So sánh rõ ràng hoặc kiểm tra giá trị đúng/sai
```python
# Cả hai cách đều dùng được
if count > 0:
    print("Có vị thế")

if count:
    print("Có vị thế")
```

**Lỗi 3: Không lưu tạm số lượng đã đếm**
```python
# Kém hiệu quả: đếm lặp lại trong vòng lặp
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Mỗi vòng lặp đều lấy lại toàn bộ vị thế
        pass
```

**Cách xử lý:** Lưu tạm kết quả nếu cần kiểm tra nhiều lần
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Dùng giá trị đã lưu
        pass
```

---

## Mẹo hữu ích

**Mẹo 1: Kiểm tra số vị thế còn có thể mở**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Lấy số vị thế còn có thể mở."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Cách dùng
remaining = await get_remaining_capacity(sugar)
print(f"Có thể mở thêm {remaining} vị thế")
```

**Mẹo 2: Phân tích phân bố vị thế theo symbol**
```python
# Phân tích phân bố vị thế giữa các symbol
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} positions")
```

**Mẹo 3: Chờ đến khi số lượng đạt mục tiêu**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Chờ đến khi số lượng vị thế đạt mức mong đợi."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"Đã đạt {current} vị thế")
            break

        print(f"Đang chờ... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Xem thêm

- [has_open_position](has_open_position.md) - Kiểm tra có vị thế hay không
- [get_open_positions](get_open_positions.md) - Lấy tất cả vị thế
- [get_positions_by_symbol](get_positions_by_symbol.md) - Lấy vị thế theo symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Đóng tất cả vị thế
