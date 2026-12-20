# Kiểm tra có thể mở vị thế không (`can_open_position`)

> **Sugar method:** Xác thực vị thế có thể mở với các tham số đã chỉ định hay không.

**Thông tin API:**

* **Phương thức:** `sugar.can_open_position(symbol, volume)`
* **Giá trị trả về:** Tuple gồm (can_open: bool, reason: str)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Có | - | Symbol giao dịch (ví dụ: "EURUSD") |
| `volume` | `float` | Có | - | Volume vị thế tính bằng lot |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `Tuple[bool, str]` | Phần tử đầu: True nếu có thể mở, nếu không thì False. Phần tử thứ hai: chuỗi lý do ("OK" hoặc mô tả lỗi) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Xác thực order trước khi đặt thực tế
- Kiểm tra yêu cầu margin
- Kiểm tra symbol có khả dụng hay không
- Kiểm tra giới hạn volume
- Trả về kết quả xác thực kèm lý do

**Cách hoạt động chính:**

- Mô phỏng order BUY tại giá ASK hiện tại
- KHÔNG thực sự đặt order
- Dùng hàm order_check của MT5
- Trả về tuple (success, message)
- Mã trả về 0 = OK
- Mã khác 0 = xác thực thất bại

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_symbol_tick() để lấy giá hiện tại
2. Sugar tạo MrpcMqlTradeRequest với order BUY
3. Sugar bọc request trong OrderCheckRequest
4. Sugar gọi Service.check_order()
5. Service chuyển tiếp yêu cầu đến Account.order_check()
6. Account gửi request gRPC để kiểm tra order
7. Terminal xác thực các tham số order
8. Trả về kết quả gồm mã và comment
9. Sugar trả về tuple (success: bool, reason: str)

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Khi nào nên dùng

**Dùng `can_open_position()` khi:**
- Xác thực order trước khi đặt
- Kiểm tra margin khả dụng
- Kiểm tra sơ bộ trong hệ thống giao dịch
- Ngăn lỗi
- Xây dựng ứng dụng giao dịch an toàn

**Không nên dùng khi:**
- Đã chắc chắn order sẽ thành công
- Tốc độ là yếu tố quan trọng (method này thêm một lần gọi)
- Việc xác thực order là dư thừa
- Đang thử nghiệm bằng tài khoản demo

---

## 🔗 Ví dụ

### Ví dụ 1: Xác thực trước khi mở vị thế

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Kiểm tra có thể mở hay không
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Xác thực thành công: {reason}")

        # Có thể mở an toàn
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Đã mở order: {ticket}")
    else:
        print(f"Không thể mở vị thế: {reason}")

# Kết quả:
# Xác thực thành công: OK
# Đã mở order: 123456789
```

### Ví dụ 2: Kiểm tra margin trước khi giao dịch

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Muốn mở vị thế lớn
    desired_volume = 10.0

    # Kiểm tra có thể mở hay không
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Không thể mở {desired_volume} lot: {reason}")

        # Thử volume nhỏ hơn
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Có thể mở {volume} lot")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Đã mở: {ticket}")
                break
    else:
        print(f"Có thể mở đủ {desired_volume} lot")

# Kết quả:
# Không thể mở 10.0 lot: Check failed: code=1
# Có thể mở 2.0 lot
# Đã mở: 123456789
```

### Ví dụ 3: Xác thực nhiều symbol

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Kiểm tra nhiều symbol
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Đang kiểm tra symbol nào có thể giao dịch:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nCó thể giao dịch ({len(tradable)}): {tradable}")
    print(f"Không thể giao dịch ({len(not_tradable)}): {not_tradable}")
```

---

## Lỗi thường gặp

**Lỗi 1: Mong đợi thông báo lỗi chi tiết**
```python
# LỖI: Nội dung trong reason có thể chưa đủ rõ
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Có thể chỉ là "Check failed: code=1"
```

**Cách xử lý:** Kiểm tra riêng từng điều kiện cụ thể
```python
# Kiểm tra margin riêng
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Không đủ margin: cần ${margin_needed:.2f}, hiện có ${free_margin:.2f}")
```

**Lỗi 2: Cho rằng xác thực thành công đồng nghĩa với order sẽ thành công**
```python
# Dù đã xác thực thành công, order vẫn có thể thất bại
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Điều kiện thị trường có thể thay đổi giữa lúc kiểm tra và thực hiện
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # May still fail
```

**Cách xử lý:** Xử lý lỗi order
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order vẫn thất bại dù đã xác thực: {e}")
```

**Lỗi 3: Chỉ xác thực order BUY**
```python
# can_open_position chỉ kiểm tra order BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Nhưng bạn có thể muốn mở vị thế SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Cách xử lý:** Việc xác thực margin không phụ thuộc hướng giao dịch
```python
# Xét về margin, việc xác thực BUY/SELL tương tự nhau
# Yêu cầu về volume và margin giống nhau
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Cả hai hướng đều có thể dùng
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Mẹo hữu ích

**Mẹo 1: Tạo wrapper giao dịch an toàn**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Mở vị thế BUY sau khi kiểm tra điều kiện."""
    # Kiểm tra trước
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Mở position
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Cách dùng
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Đã mở: {ticket}")
except ValueError as e:
    print(f"Lỗi: {e}")
```

**Mẹo 2: Tìm volume tối đa có thể giao dịch**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Tìm khối lượng tối đa có thể mở."""
    volume = start_volume

    # Tìm giá trị tối đa bằng thuật toán tìm kiếm nhị phân
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Thử một nửa
        volume = volume / 2

    return 0.01  # Minimum

# Cách dùng
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volume tối đa: {max_vol} lot")
```

**Mẹo 3: Danh sách kiểm tra trước giao dịch**
```python
async def validate_trade(sugar, symbol, volume):
    """Kiểm tra toàn diện trước khi giao dịch."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Kiểm tra 1: Symbol có tồn tại
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # Kiểm tra 2: Có thể mở position không
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # Kiểm tra 3: Kiểm tra margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# Cách dùng
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Kết quả xác thực: {message}")
print(f"Các bước kiểm tra: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Xem thêm

- [calculate_required_margin](calculate_required_margin.md) - Tính margin cần thiết
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Kiểm tra margin khả dụng
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Mở vị thế BUY
- [calculate_position_size](calculate_position_size.md) - Tính khối lượng vị thế an toàn
