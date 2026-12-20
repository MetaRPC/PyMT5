# Mở vị thế BUY theo giá thị trường (`buy_market`)

> **Phương thức Sugar:** Mở vị thế BUY theo giá thị trường hiện tại chỉ trong một lần gọi.

**Thông tin API:**

* **Phương thức:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Giá trị trả về:** Ticket của vị thế (`int`)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def buy_market(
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

- Lấy giá ASK hiện tại từ terminal
- Tạo request cho lệnh MARKET BUY
- Thực thi lệnh với mức trượt giá cho phép là 10 point
- Trả về ticket nếu thành công

**Đặc điểm chính:**

- BUY = có lời khi giá TĂNG
- Dùng giá ASK (mức giá cao hơn)
- Trượt giá mặc định: 10 point
- Phát sinh exception nếu lệnh thất bại
- Vị thế được mở ngay theo giá thị trường

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.buy_market()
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
2. Sugar tạo OrderSendRequest với TMT5_ORDER_TYPE_BUY
3. Sugar gọi Service.place_order() với request đó
4. Service chuyển tiếp đến Tài khoản.order_send()
5. Tầng Account gửi request gRPC đến terminal
6. Sugar xác minh returned_code == 10009 (TRADE_RETCODE_DONE)
7. Trả về ticket từ result.order

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `buy_market()` khi:**

- Dự đoán giá sẽ TĂNG
- Cần mở vị thế ngay lập tức
- Không cần SL hoặc TP (vào lệnh đơn giản)
- Đang xây dựng chiến lược giao dịch cơ bản

**Không nên dùng khi:**

- Cần đặt SL/TP ngay khi vào lệnh (dùng `buy_market_with_sltp()`)
- Muốn vào lệnh ở mức giá cụ thể (dùng `buy_limit()` hoặc `buy_stop()`)
- Thị trường đóng cửa hoặc thanh khoản thấp
- Giá biến động quá nhanh (cân nhắc dùng lệnh chờ)

---

## 🔗 Ví dụ

### Ví dụ 1: Vị thế BUY cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế BUY với khối lượng mặc định (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Đã mở vị thế: #{ticket}")

# Đầu ra:
# Đã mở vị thế: #123456789
```

### Ví dụ 2: BUY với tham số tùy chỉnh

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế BUY 0.1 lot trên GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Điểm vào theo xu hướng tăng",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Ví dụ 3: Xử lý lỗi

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Thành công! Ticket: {ticket}")

        # Lấy số dư hiện tại sau giao dịch
        balance = await sugar.get_balance()
        print(f"Số dư mới: ${balance}")

    except RuntimeError as e:
        print(f"Đặt lệnh thất bại: {e}")
        # Xử lý lỗi (ví dụ: không đủ ký quỹ hoặc thị trường đã đóng cửa)
```

---

## Lỗi thường gặp

**Lỗi 1: Chưa chỉ định mã giao dịch**
```python
# LỖI: Chưa đặt mã giao dịch mặc định
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Phát sinh ValueError
```

**Cách khắc phục:** Luôn đặt mã giao dịch mặc định hoặc truyền mã giao dịch cụ thể
```python
# Cách 1: Đặt giá trị mặc định
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Cách 2: Truyền giá trị trực tiếp
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Lỗi 2: Ký quỹ không đủ**
```python
# LỖI: Đang thử mở vị thế lớn hơn mức ký quỹ tài khoản cho phép
try:
    ticket = await sugar.buy_market(volume=10.0)  # Quá lớn
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Cách khắc phục:** Kiểm tra ký quỹ khả dụng trước khi giao dịch
```python
free_margin = await sugar.get_free_margin()
# Tính khối lượng an toàn dựa trên ký quỹ khả dụng
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Lỗi 3: Thị trường đóng cửa**
```python
# LỖI: Đang thử giao dịch vào cuối tuần hoặc ngày nghỉ
try:
    ticket = await sugar.buy_market()  # Thị trường đã đóng cửa
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Cách khắc phục:** Kiểm tra giờ giao dịch hoặc xử lý tình huống phù hợp
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Thị trường đóng cửa, sẽ thử lại sau")
    else:
        raise
```

---

## Mẹo hữu ích

**Mẹo 1: Lưu ticket để dùng cho thao tác sau**
```python
# Mở vị thế và lưu ticket
ticket = await sugar.buy_market(volume=0.1)

# Sau đó: đóng vị thế cụ thể này
await sugar.close_position(ticket)
```

**Mẹo 2: Dùng mã Magic để nhóm các giao dịch**
```python
# Các giao dịch của chiến lược 1 dùng Magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Các giao dịch của chiến lược 2 dùng Magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Chỉ đóng các lệnh của chiến lược 1 bằng cách lọc theo Magic Number
```

**Mẹo 3: Kiểm tra giá trước khi mở lệnh**
```python
# Xác minh giá vào lệnh có hợp lý hay không
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Chỉ giao dịch khi Spread ở mức hợp lý
if spread < 0.0005:  # 5 pip cho EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread quá rộng: {spread}")
```

---

## 📚 Xem thêm

- [sell_market](sell_market.md) - Mở vị thế SELL theo giá thị trường
- [buy_limit](buy_limit.md) - Đặt lệnh chờ BUY LIMIT
- [buy_stop](buy_stop.md) - Đặt lệnh chờ BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mở BUY kèm SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Đóng vị thế theo ticket
