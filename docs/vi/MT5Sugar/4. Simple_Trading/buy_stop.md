# Đặt lệnh BUY STOP (`buy_stop`)

> **Phương thức Sugar:** Đặt lệnh chờ BUY STOP để mua cao hơn giá hiện tại (vào lệnh khi bứt phá).

**Thông tin API:**

* **Phương thức:** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **Giá trị trả về:** Ticket của lệnh (`int`)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def buy_stop(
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
| `price` | `float` | Có | `0.0` | Giá STOP (phải CAO HƠN ASK hiện tại) |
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

- Tạo lệnh chờ BUY STOP
- Lệnh được kích hoạt khi giá ASK tăng đến mức đã chỉ định
- Tự chuyển thành vị thế BUY khi được kích hoạt
- Lệnh tiếp tục chờ cho đến khi được kích hoạt hoặc hủy

**Đặc điểm chính:**

- Giá BUY STOP phải CAO HƠN ASK hiện tại
- Dùng để giao dịch bứt phá (mua khi giá vượt kháng cự)
- Khi giá chạm mức STOP, lệnh được khớp theo giá thị trường, không nhất thiết đúng mức giá đã đặt
- Hữu ích cho chiến lược đi theo xu hướng

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.buy_stop()
    ↓ tạo OrderSendRequest
MT5Service.place_order()
    ↓ gọi
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar tạo OrderSendRequest với TMT5_ORDER_TYPE_BUY_STOP
2. Sugar gọi Service.place_order() với request đó
3. Service chuyển tiếp đến Tài khoản.order_send()
4. Tầng Account gửi request gRPC đến terminal
5. Sugar xác minh returned_code == 10009 (TRADE_RETCODE_DONE)
6. Trả về ticket của lệnh từ result.order
7. Lệnh tiếp tục chờ đến khi giá chạm mức STOP

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:738`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `buy_stop()` khi:**

- Giao dịch bứt phá phía trên kháng cự
- Đi theo xu hướng tăng (mua theo đà tăng)
- Chỉ muốn vào lệnh khi giá xác nhận hướng đi
- Đang triển khai chiến lược bứt phá

**Không nên dùng khi:**

- Cần mở vị thế ngay (dùng `buy_market()`)
- Muốn mua ở giá thấp hơn (dùng `buy_limit()`)
- Giá có thể đảo chiều trước khi chạm mức STOP
- Thị trường đi ngang, dễ có bứt phá giả

---

## 🔗 Ví dụ

### Ví dụ 1: Vào lệnh bứt phá cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá ASK hiện tại: 1.0850
    # Mức kháng cự tại 1.0870
    # Đặt BUY STOP phía trên mức kháng cự
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="BUY khi bứt phá tại 1.0875"
    )

    print(f"Đã đặt lệnh BUY STOP: #{ticket}")

# Đầu ra:
# Đã đặt lệnh BUY STOP: #123456793
```

### Ví dụ 2: Nhiều mức bứt phá

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá hiện tại: 1.0850
    # Các mức kháng cự chính
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Đặt BUY STOP cao hơn một chút so với từng mức kháng cự
        stop_price = resistance + 0.0005  # Cao hơn 5 pip

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Bứt phá tại {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP tại {stop_price}: #{ticket}")

    print(f"Tổng số lệnh bứt phá: {len(tickets)}")
```

### Ví dụ 3: Đi theo xu hướng với BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Lấy mức giá cao nhất hiện tại
    ask = await sugar.get_ask()

    # Đặt BUY STOP cao hơn giá hiện tại 20 pip
    # (chỉ vào lệnh nếu xu hướng tăng tiếp tục)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # Cao hơn 20 pip

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Xác nhận xu hướng"
    )

    print(f"BUY STOP tại {stop_price} (xác nhận xu hướng tăng)")
    print(f"Lệnh: #{ticket}")
```

---

## Lỗi thường gặp

**Lỗi 1: Giá thấp hơn ASK hiện tại**
```python
# LỖI: BUY STOP phải cao hơn giá hiện tại
# Giá ASK hiện tại: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Thấp hơn giá hiện tại
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**Cách khắc phục:** Đảm bảo giá STOP cao hơn ASK hiện tại
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (cao hơn giá hiện tại)
ticket = await sugar.buy_stop(price=stop_price)
```

**Lỗi 2: Nhầm BUY STOP với BUY LIMIT**
```python
# BUY LIMIT: Mua thấp hơn giá hiện tại (được giá tốt hơn)
# BUY STOP: Mua cao hơn giá hiện tại (theo đà bứt phá)

# Giá hiện tại: 1.0850

# LIMIT: Mua nếu giá giảm xuống 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Mua nếu giá tăng lên 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**Lỗi 3: Bứt phá giả**
```python
# Giá chạm mức STOP rồi đảo chiều
# Lệnh được kích hoạt tại 1.0870, sau đó giá giảm xuống 1.0850
# Kết quả: Lỗ ngay lập tức

# Đã đặt lệnh STOP tại 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Giá tăng vọt lên 1.0871 (kích hoạt lệnh)
# Giá giảm trở lại 1.0850 (bị lỗ)
```

**Cách khắc phục:** Đặt lệnh STOP vượt qua mức giá quan trọng một khoảng đệm
```python
# Đặt khoảng đệm vượt qua mức kháng cự
resistance = 1.0870
buffer = 0.0005  # Khoảng đệm 5 pip

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## Mẹo hữu ích

**Mẹo 1: Kết hợp với SL**
```python
# Đặt BUY STOP với kế hoạch SL ngay khi vào lệnh
stop_price = 1.0870
stop_loss = 1.0850  # Thấp hơn giá vào lệnh 20 pip

# Đặt lệnh
ticket = await sugar.buy_stop(price=stop_price)

# Sau khi lệnh được khớp (trở thành vị thế), thêm SL
# Theo dõi và điều chỉnh khi vị thế được mở
```

**Mẹo 2: Dùng cùng mức cao nhất trong ngày**
```python
# Chiến lược bứt phá: mua cao hơn mức giá cao nhất hôm qua
yesterday_high = 1.0865

# Đặt BUY STOP cao hơn 5 pip
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Trên mức cao nhất hôm qua"
)
```

---

## 📚 Xem thêm

- [sell_stop](sell_stop.md) - Đặt lệnh chờ SELL STOP
- [buy_limit](buy_limit.md) - Đặt lệnh chờ BUY LIMIT
- [buy_market](buy_market.md) - Mở vị thế BUY ngay lập tức
