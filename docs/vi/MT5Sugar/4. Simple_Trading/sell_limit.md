# Đặt lệnh SELL LIMIT (`sell_limit`)

> **Phương thức Sugar:** Đặt lệnh chờ SELL LIMIT để bán ở mức giá cao hơn giá hiện tại.

**Thông tin API:**

* **Phương thức:** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **Giá trị trả về:** Ticket của lệnh (`int`)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Mã giao dịch (dùng mặc định nếu không chỉ định) |
| `volume` | `float` | Không | `0.01` | Khối lượng của lệnh, tính bằng lot |
| `price` | `float` | Có | `0.0` | Giá giới hạn (phải CAO HƠN BID hiện tại) |
| `comment` | `str` | Không | `""` | Ghi chú của lệnh (hiển thị trên terminal) |
| `magic` | `int` | Không | `0` | Mã định danh Magic cho lệnh |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `int` | Ticket của lệnh (định danh duy nhất) |

**Exception có thể phát sinh:**

- `ValueError` nếu không chỉ định mã giao dịch và chưa đặt giá trị mặc định
- `RuntimeError` nếu đặt lệnh thất bại (returned_code != 10009)

---

## 🏛️ Nội dung chính

**Chức năng:**

- Tạo lệnh chờ SELL LIMIT
- Lệnh được kích hoạt khi giá BID tăng đến mức đã chỉ định
- Tự chuyển thành vị thế SELL khi được kích hoạt
- Lệnh tiếp tục chờ cho đến khi được kích hoạt hoặc hủy

**Đặc điểm chính:**

- Giá SELL LIMIT phải CAO HƠN BID hiện tại
- Lệnh chỉ được khớp ở mức giá đã đặt hoặc tốt hơn
- Dùng để bán ở mức giá cao hơn (sell  rally)
- Không dùng trượt giá (lệnh LIMIT được khớp đúng giá)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.sell_limit()
    ↓ tạo OrderSendRequest
MT5Service.place_order()
    ↓ gọi
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar tạo OrderSendRequest với TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar gọi Service.place_order() với request đó
3. Service chuyển tiếp đến Tài khoản.order_send()
4. Tầng Account gửi request gRPC đến terminal
5. Sugar xác minh returned_code == 10009 (TRADE_RETCODE_DONE)
6. Trả về ticket của lệnh từ result.order
7. Lệnh tiếp tục chờ trên terminal cho đến khi giá chạm mức đã đặt

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:698`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `sell_limit()` khi:**

- Muốn bán ở giá cao hơn (chờ giá tăng)
- Muốn đặt trước điểm vào lệnh
- Dự đoán giá sẽ tăng rồi giảm (bán gần đỉnh)
- Đang triển khai chiến lược bán khi giá hồi phục

**Không nên dùng khi:**

- Cần mở vị thế ngay (dùng `sell_market()`)
- Muốn bán thấp hơn giá hiện tại (dùng `sell_stop()`)
- Giá có thể không chạm mức giá giới hạn (cân nhắc lệnh MARKET)

---

## 🔗 Ví dụ

### Ví dụ 1: Lệnh SELL LIMIT cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá BID hiện tại: 1.0850
    # Đặt SELL LIMIT tại 1.0860 (cao hơn giá hiện tại)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Bán khi giá tăng lên 1.0860"
    )

    print(f"Đã đặt lệnh SELL LIMIT: #{ticket}")

# Đầu ra:
# Đã đặt lệnh SELL LIMIT: #123456792
```

### Ví dụ 2: Mức chốt lời

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trước tiên, mở vị thế BUY
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"Vị thế BUY: #{buy_ticket}")

    # Đặt các lệnh SELL LIMIT làm mức chốt lời
    # Giá hiện tại: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Chốt lời 30 pip: 0.1 lot
        (0.1, bid + 0.0050),  # Chốt lời 50 pip: 0.1 lot
        (0.1, bid + 0.0100)   # Chốt lời 100 pip: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP tại {price}"
        )
        print(f"Mức chốt lời #{ticket} tại {price}")
```

### Ví dụ 3: Bán tại mức kháng cự

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mức kháng cự đã xác định
    resistance = 1.0900

    # Giá hiện tại
    bid = await sugar.get_bid()

    # Chỉ đặt lệnh nếu giá thấp hơn mức kháng cự
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Bán tại vùng kháng cự"
        )
        print(f"SELL LIMIT tại kháng cự {resistance}: #{ticket}")

        # Khoảng cách đến mức kháng cự
        pips_away = (resistance - bid) / 0.0001
        print(f"Còn cách kháng cự {pips_away:.1f} pip")
    else:
        print("Giá đã vượt lên trên mức kháng cự")
```

---

## Lỗi thường gặp

**Lỗi 1: Giá thấp hơn BID hiện tại**
```python
# LỖI: SELL LIMIT phải cao hơn giá hiện tại
# Giá BID hiện tại: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Thấp hơn giá hiện tại
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**Cách khắc phục:** Đảm bảo giá giới hạn cao hơn BID hiện tại
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (cao hơn giá hiện tại)
ticket = await sugar.sell_limit(price=limit_price)
```

**Lỗi 2: Nhầm với thao tác đóng lệnh BUY**
```python
# SAI: Cho rằng SELL LIMIT sẽ đóng vị thế BUY
buy_ticket = await sugar.buy_market()

# Thao tác này KHÔNG đóng vị thế BUY
# Lệnh này tạo một lệnh chờ SELL LIMIT MỚI
sell_ticket = await sugar.sell_limit(price=1.0870)

# Để đóng vị thế BUY, hãy dùng:
await sugar.close_position(buy_ticket)
```

**Lỗi 3: Đặt giá quá xa giá hiện tại**
```python
# Lệnh có thể không được khớp nếu giá đặt quá xa
bid = await sugar.get_bid()  # 1.0850

# Đặt cao hơn 500 pip (giá có thể không chạm đến mức này)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Lệnh sẽ tiếp tục chờ vô thời hạn
```

**Cách khắc phục:** Đặt mục tiêu giá thực tế
```python
bid = await sugar.get_bid()

# Mục tiêu hợp lý: cao hơn 20–50 pip
realistic_target = bid + 0.0030  # 30 pip
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## Mẹo hữu ích

**Mẹo 1: Chiến lược bán theo lưới**
```python
# Đặt nhiều lệnh SELL LIMIT cao hơn giá hiện tại
bid = await sugar.get_bid()

# Tạo lưới lệnh với khoảng cách 10 pip
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pip
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Lệnh bán lưới {i}"
    )
    print(f"Mức lưới {i}: {price}")
```

**Mẹo 2: Kết hợp với hỗ trợ/kháng cự**
```python
# Phân tích kỹ thuật: đặt lệnh tại mức kháng cự
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Đặt SELL LIMIT tại mức kháng cự gần nhất phía trên
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Kháng cự tại {level}"
        )
        print(f"Đã đặt lệnh tại kháng cự: {level}")
        break
```

---

## 📚 Xem thêm

- [buy_limit](buy_limit.md) - Đặt lệnh chờ BUY LIMIT
- [sell_stop](sell_stop.md) - Đặt lệnh chờ SELL STOP
- [sell_market](sell_market.md) - Mở vị thế SELL ngay lập tức
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - SELL LIMIT kèm SL/TP
