# Đóng toàn bộ vị thế (`close_position`)

> **Sugar method:** Đóng vị thế đang mở theo ticket chỉ trong một lần gọi.

**Thông tin API:**

* **Phương thức:** `sugar.close_position(ticket: int)`
* **Giá trị trả về:** `True` nếu đóng thành công, nếu không thì `False`
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Có | - | Ticket của vị thế cần đóng |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `bool` | `True` nếu vị thế đã đóng (return_code == 10009), nếu không thì `False` |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Đóng toàn bộ vị thế theo ticket
- Tự động tạo market order ngược chiều (BUY→SELL, SELL→BUY)
- Trả về trạng thái thành công dạng boolean
- Kiểm tra mã trả về từ terminal

**Cách hoạt động chính:**

- Vị thế BUY được đóng bằng SELL tại giá BID
- Vị thế SELL được đóng bằng BUY tại giá ASK
- Trả về False nếu đóng thất bại (không phát sinh exception)
- Vị thế được xóa khỏi terminal khi đóng thành công

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar tạo OrderCloseRequest kèm ticket
2. Sugar gọi Service.close_order()
3. Service chuyển tiếp yêu cầu đến Account.order_close()
4. Account gửi request gRPC đến terminal
5. Terminal tạo market order ngược chiều để đóng vị thế
6. Sugar kiểm tra return_code == 10009 (TRADE_RETCODE_DONE)
7. Trả về True nếu thành công, False nếu thất bại

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Khi nào nên dùng

**Dùng `close_position()` khi:**

- Cần thoát hoàn toàn khỏi một vị thế
- Muốn chốt lời hoặc cắt lỗ thủ công
- Cần đóng vị thế khẩn cấp
- Cần dọn dẹp vị thế vào cuối phiên giao dịch

**Không nên dùng khi:**

- Muốn đóng một phần vị thế (dùng `close_position_partial()`)
- Muốn đóng tất cả vị thế (dùng `close_all_positions()`)
- Vị thế đã được đóng

---

## 🔗 Ví dụ

### Ví dụ 1: Đóng vị thế cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Đã mở vị thế: #{ticket}")

    # Đóng vị thế
    success = await sugar.close_position(ticket)

    if success:
        print(f"Đã đóng vị thế #{ticket} thành công")
    else:
        print(f"Đóng vị thế #{ticket} thất bại")
```

### Ví dụ 2: Đóng vị thế sau khi kiểm tra lợi nhuận

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế
    ticket = await sugar.buy_market(volume=0.1)

    # Theo dõi lợi nhuận
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Lợi nhuận hiện tại: ${profit:.2f}")

        # Đóng vị thế nếu lợi nhuận >= $50 hoặc thua lỗ >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Đã đóng vị thế với mức P&L ${profit:.2f}")
                break
            else:
                print("Đóng thất bại, đang thử lại...")

        await asyncio.sleep(5)
```

### Ví dụ 3: Đóng nhiều vị thế

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở nhiều vị thế
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Vị thế {i+1}: #{ticket}")

    # Đóng từng vị thế
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Đã đóng #{ticket}")
        else:
            print(f"Đóng thất bại #{ticket}")
```

---

## Lỗi thường gặp

**Lỗi 1: Không kiểm tra giá trị trả về**
```python
# KHÔNG NÊN: Mặc định rằng thao tác đóng luôn thành công
await sugar.close_position(ticket)
# Nếu đóng thất bại, vị thế có thể vẫn đang mở!
```

**Cách xử lý:** Luôn kiểm tra giá trị trả về
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Đóng vị thế {ticket} thất bại")
    # Xử lý lỗi (thử lại, gửi cảnh báo, v.v.)
```

**Lỗi 2: Thử đóng một vị thế đã được đóng**
```python
# Đóng vị thế
await sugar.close_position(ticket)

# LỖI: Thử đóng lại lần nữa
await sugar.close_position(ticket)  # Trả về False
```

**Cách xử lý:** Theo dõi các vị thế đã đóng
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Sau đó: kiểm tra trước khi đóng
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Lỗi 3: Bỏ qua điều kiện thị trường
```python
# Thị trường đóng cửa vào cuối tuần
success = await sugar.close_position(ticket)  # Trả về False
```

**Cách xử lý:** Kiểm tra giờ giao dịch hoặc xử lý tình huống phù hợp
```python
success = await sugar.close_position(ticket)

if not success:
    # Có thể thị trường đóng cửa, kết nối gặp sự cố, v.v.
    print("Đóng thất bại - hãy kiểm tra trạng thái thị trường")
```

---

## Mẹo hữu ích

**Mẹo 1: Dùng try-except để tăng độ tin cậy**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Đã đóng vị thế")
    else:
        print("Thao tác đóng trả về False")

except Exception as e:
    print(f"Exception khi đóng vị thế: {e}")
```

**Mẹo 2: Kết hợp kiểm tra lợi nhuận của vị thế**
```python
# Lấy mức lợi nhuận cuối cùng trước khi đóng
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Đã đóng với lợi nhuận: ${profit:.2f}")
```

**Mẹo 3: Đóng vị thế theo magic number**
```python
# Lấy tất cả vị thế
positions_data = await sugar._service.get_opened_orders()

# Chỉ đóng các vị thế có magic cụ thể
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Đã đóng vị thế magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 Xem thêm

- [close_all_positions](close_all_positions.md) - Đóng tất cả vị thế đang mở
- [close_position_partial](close_position_partial.md) - Đóng một phần vị thế
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Mở vị thế BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Mở vị thế SELL
