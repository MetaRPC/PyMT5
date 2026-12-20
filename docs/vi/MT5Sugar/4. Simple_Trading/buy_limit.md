# Đặt lệnh BUY LIMIT (`buy_limit`)

> **Phương thức Sugar:** Đặt lệnh chờ BUY LIMIT để mua ở mức giá thấp hơn giá hiện tại.

**Thông tin API:**

* **Phương thức:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **Giá trị trả về:** Ticket của lệnh (`int`)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def buy_limit(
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
| `price` | `float` | Có | `0.0` | Giá giới hạn (phải THẤP HƠN ASK hiện tại) |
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

- Tạo lệnh chờ BUY LIMIT
- Lệnh được kích hoạt khi giá ASK giảm đến mức đã chỉ định
- Tự chuyển thành vị thế BUY khi được kích hoạt
- Lệnh tiếp tục chờ cho đến khi được kích hoạt hoặc hủy

**Đặc điểm chính:**

- Giá BUY LIMIT phải THẤP HƠN ASK hiện tại
- Lệnh chỉ được khớp ở mức giá đã đặt hoặc tốt hơn
- Dùng để mua ở giá thấp hơn (buy  dip)
- Không dùng trượt giá (lệnh LIMIT được khớp đúng giá)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.buy_limit()
    ↓ tạo OrderSendRequest
MT5Service.place_order()
    ↓ gọi
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar tạo OrderSendRequest với TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar gọi Service.place_order() với request đó
3. Service chuyển tiếp đến Tài khoản.order_send()
4. Tầng Account gửi request gRPC đến terminal
5. Sugar xác minh returned_code == 10009 (TRADE_RETCODE_DONE)
6. Trả về ticket của lệnh từ result.order
7. Lệnh tiếp tục chờ trên terminal cho đến khi giá chạm mức đã đặt

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:658`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `buy_limit()` khi:**

- Muốn mua ở giá thấp hơn (chờ giá điều chỉnh)
- Muốn đặt trước điểm vào lệnh
- Muốn tránh khớp lệnh tức thì ở mức giá hiện tại
- Đang triển khai chiến lược mua khi giá điều chỉnh

**Không nên dùng khi:**

- Cần mở vị thế ngay (dùng `buy_market()`)
- Muốn mua cao hơn giá hiện tại (dùng `buy_stop()`)
- Giá có thể không chạm mức giá giới hạn (cân nhắc lệnh MARKET)

---

## 🔗 Ví dụ

### Ví dụ 1: Lệnh BUY LIMIT cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá ASK hiện tại: 1.0850
    # Đặt BUY LIMIT tại 1.0840 (thấp hơn giá hiện tại)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Mua khi giá giảm xuống 1.0840"
    )

    print(f"Đã đặt lệnh BUY LIMIT: #{ticket}")

# Đầu ra:
# Đã đặt lệnh BUY LIMIT: #123456791
```

### Ví dụ 2: Nhiều lệnh LIMIT (giao dịch lưới)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá hiện tại: 1.0850
    # Đặt nhiều lệnh BUY LIMIT ở các mức giá khác nhau
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Lệnh mua lưới tại {price}"
        )
        tickets.append(ticket)
        print(f"Lệnh #{ticket} tại {price}")

    print(f"Tổng số lệnh đã đặt: {len(tickets)}")
```

### Ví dụ 3: Lệnh LIMIT có điều kiện

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Lấy giá hiện tại
    ask = await sugar.get_ask()

    # Đặt lệnh LIMIT thấp hơn giá hiện tại 20 pip
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # Thấp hơn 20 pip

    # Đảm bảo mức giá hợp lý
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Giới hạn thấp hơn 20 pip"
        )
        print(f"Đã đặt BUY LIMIT tại {limit_price}")
    else:
        print("Giá giới hạn tính được không hợp lệ")
```

---

## Lỗi thường gặp

**Lỗi 1: Giá cao hơn ASK hiện tại**
```python
# LỖI: BUY LIMIT phải thấp hơn giá hiện tại
# Giá ASK hiện tại: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Cao hơn giá hiện tại
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**Cách khắc phục:** Đảm bảo giá giới hạn thấp hơn ASK hiện tại
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (thấp hơn giá hiện tại)
ticket = await sugar.buy_limit(price=limit_price)
```

**Lỗi 2: Sai định dạng giá**
```python
# LỖI: Dùng số pip thay cho giá
ticket = await sugar.buy_limit(price=20)  # SAI: 20 không phải là mức giá
```

**Cách khắc phục:** Dùng giá thực tế, không dùng số pip
```python
# Trước tiên, hãy lấy giá hiện tại
ask = await sugar.get_ask()  # 1.0850

# Tính giá mục tiêu
target = ask - 0.0020  # Thấp hơn EURUSD 20 pip

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## Mẹo hữu ích

**Mẹo 1: Dùng số chữ số của mã giao dịch để đặt độ chính xác cho giá**
```python
# Đảm bảo giá có đúng số chữ số thập phân
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Làm tròn giá giới hạn theo số chữ số của mã giao dịch
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**Mẹo 2: Theo dõi lệnh chờ**
```python
# Đặt lệnh LIMIT
ticket = await sugar.buy_limit(price=1.0840)

# Kiểm tra lệnh còn đang chờ hay đã khớp
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Lệnh {ticket} vẫn đang chờ")
        break
else:
    print(f"Lệnh {ticket} đã khớp (đã trở thành vị thế)")
```

**Mẹo 3: Kết hợp với SL**
```python
# Đặt lệnh LIMIT, sau đó thêm SL khi lệnh được khớp
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Chờ lệnh được khớp (trở thành vị thế)
# Sau đó đặt SL
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # SL cách 20 pip
    )
except ValueError:
    print("Lệnh chưa được khớp")
```

---

## 📚 Xem thêm

- [sell_limit](sell_limit.md) - Đặt lệnh chờ SELL LIMIT
- [buy_stop](buy_stop.md) - Đặt lệnh chờ BUY STOP
- [buy_market](buy_market.md) - Mở vị thế BUY ngay lập tức
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT kèm SL/TP
