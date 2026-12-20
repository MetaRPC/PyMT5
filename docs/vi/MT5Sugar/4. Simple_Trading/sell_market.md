# Mở vị thế SELL theo giá thị trường (`sell_market`)

> **Phương thức Sugar:** Mở vị thế SELL theo giá thị trường hiện tại chỉ trong một lần gọi.

**Thông tin API:**

* **Phương thức:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Giá trị trả về:** Ticket của vị thế (`int`)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Mã giao dịch (dùng mặc định nếu không chỉ định) |
| `volume` | `float` | Không | `0.01` | Khối lượng của vị thế, tính bằng lot |
| `comment` | `str` | Không | `""` | Ghi chú của lệnh (hiển thị trên terminal) |
| `magic` | `int` | Không | `0` | Mã định danh Magic cho lệnh |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `int` | Ticket của vị thế (định danh duy nhất) |

**Exception có thể phát sinh:**

- `ValueError` nếu không chỉ định mã giao dịch và chưa đặt giá trị mặc định
- `RuntimeError` nếu thực thi lệnh thất bại (returned_code != 10009)

---

## 🏛️ Nội dung chính

**Chức năng:**

- Lấy giá BID hiện tại từ terminal
- Tạo request cho lệnh MARKET SELL
- Thực thi lệnh với mức trượt giá cho phép là 10 point
- Trả về ticket nếu thành công

**Đặc điểm chính:**

- SELL = có lời khi giá GIẢM
- Dùng giá BID (mức giá thấp hơn)
- Trượt giá mặc định: 10 point
- Phát sinh exception nếu lệnh thất bại
- Vị thế được mở ngay theo giá thị trường

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ tạo OrderSendRequest
MT5Service.place_order()
    ↓ gọi
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar lấy tick hiện tại thông qua Tầng Service
2. Sugar tạo OrderSendRequest với TMT5_ORDER_TYPE_SELL
3. Sugar gọi Service.place_order() với request đó
4. Service chuyển tiếp đến Tài khoản.order_send()
5. Tầng Account gửi request gRPC đến terminal
6. Sugar xác minh returned_code == 10009 (TRADE_RETCODE_DONE)
7. Trả về ticket từ result.order

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `sell_market()` khi:**

- Dự đoán giá sẽ GIẢM
- Cần mở vị thế ngay lập tức
- Không cần SL hoặc TP (vào lệnh đơn giản)
- Đang xây dựng chiến lược giao dịch cơ bản

**Không nên dùng khi:**

- Cần đặt SL/TP ngay khi vào lệnh (dùng `sell_market_with_sltp()`)
- Muốn vào lệnh ở mức giá cụ thể (dùng `sell_limit()` hoặc `sell_stop()`)
- Thị trường đóng cửa hoặc thanh khoản thấp
- Giá biến động quá nhanh (cân nhắc dùng lệnh chờ)

---

## 🔗 Ví dụ

### Ví dụ 1: Vị thế SELL cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế SELL với khối lượng mặc định (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Đã mở vị thế: #{ticket}")

# Đầu ra:
# Đã mở vị thế: #123456790
```

### Ví dụ 2: SELL với tham số tùy chỉnh

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế SELL 0.1 lot trên GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Điểm vào theo xu hướng giảm",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Ví dụ 3: Chiến lược phòng hộ (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Mở các vị thế ngược chiều để phòng hộ
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Đã mở hedge: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Theo dõi và đóng vị thế đang có lời sau đó
        balance = await sugar.get_balance()
        print(f"Số dư: ${balance}")

    except RuntimeError as e:
        print(f"Phòng hộ thất bại: {e}")
```

---

## Lỗi thường gặp

**Lỗi 1: Nhầm lẫn BUY và SELL**
```python
# SAI: Cho rằng SELL có nghĩa là “bán để đóng” vị thế
# SELL mở một vị thế MỚI có lời khi giá giảm
ticket = await sugar.sell_market()  # Mở vị thế SELL mới

# Để đóng vị thế, hãy dùng close_position()
await sugar.close_position(ticket)
```

**Cách khắc phục:** Hãy nhớ SELL = mở vị thế bán
```python
# Mở vị thế bán (SELL)
sell_ticket = await sugar.sell_market()  # Có lời nếu giá giảm

# Đóng vị thế đó
await sugar.close_position(sell_ticket)
```

**Lỗi 2: Nhầm rằng SELL dùng ASK thay vì BID**
```python
# SELL dùng giá BID (thấp hơn)
# Giá hiện tại: BID=1.08430, ASK=1.08445
# SELL được mở tại 1.08430 (BID)
# Có lời nếu giá giảm xuống dưới 1.08430
```

**Cách khắc phục:** Hãy nhớ: SELL dùng BID, BUY dùng ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL được mở tại BID
sell_ticket = await sugar.sell_market()  # Mở tại 1.08430
```

**Lỗi 3: Hiểu sai hướng giá để có lợi nhuận**
```python
# SAI: Cho rằng sẽ có lời khi giá tăng
ticket = await sugar.sell_market()
# Giá tăng từ 1.0843 lên 1.0850
# Kết quả: LỖ (không có lời)

# ĐÚNG: Có lời khi giá giảm
ticket = await sugar.sell_market()
# Giá giảm từ 1.0843 xuống 1.0835
# Kết quả: CÓ LỜI
```

---

## Mẹo hữu ích

**Mẹo 1: Kiểm tra xu hướng trước khi SELL**
```python
# Giao cắt đường trung bình động đơn giản để xác định xu hướng
current_price = await sugar.get_bid()

# SELL khi giá thấp hơn đường trung bình động (xu hướng giảm)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Mẹo 2: Kết hợp theo dõi vị thế**
```python
import asyncio

# Mở vị thế SELL và theo dõi lợi nhuận
ticket = await sugar.sell_market(volume=0.1)

# Theo dõi lợi nhuận của vị thế cho đến khi đạt mục tiêu
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # vị thế không còn mở
    print(f"Lợi nhuận hiện tại: ${pos.profit:.2f}")

    # Đóng vị thế khi đạt mục tiêu lợi nhuận
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Mẹo 3: Kiểm tra Spread trước khi SELL**
```python
# Đảm bảo Spread thấp trước khi bán
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pip cho EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread quá rộng để SELL: {spread}")
```

---

## 📚 Xem thêm

- [buy_market](buy_market.md) - Mở vị thế BUY theo giá thị trường
- [sell_limit](sell_limit.md) - Đặt lệnh chờ SELL LIMIT
- [sell_stop](sell_stop.md) - Đặt lệnh chờ SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Mở SELL kèm SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Đóng vị thế theo ticket
