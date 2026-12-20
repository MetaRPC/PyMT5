# Lấy vị thế theo ticket (`get_position_by_ticket`)

> **Sugar method:** Trả về vị thế cụ thể theo ticket.

**Thông tin API:**

* **Phương thức:** `sugar.get_position_by_ticket(ticket)`
* **Giá trị trả về:** Object vị thế hoặc `None` nếu không tìm thấy
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Có | - | Ticket của vị thế cần tìm |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `PositionInfo \| None` | Object vị thế nếu tìm thấy, `None` nếu không tìm thấy |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Tìm vị thế theo ticket cụ thể
- Trả về đầy đủ thông tin vị thế nếu tìm thấy
- Trả về `None` nếu không tìm thấy vị thế
- Tìm trong tất cả vị thế đang mở

**Cách hoạt động chính:**

- Trả về None (không phát sinh exception) nếu không tìm thấy
- Chỉ tìm trong các vị thế đang mở (không tìm vị thế đã đóng)
- Trả về kết quả khớp đầu tiên (ticket là duy nhất)
- Trả về object vị thế đầy đủ mọi field

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders()
2. Sugar duyệt danh sách position_infos
3. So sánh từng pos.ticket với ticket cần tìm
4. Trả về object vị thế nếu khớp
5. Trả về None nếu không tìm thấy kết quả khớp

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Khi nào nên dùng

**Dùng `get_position_by_ticket()` khi:**

- Cần thông tin chi tiết của một vị thế cụ thể
- Có ticket từ thao tác trước đó
- Cần kiểm tra một vị thế cụ thể còn mở hay không
- Cần theo dõi một giao dịch cụ thể

**Không nên dùng khi:**

- Cần tất cả vị thế (dùng `get_open_positions()`)
- Chỉ cần kiểm tra có vị thế hay không (dùng `has_open_position()`)
- Cần lấy vị thế theo symbol (dùng `get_positions_by_symbol()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Kiểm tra trạng thái vị thế

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Mở vị thế
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Đã mở vị thế #{ticket}")

    # Sau đó lấy thông tin chi tiết vị thế
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print("Đã tìm thấy vị thế:")
        print(f"  Symbol: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Lợi nhuận: ${position.profit:.2f}")
    else:
        print(f"Không tìm thấy vị thế #{ticket} (có thể đã đóng?)")
```

### Ví dụ 2: Theo dõi vị thế đến khi đạt mục tiêu

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Mở vị thế
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Theo dõi vị thế #{ticket} đến khi lợi nhuận đạt ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Vị thế đã đóng (chạm SL/TP hoặc được đóng thủ công)")
            break

        print(f"Lợi nhuận hiện tại: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Đã đạt mục tiêu, đang đóng vị thế")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Ví dụ 3: Xác minh nhiều vị thế

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Mở một số vị thế
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Sau đó xác minh vị thế nào vẫn còn mở
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Vẫn đang mở: {len(still_open)}")
    print(f"Đã đóng: {len(closed)}")
```

---

## Lỗi thường gặp

**Lỗi 1: Không kiểm tra None**
```python
# LỖI: Phát sinh lỗi nếu vị thế đã đóng
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError if None
```

**Cách xử lý:** Luôn kiểm tra None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Không tìm thấy vị thế")
```

**Lỗi 2: Dùng sai ticket**
```python
# Ticket trả về khi đặt order (pending order)
order_ticket = await sugar.buy_limit(price=1.0840)

# LỖI: Ticket của pending order khác ticket của vị thế
position = await sugar.get_position_by_ticket(order_ticket)
# Trả về None cho đến khi order được khớp
```

**Cách xử lý:** Phân biệt ticket của order với ticket của vị thế
```python
# Khi limit order được khớp, nó trở thành vị thế và giữ NGUYÊN ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Chờ order được khớp...
# Sau đó order trở thành vị thế
position = await sugar.get_position_by_ticket(order_ticket)
```

**Lỗi 3: Gọi lặp lại liên tục trong vòng lặp ngắn**
```python
# Kém hiệu quả: liên tục lấy lại tất cả vị thế
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Mỗi vòng lặp đều lấy lại TẤT CẢ vị thế
    await asyncio.sleep(0.1)  # 10 times per second!
```

**Cách xử lý:** Dùng khoảng thời gian polling hợp lý
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Mỗi 5 giây một lần
```

---

## Mẹo hữu ích

**Mẹo 1: Lưu tạm dữ liệu vị thế**

```python
# Tránh tìm kiếm lặp lại
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Dùng dữ liệu đã lưu cho nhiều thao tác
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lot = ${profit:.2f}")
```

**Mẹo 2: Theo dõi vị thế qua nhiều thao tác**
```python
# Mở và theo dõi vị thế
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Sau một thời gian
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Giá đã dịch chuyển {pips_moved:.1f} pip so với giá vào lệnh")
```

**Mẹo 3: Kiểm tra nhiều ticket cùng lúc**

```python
async def check_tickets(sugar, tickets):
    """Kiểm tra nhiều ticket một cách hiệu quả."""
    # Chỉ lấy danh sách vị thế một lần
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Lọc trong bộ nhớ
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Cách dùng
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Tìm thấy {len(positions)}/{len(tickets)} vị thế")
```

---

## 📚 Xem thêm

- [get_open_positions](get_open_positions.md) - Lấy tất cả vị thế
- [get_positions_by_symbol](get_positions_by_symbol.md) - Lọc theo symbol
- [has_open_position](has_open_position.md) - Kiểm tra có vị thế hay không
- [close_position](../6.%20Position_Management/close_position.md) - Đóng vị thế
