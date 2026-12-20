# Tính margin cần thiết (`calculate_required_margin`)

> **Sugar method:** Tính margin cần thiết để mở vị thế với các tham số đã chỉ định.

**Thông tin API:**

* **Phương thức:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Giá trị trả về:** Margin cần thiết theo tiền tệ tài khoản (float)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Có | - | Symbol giao dịch (ví dụ: "EURUSD") |
| `volume` | `float` | Có | - | Volume vị thế tính bằng lot |
| `order_type` | `Optional[int]` | Không | `None` | Enum loại order (mặc định là BUY) |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `float` | Margin cần thiết theo tiền tệ tài khoản (ví dụ: USD) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Tính margin cần để mở vị thế
- Dùng chức năng tính margin tích hợp của MT5
- Tính đến leverage và thông số symbol
- Trả về số tiền theo tiền tệ tài khoản

**Cách hoạt động chính:**

- Mặc định dùng order BUY nếu không chỉ định loại
- Dùng giá thị trường hiện tại (ASK cho BUY, BID cho SELL)
- Công thức: `margin = (volume × contract_size × price) / leverage`
- Bỏ qua tầng Service và gọi trực tiếp Account
- Trả về mức margin thực tế do MT5 tính

**Công thức:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_symbol_tick() để lấy giá hiện tại
2. Sugar xác định giá dựa trên order_type (ASK cho BUY, BID cho SELL)
3. Sugar tạo OrderCalcMarginRequest gồm symbol, type, volume và price
4. Sugar lấy instance Account từ Service
5. Sugar gọi trực tiếp Account.order_calc_margin()
6. Account gửi request gRPC để tính margin
7. Terminal tính chính xác margin cần thiết
8. Trả về giá trị margin dưới dạng float

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Khi nào nên dùng

**Dùng `calculate_required_margin()` khi:**

- Kiểm tra margin có đủ trước khi giao dịch
- Tính khối lượng vị thế tối đa có thể mở
- Tính toán quản lý rủi ro
- Xác thực trước giao dịch
- Theo dõi margin level

**Không nên dùng khi:**

- Không cần margin chính xác (dùng giá trị ước tính)
- Đã biết mức margin gần đúng
- Không bị giới hạn bởi margin
- Cần ưu tiên tốc độ

---

## 🔗 Ví dụ

### Ví dụ 1: Kiểm tra margin trước khi giao dịch

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # Tính margin cần thiết
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Lấy margin khả dụng
    free_margin = await sugar.get_free_margin()

    print(f"Margin cần thiết: ${margin_needed:.2f}")
    print(f"Margin khả dụng: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margin đủ - đang mở vị thế")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Đã mở order: {ticket}")
    else:
        print("Không đủ margin")
        shortage = margin_needed - free_margin
        print(f"Thiếu: ${shortage:.2f}")

# Kết quả:
# Margin cần thiết: $1084.32
# Margin khả dụng: $5000.00
# Margin đủ - đang mở vị thế
# Đã mở order: 123456789
```

### Ví dụ 2: Tính volume tối đa có thể mở

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Lấy margin khả dụng
    free_margin = await sugar.get_free_margin()

    print(f"Margin khả dụng: ${free_margin:.2f}")

    # Tìm volume tối đa bằng thuật toán tìm kiếm nhị phân
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Làm tròn theo bước volume của symbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volume tối đa có thể mở: {best_volume} lot")
    print(f"Margin cần thiết: ${margin_for_best:.2f}")

# Kết quả:
# Margin khả dụng: $5000.00
# Volume tối đa có thể mở: 4.61 lot
# Margin cần thiết: $4998.23
```

### Ví dụ 3: So sánh margin của các symbol khác nhau

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margin cần thiết cho {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Lấy margin khả dụng
    free_margin = await sugar.get_free_margin()
    print(f"\nMargin khả dụng: ${free_margin:.2f}")

    # Tìm symbol cần ít margin nhất
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nSymbol cần ít margin nhất: {cheapest} (${margins[cheapest]:.2f})")

# Kết quả:
# Margin cần thiết cho 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Margin khả dụng: $5000.00
#
# Symbol cần ít margin nhất: EURUSD ($1084.32)
```

---

## Lỗi thường gặp

**Lỗi 1: Không tính đến các vị thế hiện có**
```python
# LỖI: Free margin đã tính đến các vị thế đang mở
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Cách này đúng - free_margin đã được giảm theo các vị thế đang mở
if margin_needed <= free_margin:
    # Có thể mở lệnh an toàn
```

**Lỗi 2: Dùng kết quả tính margin đã cũ**
```python
# LỖI: Giá thay đổi thì margin cũng thay đổi
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Kết quả tính margin lúc này đã cũ
if margin <= free_margin:  # Old margin value
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Cách xử lý:** Tính ngay trước khi giao dịch
```python
# Tính lại margin ngay trước giao dịch
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Thực hiện ngay
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Lỗi 3: Bỏ qua tham số order_type**
```python
# Trong phần lớn trường hợp, margin của BUY/SELL giống nhau
# Nhưng một số symbol có thể có mức margin khác nhau theo hướng giao dịch

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Mặc định là BUY
```

**Cách xử lý:** Chỉ định loại order nếu cần
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Với BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Với SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Mẹo hữu ích

**Mẹo 1: Tạo helper kiểm tra margin**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Kiểm tra margin có đủ cho vị thế hay không."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Cách dùng
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Không thể mở: {e}")
```

**Mẹo 2: Tính margin level sau giao dịch**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Cho biết margin level sẽ thay đổi thế nào sau giao dịch."""
    # Trạng thái hiện tại
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Tính margin bổ sung cần thiết
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Trạng thái giả lập sau giao dịch
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Trạng thái hiện tại:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Ký quỹ khả dụng: ${free_margin:.2f}")
    print(f"  Mức ký quỹ: {margin_level:.2f}%")

    print(f"\nSau khi mở {volume} lot {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Ký quỹ khả dụng: ${new_free_margin:.2f}")
    print(f"  Mức ký quỹ: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nCẢNH BÁO: Margin level sẽ giảm xuống dưới 100%!")

# Cách dùng
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Mẹo 3: Tìm volume phù hợp với margin level mục tiêu**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Tính volume để duy trì margin level mục tiêu."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Tính mức margin bổ sung tối đa được phép
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print("Margin level hiện đã thấp hơn mức mục tiêu")
        return 0.0

    # Tìm khối lượng bằng thuật toán tìm kiếm nhị phân
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Làm tròn theo bước của symbol
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Cách dùng
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Volume an toàn để duy trì margin level 200%: {volume} lot")
```

---

## 📚 Xem thêm

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Lấy margin khả dụng
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Lấy tỷ lệ margin level
- [can_open_position](can_open_position.md) - Xác thực có thể mở vị thế hay không
- [calculate_position_size](calculate_position_size.md) - Tính khối lượng vị thế theo rủi ro
