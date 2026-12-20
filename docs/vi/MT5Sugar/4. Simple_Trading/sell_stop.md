# Đặt lệnh SELL STOP (`sell_stop`)

> **Phương thức Sugar:** Đặt lệnh chờ SELL STOP để bán thấp hơn giá hiện tại (vào lệnh khi phá vỡ xuống).

**Thông tin API:**

* **Phương thức:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Giá trị trả về:** Ticket của lệnh (`int`)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def sell_stop(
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
| `price` | `float` | Có | `0.0` | Giá STOP (phải THẤP HƠN BID hiện tại) |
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

- Tạo lệnh chờ SELL STOP
- Lệnh được kích hoạt khi giá BID giảm đến mức đã chỉ định
- Tự chuyển thành vị thế SELL khi được kích hoạt
- Lệnh tiếp tục chờ cho đến khi được kích hoạt hoặc hủy

**Đặc điểm chính:**

- Giá SELL STOP phải THẤP HƠN BID hiện tại
- Dùng để giao dịch phá vỡ xuống (bán khi giá phá hỗ trợ)
- Khi giá chạm mức STOP, lệnh được khớp theo giá thị trường, không nhất thiết đúng mức giá đã đặt
- Hữu ích cho chiến lược đi theo xu hướng và phá vỡ xuống khỏi hỗ trợ

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.sell_stop()
    ↓ tạo OrderSendRequest
MT5Service.place_order()
    ↓ gọi
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar tạo OrderSendRequest với TMT5_ORDER_TYPE_SELL_STOP
2. Sugar gọi Service.place_order() với request đó
3. Service chuyển tiếp đến Tài khoản.order_send()
4. Tầng Account gửi request gRPC đến terminal
5. Sugar xác minh returned_code == 10009 (TRADE_RETCODE_DONE)
6. Trả về ticket của lệnh từ result.order
7. Lệnh tiếp tục chờ đến khi giá chạm mức STOP

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `sell_stop()` khi:**

- Giao dịch phá vỡ xuống dưới vùng hỗ trợ
- Đi theo xu hướng giảm (bán theo đà giảm)
- Chỉ muốn vào lệnh khi giá xác nhận hướng đi
- Đang triển khai chiến lược phá vỡ xuống

**Không nên dùng khi:**

- Cần mở vị thế ngay (dùng `sell_market()`)
- Muốn bán ở giá cao hơn (dùng `sell_limit()`)
- Giá có thể đảo chiều trước khi chạm mức STOP
- Thị trường đi ngang, dễ có phá vỡ xuống giả

---

## 🔗 Ví dụ

### Ví dụ 1: Vào lệnh phá vỡ xuống cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá BID hiện tại: 1.0850
    # Mức hỗ trợ tại 1.0830
    # Đặt SELL STOP phía dưới mức hỗ trợ
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="SELL khi phá xuống tại 1.0825"
    )

    print(f"Đã đặt lệnh SELL STOP: #{ticket}")

# Đầu ra:
# Đã đặt lệnh SELL STOP: #123456794
```

### Ví dụ 2: Nhiều mức hỗ trợ

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá hiện tại: 1.0850
    # Các mức hỗ trợ chính
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Đặt SELL STOP thấp hơn một chút so với từng mức hỗ trợ
        stop_price = support - 0.0005  # Thấp hơn 5 pip

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Phá xuống tại {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP tại {stop_price}: #{ticket}")

    print(f"Tổng số lệnh phá vỡ xuống: {len(tickets)}")
```

### Ví dụ 3: Đi theo xu hướng với SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Lấy mức giá thấp nhất hiện tại
    bid = await sugar.get_bid()

    # Đặt SELL STOP thấp hơn giá hiện tại 20 pip
    # (chỉ vào lệnh nếu xu hướng giảm tiếp tục)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # Thấp hơn 20 pip

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Xác nhận xu hướng giảm"
    )

    print(f"SELL STOP tại {stop_price} (xác nhận xu hướng giảm)")
    print(f"Lệnh: #{ticket}")
```

---

## Lỗi thường gặp

**Lỗi 1: Giá cao hơn BID hiện tại**
```python
# LỖI: SELL STOP phải thấp hơn giá hiện tại
# Giá BID hiện tại: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Cao hơn giá hiện tại
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Cách khắc phục:** Đảm bảo giá STOP thấp hơn BID hiện tại
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (thấp hơn giá hiện tại)
ticket = await sugar.sell_stop(price=stop_price)
```

**Lỗi 2: Nhầm SELL STOP với SELL LIMIT**
```python
# SELL LIMIT: Bán cao hơn giá hiện tại (được giá tốt hơn)
# SELL STOP: Bán thấp hơn giá hiện tại (theo đà phá vỡ xuống)

# Giá hiện tại: 1.0850

# LIMIT: Bán nếu giá tăng lên 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Bán nếu giá giảm xuống 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Lỗi 3: Phá vỡ xuống giả**
```python
# Giá chạm mức STOP rồi đảo chiều
# Lệnh được kích hoạt tại 1.0830, sau đó giá tăng lên 1.0850
# Kết quả: Lỗ ngay lập tức

# Đã đặt lệnh STOP tại 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Giá giảm vọt xuống 1.0829 (kích hoạt lệnh)
# Giá tăng trở lại 1.0850 (bị lỗ)
```

**Cách khắc phục:** Đặt lệnh STOP vượt qua mức giá quan trọng một khoảng đệm
```python
# Đặt khoảng đệm phía dưới mức hỗ trợ
support = 1.0830
buffer = 0.0005  # Khoảng đệm 5 pip

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Mẹo hữu ích

**Mẹo 1: Dùng cùng mức thấp nhất trong ngày**
```python
# Chiến lược phá vỡ xuống: bán thấp hơn mức giá thấp nhất hôm qua
yesterday_low = 1.0835

# Đặt SELL STOP thấp hơn 5 pip
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Dưới mức thấp nhất hôm qua"
)
```

**Mẹo 2: Kết hợp nhiều khung thời gian**
```python
# Đặt SELL STOP dưới mức hỗ trợ trên nhiều khung thời gian
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Dùng mức hỗ trợ mạnh nhất (thấp nhất)
main_support = min(h4_support, h1_support, m15_support)

# Đặt lệnh dưới mức hỗ trợ mạnh nhất
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Phá xuống trên nhiều khung thời gian"
)
```

---

## 📚 Xem thêm

- [buy_stop](buy_stop.md) - Đặt lệnh chờ BUY STOP
- [sell_limit](sell_limit.md) - Đặt lệnh chờ SELL LIMIT
- [sell_market](sell_market.md) - Mở vị thế SELL ngay lập tức
