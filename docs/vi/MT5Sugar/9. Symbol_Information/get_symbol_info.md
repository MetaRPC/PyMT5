# Lấy thông tin symbol (`get_symbol_info`)

> **Sugar method:** Trả về đầy đủ tham số giao dịch của symbol.

**Thông tin API:**

* **Phương thức:** `sugar.get_symbol_info(symbol)`
* **Giá trị trả về:** Dataclass `SymbolInfo` chứa các tham số giao dịch
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Có | - | Symbol giao dịch (ví dụ: "EURUSD") |

---

## Giá trị trả về

Dataclass `SymbolInfo` có các field sau:

| Field | Kiểu | Mô tả |
|-------|------|-------------|
| `name` | `str` | Tên symbol |
| `bid` | `float` | Giá BID hiện tại |
| `ask` | `float` | Giá ASK hiện tại |
| `spread` | `int` | Spread hiện tại tính bằng point |
| `digits` | `int` | Số chữ số thập phân của giá |
| `point` | `float` | Mức thay đổi giá tối thiểu (EURUSD là 0.00001) |
| `volume_min` | `float` | Volume tối thiểu tính bằng lot |
| `volume_max` | `float` | Volume tối đa tính bằng lot |
| `volume_step` | `float` | Bước volume (ví dụ: 0.01) |
| `contract_size` | `float` | Kích thước hợp đồng (100.000 với forex tiêu chuẩn) |

**Phát sinh:**

- `ValueError` nếu không tìm thấy symbol

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy đầy đủ tham số symbol chỉ trong một lần gọi
- Trả về object `SymbolInfo` có cấu trúc
- Hiệu quả hơn nhiều lần gọi riêng biệt
- Bao gồm giá hiện tại và các giới hạn giao dịch

**Cách hoạt động chính:**

- Phát sinh ValueError nếu symbol không tồn tại
- Trả về giá hiện tại (bid/ask)
- Bao gồm giới hạn volume để xác thực
- Có kích thước hợp đồng để tính margin/pip

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_symbol_params_many() kèm bộ lọc symbol
2. Service chuyển tiếp yêu cầu đến Account.symbol_params_many()
3. Account gửi request gRPC đến terminal
4. Sugar lấy 10 field chính từ SymbolParams
5. Trả về dataclass `SymbolInfo`

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Khi nào nên dùng

**Dùng `get_symbol_info()` khi:**

- Cần nhiều tham số của symbol
- Cần xác thực volume trước khi giao dịch
- Cần tính giá trị pip
- Cần định dạng giá với số chữ số chính xác
- Cần kiểm tra các giới hạn giao dịch

**Không nên dùng khi:**

- Chỉ cần giá hiện tại (dùng `get_bid()`/`get_ask()`)
- Chỉ cần một tham số (dùng method tương ứng)
- Cần tất cả symbol (dùng `get_all_symbols()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Thông tin symbol cơ bản

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy thông tin EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} point")
    print(f"Số chữ số: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Giới hạn volume: {info.volume_min} - {info.volume_max}")
    print(f"Bước volume: {info.volume_step}")
    print(f"Kích thước hợp đồng: {info.contract_size}")

# Kết quả:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 point
# Số chữ số: 5
# Point: 0.00001
# Giới hạn volume: 0.01 - 100.0
# Bước volume: 0.01
# Kích thước hợp đồng: 100000.0
```

### Ví dụ 2: Xác thực volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Lấy thông tin symbol
    info = await sugar.get_symbol_info(symbol)

    # Xác thực volume
    if desired_volume < info.volume_min:
        print(f"Volume quá nhỏ (tối thiểu: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume quá lớn (tối đa: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Làm tròn đến bước gần nhất
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume đã điều chỉnh: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Bây giờ có thể giao dịch an toàn
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Ví dụ 3: Tính giá trị pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Tính giá trị pip cho 1 lot
    # Với forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"Giá trị pip của {symbol} (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Kích thước hợp đồng: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Với khối lượng 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} mỗi pip")

# Kết quả:
# Giá trị pip của EURUSD (1 lot):
#   Point: 1e-05
#   Kích thước hợp đồng: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 mỗi pip
```

---

## Lỗi thường gặp

**Lỗi 1: Không xử lý ValueError**
```python
# LỖI: Symbol không tồn tại
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Cách xử lý:** Dùng try-except hoặc kiểm tra trước
```python
# Trước tiên kiểm tra symbol có tồn tại hay không
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Lỗi 2: Dùng giá đã cũ**
```python
# Giá trong SymbolInfo là ảnh chụp tại thời điểm truy vấn
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# Lúc này info.bid và info.ask đã cũ 60 giây!
```

**Cách xử lý:** Làm mới thông tin hoặc dùng get_bid()/get_ask()
```python
# Để lấy giá hiện tại, dùng các method chuyên biệt
current_bid = await sugar.get_bid("EURUSD")

# Hoặc làm mới thông tin symbol
info = await sugar.get_symbol_info("EURUSD")
```

**Lỗi 3: Nhầm point với pip**
```python
# Point != pip
info = await sugar.get_symbol_info("EURUSD")

# Point = mức thay đổi giá tối thiểu (0.00001)
# Pip = 10 point (0.0001)

# Tính pip từ point
spread_pips = info.spread / 10  # Convert points to pips
```

---

## Mẹo hữu ích

**Mẹo 1: Định dạng giá chính xác**
```python
info = await sugar.get_symbol_info("EURUSD")

# Dùng số chữ số để định dạng
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Giá: {formatted}")  # 1.08432 (5 chữ số thập phân)
```

**Mẹo 2: Xác thực và điều chỉnh volume**
```python
def adjust_volume(desired, info):
    """Điều chỉnh khối lượng theo giới hạn của mã giao dịch."""
    # Giới hạn trong khoảng min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Làm tròn theo bước
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Mẹo 3: Lưu tạm thông tin symbol**
```python
# Lưu tạm thông tin các symbol thường dùng
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Lấy thông tin mã giao dịch từ bộ nhớ đệm."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Dùng thông tin đã lưu
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Xem thêm

- [get_all_symbols](get_all_symbols.md) - Liệt kê tất cả symbol hiện có
- [is_symbol_available](is_symbol_available.md) - Kiểm tra symbol có tồn tại hay không
- [get_symbol_digits](get_symbol_digits.md) - Chỉ lấy số chữ số thập phân
- [get_min_stop_level](get_min_stop_level.md) - Lấy khoảng cách SL/TP tối thiểu
