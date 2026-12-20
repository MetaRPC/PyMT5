# Lấy mức stop tối thiểu (`get_min_stop_level`)

> **Sugar method:** Trả về khoảng cách tối thiểu được phép của Stop Loss và Take Profit, tính bằng point.

**Thông tin API:**

* **Phương thức:** `sugar.get_min_stop_level(symbol)`
* **Giá trị trả về:** Mức stop tối thiểu tính bằng point (số nguyên)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Có | - | Symbol giao dịch (ví dụ: "EURUSD") |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `int` | Mức stop tối thiểu tính bằng point (0 nghĩa là không có giới hạn) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy khoảng cách tối thiểu được phép giữa giá và SL/TP
- Trả về giá trị tính bằng point (không phải pip)
- Dùng để xác thực vị trí đặt SL/TP
- Đây là giới hạn do broker quy định

**Cách hoạt động chính:**

- Trả về 0 nếu không có giới hạn tối thiểu
- Giá trị tính bằng point (EURUSD: 1 point = 0.00001)
- Cùng một mức tối thiểu áp dụng cho cả SL và TP
- Đo từ giá hiện tại, không phải giá mở lệnh
- Vi phạm giới hạn này sẽ khiến giao dịch bị từ chối

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_symbol_integer() với property SYMBOL_TRADE_STOPS_LEVEL
2. Service chuyển tiếp yêu cầu đến Account.symbol_info_integer()
3. Account gửi request gRPC kèm enum property
4. Terminal lấy mức stop tối thiểu của symbol
5. Trả về giá trị số nguyên tính bằng point

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Khi nào nên dùng

**Dùng `get_min_stop_level()` khi:**

- Xác thực SL/TP trước khi đặt order
- Tính khoảng cách SL/TP an toàn
- Xây dựng logic xác thực order
- Ngăn lỗi trong giao dịch tự động
- Điều chỉnh SL/TP theo yêu cầu của broker

**Không nên dùng khi:**

- Broker không có giới hạn (method vẫn trả về 0)
- Đã biết mức tối thiểu
- Không dùng SL/TP trong order
- Chỉ đặt market order mà không có SL/TP

---

## 🔗 Ví dụ

### Ví dụ 1: Kiểm tra mức stop tối thiểu

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Lấy mức stop tối thiểu
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Không có giới hạn stop tối thiểu")
    else:
        print(f"{symbol}: Mức stop tối thiểu = {min_level} point")

        # Lấy thông tin symbol để đổi point sang giá
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Khoảng cách SL/TP tối thiểu: {min_distance:.{info.digits}f}")

# Kết quả:
# EURUSD: Mức stop tối thiểu = 20 point
# Khoảng cách SL/TP tối thiểu: 0.00020
```

### Ví dụ 2: Xác thực SL/TP trước khi đặt order

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Lấy giá hiện tại và mức tối thiểu
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # SL mong muốn cách giá 10 point
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Xác thực
    if min_level > 0 and desired_sl_points < min_level:
        print("LỖI: SL quá gần giá")
        print(f"Mức mong muốn: {desired_sl_points} point")
        print(f"Mức tối thiểu: {min_level} point")

        # Điều chỉnh về mức tối thiểu
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL sau điều chỉnh: {adjusted_sl:.{info.digits}f}")
    else:
        print("SL đã đạt yêu cầu xác thực")

        # Có thể đặt order an toàn
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Kết quả:
# LỖI: SL quá gần giá
# Mức mong muốn: 10 point
# Mức tối thiểu: 20 point
# SL sau điều chỉnh: 1.08412
```

### Ví dụ 3: Bộ tính SL/TP an toàn

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Lấy các yêu cầu
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Người dùng muốn SL/TP cách 50 pip
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 point

    # So sánh với mức tối thiểu
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Đã điều chỉnh từ {desired_pips} lên {actual_points/10} pip (mức tối thiểu của broker)")

    # Tính SL/TP cho order BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Giá vào lệnh: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} point)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} point)")

    # Đặt order
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Đã đặt order: {ticket}")
```

---

## Lỗi thường gặp

**Lỗi 1: Nhầm point với pip**
```python
# LỖI: min_level tính bằng point, không phải pip
min_level = await sugar.get_min_stop_level("EURUSD")
# Trả về 20 (point), không phải 2 (pip)

# Đặt SL cách 20 pip thay vì 20 point
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! Too far
```

**Cách xử lý:** Dùng trực tiếp đơn vị point
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Đúng: min_level đã tính bằng point
sl = bid - (min_level * info.point)
```

**Lỗi 2: Không kiểm tra giá trị 0**
```python
# Giả định luôn có mức tối thiểu
min_level = await sugar.get_min_stop_level("EURUSD")

# Nếu trả về 0 thì không yêu cầu mức tối thiểu
# Logic xác thực có thể không hoạt động như mong muốn
if desired_points < min_level:  # Always False if min_level=0
    print("Quá gần")
```

**Cách xử lý:** Kiểm tra rõ ràng trường hợp giá trị bằng 0
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Quá gần, mức tối thiểu là {min_level} point")
```

**Lỗi 3: Dùng giá mở lệnh thay vì giá hiện tại**
```python
# LỖI: Khoảng cách tối thiểu tính từ giá HIỆN TẠI, không phải giá mở lệnh
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Nếu giá hiện tại đã dịch chuyển thì SL này có thể vi phạm khoảng cách tối thiểu
```

**Cách xử lý:** Luôn dùng giá thị trường hiện tại
```python
# Với vị thế BUY (kiểm tra theo BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Với vị thế SELL (kiểm tra theo ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Mẹo hữu ích

**Mẹo 1: Tạo helper xác thực SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Xác thực SL/TP đáp ứng yêu cầu về khoảng cách tối thiểu."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Không có giới hạn

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Kiểm tra SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL quá gần: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Kiểm tra TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP quá gần: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Cách dùng
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Mẹo 2: Tự động điều chỉnh về mức tối thiểu**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Đảm bảo SL/TP đáp ứng yêu cầu tối thiểu."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Dùng giá trị lớn hơn giữa mức mong muốn và mức tối thiểu
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Đã điều chỉnh từ {desired_points} lên {actual_points} point (mức tối thiểu của broker)")

    return actual_points

# Cách dùng
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Mẹo 3: Tạo helper đổi point sang giá**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Tính giá SL/TP và đảm bảo khoảng cách tối thiểu."""
    # Lấy mức tối thiểu và điều chỉnh
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Cách dùng
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Giá vào lệnh: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Xem thêm

- [get_symbol_info](get_symbol_info.md) - Lấy tham số symbol, bao gồm giá trị point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mở lệnh BUY kèm SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Sửa SL/TP của vị thế
