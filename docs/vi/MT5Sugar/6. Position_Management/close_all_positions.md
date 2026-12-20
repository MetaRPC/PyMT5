# Đóng tất cả vị thế (`close_all_positions`)

> **Sugar method:** Đóng tất cả vị thế đang mở, có thể lọc theo symbol.

**Thông tin API:**

* **Phương thức:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **Giá trị trả về:** Số vị thế đã đóng (`int`)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Nếu được chỉ định, chỉ đóng các vị thế của symbol này |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `int` | Số vị thế đã đóng thành công |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy tất cả vị thế đang mở từ terminal
- Đóng lần lượt từng vị thế
- Có thể lọc theo symbol
- Tiếp tục đóng ngay cả khi một số vị thế đóng thất bại

**Cách hoạt động chính:**

- Trả về số vị thế đóng thành công
- Lọc theo symbol nếu có chỉ định
- Tiếp tục khi từng vị thế riêng lẻ đóng thất bại (error được ghi log)
- Xử lý an toàn khi danh sách vị thế rỗng (trả về 0)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.close_all_positions()
    ↓ fetches all positions
MT5Service.get_opened_orders()
    ↓ iterates and closes each
MT5Sugar.close_position() (for each)
    ↓ calls
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders() để lấy tất cả vị thế
2. Sugar duyệt danh sách position_infos
3. Nếu có bộ lọc symbol, bỏ qua các vị thế không khớp
4. Với mỗi vị thế, method gọi close_position() ở bên trong
5. Đếm số lần đóng thành công (close_position trả về True)
6. Tiếp tục ngay cả khi một vị thế riêng lẻ đóng thất bại (ghi log error)
7. Trả về tổng số vị thế đóng thành công

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1165`
- Service: `src/pymt5/mt5_service.py:742`
- Internal close: `src/pymt5/mt5_sugar.py:1141`

---

## Khi nào nên dùng

**Dùng `close_all_positions()` khi:**

- Cần đóng dọn vị thế vào cuối ngày/phiên giao dịch
- Cần thoát khẩn cấp khỏi tất cả vị thế
- Cần reset hoặc khởi động lại strategy
- Cần quản lý rủi ro trên toàn tài khoản

**Không nên dùng khi:**

- Muốn đóng một vị thế cụ thể (dùng `close_position()`)
- Cần đóng một phần vị thế (dùng `close_position_partial()`)
- Muốn giữ lại một số vị thế đang mở

---

## 🔗 Ví dụ

### Ví dụ 1: Đóng tất cả vị thế (không lọc)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở một số vị thế
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"Đã mở các vị thế: #{ticket1}, #{ticket2}, #{ticket3}")

    # Đóng tất cả vị thế
    closed_count = await sugar.close_all_positions()

    print(f"Đã đóng {closed_count} vị thế")

# Kết quả:
# Đã mở các vị thế: #123456, #123457, #123458
# Đã đóng 3 vị thế
```

### Ví dụ 2: Đóng vị thế của một symbol cụ thể

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế trên các symbol khác nhau
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # Chỉ đóng các vị thế EURUSD
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"Đã đóng {eurusd_closed} vị thế EURUSD")
    print("Vị thế GBPUSD vẫn đang mở")

# Kết quả:
# Đã đóng 2 vị thế EURUSD
# Vị thế GBPUSD vẫn đang mở
```

### Ví dụ 3: Đóng dọn vị thế cuối ngày

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Logic giao dịch trong ngày...
    # (mở vị thế, theo dõi, v.v.)

    # Đến 5 giờ chiều, đóng tất cả vị thế
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("Cuối ngày - đang đóng tất cả vị thế")

            closed_count = await sugar.close_all_positions()
            print(f"Đã đóng {closed_count} vị thế")

            # Hiển thị số dư cuối ngày
            balance = await sugar.get_balance()
            print(f"Số dư cuối ngày: ${balance}")

            break

        await asyncio.sleep(60)  # Kiểm tra mỗi phút
```

---

## Lỗi thường gặp

**Lỗi 1: Nghĩ rằng tất cả vị thế đều sẽ đóng**
```python
# Một số vị thế có thể đóng thất bại
closed = await sugar.close_all_positions()

# Nếu có 5 vị thế, số đã đóng có thể chỉ là 4 hoặc 3
# (một số vị thế có thể đóng thất bại do điều kiện thị trường, v.v.)
```

**Cách xử lý:** Kiểm tra giá trị trả về và xác minh lại
```python
# Lấy số lượng trước khi đóng
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# Đóng tất cả
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"Cảnh báo: Chỉ đóng được {closed_count}/{initial_count} vị thế")
    # Thử lại hoặc tìm hiểu nguyên nhân
```

**Lỗi 2: Nhầm việc đóng vị thế với xử lý pending order**
```python
# close_all_positions() chỉ đóng POSITION, không đóng PENDING ORDER
await sugar.buy_limit(price=1.0840)  # Pending order
await sugar.buy_market()              # Mở position

closed = await sugar.close_all_positions()  # Only closes position
# Pending order vẫn còn hiệu lực!
```

**Cách xử lý:** Hủy pending order riêng
```python
# Đóng các vị thế
await sugar.close_all_positions()

# Lưu ý: close_all_positions() chỉ đóng các vị thế đang mở; pending order
# không bị ảnh hưởng và phải được hủy ở tầng service/account.
```

**Lỗi 3: Không xử lý trường hợp một phần thao tác thất bại**
```python
# Nếu 1 trong 5 vị thế đóng thất bại, bạn có thể không nhận ra
closed = await sugar.close_all_positions()
# Method tiếp tục mà không dừng, và trả về 4 thay vì 5
```

**Cách xử lý:** Ghi log và kiểm tra
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"Đóng thất bại {initial - closed} vị thế")

    # Kiểm tra những vị thế còn lại
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"Vị thế #{pos.ticket} vẫn đang mở")
```

---

## Mẹo hữu ích

**Mẹo 1: Xem tổng lợi nhuận trước khi đóng**
```python
# Kiểm tra tổng lãi/lỗ trước khi đóng tất cả
total_profit = await sugar.get_floating_profit()

print(f"Tổng P&L: ${total_profit:.2f}")

# Đóng tất cả vị thế
closed = await sugar.close_all_positions()

print(f"Đã đóng {closed} vị thế với P&L ${total_profit:.2f}")
```

**Mẹo 2: Đóng lần lượt theo từng symbol**
```python
# Đóng theo từng symbol để dễ kiểm soát hơn
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: đã đóng {count} vị thế")
    total_closed += count

print(f"Tổng số đã đóng: {total_closed}")
```

**Mẹo 3: Thử lại nếu thao tác chỉ thành công một phần**
```python
# Thử đóng lại các vị thế còn lại
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("Đã đóng tất cả vị thế")
        break

    print(f"Lần thử {attempt + 1}: đang đóng {remaining} vị thế")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("Đã đóng tất cả vị thế")
        break

    await asyncio.sleep(2)  # Chờ trước khi thử lại
```

---

## 📚 Xem thêm

- [close_position](close_position.md) - Đóng vị thế cụ thể theo ticket
- [close_position_partial](close_position_partial.md) - Đóng một phần vị thế
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Lấy tổng lợi nhuận chưa thực hiện
