# Đóng một phần vị thế (`close_position_partial`)

> **Sugar method:** Đóng một phần vị thế theo volume được chỉ định.

**Thông tin API:**

* **Phương thức:** `sugar.close_position_partial(ticket, volume)`
* **Giá trị trả về:** `True` nếu đóng một phần thành công, nếu không thì `False`
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Có | - | Ticket của vị thế |
| `volume` | `float` | Có | - | Volume cần đóng (phải nhỏ hơn volume của vị thế) |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `bool` | `True` nếu đóng một phần thành công (return_code == 10009), nếu không thì `False` |

**Phát sinh:**

- `ValueError` nếu không tìm thấy vị thế
- `ValueError` nếu volume >= volume của vị thế

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Đóng volume được chỉ định của một vị thế đang mở
- Phần volume còn lại tiếp tục thuộc vị thế ban đầu
- Tạo market order ngược chiều với volume được chỉ định
- Ticket của vị thế ban đầu được giữ lại, nhưng volume giảm xuống

**Cách hoạt động chính:**

- Volume phải nhỏ hơn volume của vị thế
- Vị thế BUY: đóng bằng SELL tại giá BID
- Vị thế SELL: đóng bằng BUY tại giá ASK
- Vị thế còn lại giữ nguyên ticket
- Dùng mức slippage mặc định là 10 point

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.close_position_partial()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ validates volume < position.volume
    ↓ determines opposite order type
    ↓ fetches current price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest (opposite direction)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar lấy tất cả vị thế để tìm ticket tương ứng
2. Phát sinh ValueError nếu không tìm thấy vị thế
3. Kiểm tra volume < position.volume (phát sinh lỗi nếu volume >= position.volume)
4. Xác định loại order ngược chiều (BUY→SELL, SELL→BUY)
5. Lấy giá tick hiện tại (BID cho SELL, ASK cho BUY)
6. Tạo OrderSendRequest với thao tác ngược chiều và volume cần đóng một phần
7. Gửi order qua Service.place_order()
8. Trả về True nếu returned_code == 10009

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `close_position_partial()` khi:**

- Muốn chốt một phần lợi nhuận tại các mức mục tiêu
- Muốn giảm dần quy mô vị thế
- Muốn giảm mức độ rủi ro nhưng vẫn giữ vị thế mở
- Muốn triển khai chiến lược thoát lệnh theo từng nấc

**Không nên dùng khi:**

- Muốn đóng toàn bộ vị thế (dùng `close_position()`)
- Volume bằng hoặc lớn hơn volume của vị thế
- Vị thế đã được đóng

---

## 🔗 Ví dụ

### Ví dụ 1: Chốt một nửa lợi nhuận

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"Đã mở vị thế: #{ticket}, 0.10 lot")

    # Chờ đến khi có lợi nhuận (đơn giản hóa)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # Đóng một nửa vị thế
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("Đã đóng 0.05 lot, còn lại 0.05 lot")
    else:
        print("Đóng một phần thất bại")

```

### Ví dụ 2: Chiến lược thoát lệnh theo từng nấc

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"Vị thế: #{ticket}, 0.30 lot tại {entry_price}")

    # Thoát lệnh qua 3 giai đoạn
    targets = [
        (entry_price + 0.0030, 0.10, "Mục tiêu 1: +30 pip"),
        (entry_price + 0.0060, 0.10, "Mục tiêu 2: +60 pip"),
        (entry_price + 0.0100, 0.10, "Mục tiêu 3: +100 pip")
    ]

    for target_price, close_volume, label in targets:
        # Chờ giá chạm mục tiêu
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - Đã đóng {close_volume} lot")
                    break

            await asyncio.sleep(5)

    print("Đã chạm tất cả mục tiêu, vị thế đã được đóng hoàn toàn")

```

### Ví dụ 3: Giảm rủi ro khi có lợi nhuận

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # Đóng 75% khi đạt lợi nhuận 50 pip, để 25% còn lại tiếp tục chạy
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # Đóng 0.15 lot (75%), giữ lại 0.05 lot (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("Đã đóng 75%, giữ 25% còn lại với trailing stop")

                # Đưa 0.05 lot còn lại về mức hòa vốn
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## Lỗi thường gặp

**Lỗi 1: Volume quá lớn**
```python
# Vị thế có volume 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# LỖI: Không thể đóng 0.10 lot hoặc nhiều hơn
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**Cách xử lý:** Luôn đóng volume nhỏ hơn volume của vị thế
```python
# Chỉ đóng một phần, không đóng toàn bộ
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**Lỗi 2: Không theo dõi volume còn lại**
```python
# Mở vị thế 0.10 lot
ticket = await sugar.buy_market(volume=0.10)

# Đóng 0.05 lot
await sugar.close_position_partial(ticket, volume=0.05)

# LỖI: Không thể đóng 0.06 lot (chỉ còn 0.05 lot)
await sugar.close_position_partial(ticket, volume=0.06)
```

**Cách xử lý:** Theo dõi hoặc kiểm tra volume còn lại
```python
# Kiểm tra volume của vị thế trước khi đóng
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"Volume còn lại: {remaining}")

        # Chỉ đóng phần volume còn lại
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**Lỗi 3: Không cập nhật volume sau nhiều lần đóng một phần**
```python
# Mở vị thế 0.30 lot
ticket = await sugar.buy_market(volume=0.30)

# Đóng theo từng bước
await sugar.close_position_partial(ticket, 0.10)  # 0.20 left
await sugar.close_position_partial(ticket, 0.10)  # 0.10 left
await sugar.close_position_partial(ticket, 0.10)  # 0.00 left

# LỖI: Vị thế đã đóng hoàn toàn, ticket không còn hợp lệ để tiếp tục đóng một phần
await sugar.close_position_partial(ticket, 0.05)
```

**Cách xử lý:** Kiểm tra vị thế còn tồn tại hay không
```python
# Sau mỗi lần đóng một phần, xác minh vị thế còn tồn tại
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # Kiểm tra vị thế còn tồn tại hay không
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("Vị thế đã được đóng hoàn toàn")
```

---

## Mẹo hữu ích

**Mẹo 1: Đóng dần theo tỷ lệ phần trăm**
```python
# Lấy volume hiện tại của vị thế
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # Đóng 50% vị thế
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"Đã đóng 50%: {close_volume} lot")
```

**Mẹo 2: Kết hợp điều chỉnh SL**
```python
# Đóng một phần và đưa SL về mức hòa vốn
entry_price = 1.0850

# Đóng 50%
await sugar.close_position_partial(ticket, volume=0.05)

# Đưa SL của phần còn lại về mức hòa vốn
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**Mẹo 3: Chiến lược thoát lệnh hình kim tự tháp**
```python
# Thoát lệnh theo dạng kim tự tháp (đóng volume lớn trước)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # Đóng một nửa
    (0.10, "33%"),  # Đóng một phần ba số còn lại
    (0.05, "17%")   # Để một lượng nhỏ tiếp tục chạy
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"Đã đóng {label}: {volume} lot")

    await asyncio.sleep(60)  # Chờ giữa các lần thoát lệnh
```

---

## 📚 Xem thêm

- [close_position](close_position.md) - Đóng toàn bộ vị thế
- [close_all_positions](close_all_positions.md) - Đóng tất cả vị thế
- [modify_position_sltp](modify_position_sltp.md) - Sửa SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Mở vị thế BUY
