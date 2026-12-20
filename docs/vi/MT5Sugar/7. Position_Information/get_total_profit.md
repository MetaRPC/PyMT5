# Lấy tổng lợi nhuận thả nổi (`get_total_profit`)

> **Sugar method:** Trả về tổng lãi/lỗ chưa thực hiện của tất cả vị thế đang mở.

**Thông tin API:**

* **Phương thức:** `sugar.get_total_profit()`
* **Giá trị trả về:** Tổng P&L thả nổi dưới dạng float
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Tham số đầu vào

Không có

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `float` | Tổng lãi/lỗ thả nổi theo tiền tệ tài khoản (số dương = lãi, số âm = lỗ) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Cộng lãi/lỗ của tất cả vị thế đang mở
- Trả về tổng P&L chưa thực hiện
- Trả về 0.0 nếu không có vị thế
- Tính theo tiền tệ tài khoản (USD, EUR, v.v.)

**Cách hoạt động chính:**

- Bao gồm TẤT CẢ vị thế đang mở
- Giá trị dương = tổng lãi
- Giá trị âm = tổng lỗ
- Trả về 0.0 nếu không có vị thế (không phải None)
- Chỉ tính P&L thả nổi (chưa thực hiện)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders()
2. Sugar duyệt position_infos
3. Cộng pos.profit của từng vị thế
4. Trả về tổng

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Khi nào nên dùng

**Dùng `get_total_profit()` khi:**

- Theo dõi kết quả tổng thể của tài khoản
- Quản lý rủi ro (đóng tất cả nếu khoản lỗ quá lớn)
- Theo dõi lãi/lỗ hằng ngày
- Đặt giới hạn P&L cho toàn tài khoản

**Không nên dùng khi:**

- Cần lợi nhuận của symbol cụ thể (dùng `get_profit_by_symbol()`)
- Cần lợi nhuận đã thực hiện (dùng các method lịch sử)
- Cần property floating profit (dùng `get_floating_profit()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Kiểm tra P&L cơ bản

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy tổng lợi nhuận
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Tổng lãi: ${total:.2f}")
    elif total < 0:
        print(f"Tổng lỗ: ${abs(total):.2f}")
    else:
        print("Hòa vốn hoặc không có vị thế")
```

### Ví dụ 2: Dừng lỗ tất cả vị thế

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Đóng tất cả nếu khoản lỗ vượt quá $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L hiện tại: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Đã chạm mức lỗ tối đa (${total_profit:.2f}), đang đóng tất cả vị thế")
            closed = await sugar.close_all_positions()
            print(f"Đã đóng {closed} vị thế")
            break

        await asyncio.sleep(5)
```

### Ví dụ 3: Mục tiêu lợi nhuận

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Mở nhiều vị thế
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Đang theo dõi để đạt tổng lợi nhuận ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Đã đạt mục tiêu: ${total:.2f}")

            # Đóng tất cả để chốt lợi nhuận
            await sugar.close_all_positions()
            break

        print(f"Hiện tại: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Lỗi thường gặp

**Lỗi 1: Nhầm với property floating_profit**
```python
# Cả hai đều thực hiện cùng chức năng nhưng cú pháp khác nhau
total1 = await sugar.get_total_profit()      # Method
total2 = await sugar.get_floating_profit()   # Also method (Account_Properties)

# Dùng get_floating_profit() trong nhóm Account_Properties
```

**Lỗi 2: Mong đợi None thay vì 0**
```python
# Trả về 0.0 nếu không có vị thế, không phải None
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, but valid
    print("Có lãi/lỗ")
```

**Cách xử lý:** So sánh rõ ràng
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Không có P&L hoặc không có vị thế")
```

**Lỗi 3: Dùng method này để lấy lợi nhuận đã thực hiện**
```python
# LỖI: get_total_profit() chỉ tính các vị thế ĐANG MỞ
# Không bao gồm lợi nhuận từ các vị thế đã đóng
profit = await sugar.get_total_profit()
# Đây chỉ là lợi nhuận thả nổi (chưa thực hiện)
```

**Cách xử lý:** Dùng các method lịch sử để lấy lợi nhuận đã thực hiện
```python
# Lợi nhuận thả nổi (vị thế đang mở)
floating = await sugar.get_total_profit()

# Lợi nhuận đã thực hiện (đã đóng hôm nay)
# realized = await sugar.get_profit_today()

print(f"Thả nổi: ${floating:.2f}")
# print(f"Đã thực hiện: ${realized:.2f}")
```

---

## Mẹo hữu ích

**Mẹo 1: Tính tỷ lệ phần trăm lợi nhuận**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L thả nổi: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Mẹo 2: So sánh với margin đã sử dụng**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Lợi nhuận trên margin: {return_on_margin:+.2f}%")
```

**Mẹo 3: Ghi log thay đổi lợi nhuận**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Ghi log nếu mức thay đổi >= $1
            print(f"P&L đã thay đổi: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Xem thêm

- [get_profit_by_symbol](get_profit_by_symbol.md) - Lợi nhuận của symbol cụ thể
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Tương tự get_total_profit
- [get_open_positions](get_open_positions.md) - Lấy tất cả vị thế
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Đóng tất cả vị thế
