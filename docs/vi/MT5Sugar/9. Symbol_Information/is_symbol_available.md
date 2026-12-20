# Kiểm tra symbol có khả dụng không (`is_symbol_available`)

> **Sugar method:** Kiểm tra symbol giao dịch có tồn tại và khả dụng hay không.

**Thông tin API:**

* **Phương thức:** `sugar.is_symbol_available(symbol)`
* **Giá trị trả về:** Boolean cho biết symbol có tồn tại hay không
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Có | - | Symbol giao dịch cần kiểm tra (ví dụ: "EURUSD") |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `bool` | `True` nếu symbol tồn tại và khả dụng, nếu không thì `False` |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Kiểm tra symbol có tồn tại trên broker hay không
- Xác nhận symbol hiện đang khả dụng
- Xác thực nhanh trước khi giao dịch
- Trả về boolean (True/False)

**Cách hoạt động chính:**

- Trả về False nếu symbol không tồn tại
- Trả về False nếu symbol bị tắt
- Tên symbol phân biệt chữ hoa chữ thường
- Truy vấn đơn nhanh (không theo lô)
- KHÔNG kiểm tra symbol có giao dịch được hay không (chỉ kiểm tra sự tồn tại)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.symbol_exist() kèm tên symbol
2. Service chuyển tiếp yêu cầu đến Account.symbol_exist()
3. Account gửi request gRPC đến terminal
4. Terminal kiểm tra symbol có tồn tại hay không
5. Trả về tuple (exists: bool, unknown)
6. Sugar lấy và trả về giá trị boolean exists

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Khi nào nên dùng

**Dùng `is_symbol_available()` khi:**

- Xác thực dữ liệu người dùng trước khi giao dịch
- Kiểm tra symbol tồn tại trước khi lấy thông tin
- Ngăn lỗi trong vòng lặp giao dịch
- Xác thực symbol trong cấu hình
- Xây dựng ứng dụng giao dịch an toàn

**Không nên dùng khi:**

- Đã biết symbol tồn tại (bỏ qua bước kiểm tra)
- Cần đầy đủ thông tin symbol (dùng `get_symbol_info()`)
- Cần liệt kê tất cả symbol (dùng `get_all_symbols()`)
- Symbol được khai báo sẵn và đã biết là hợp lệ

---

## 🔗 Ví dụ

### Ví dụ 1: Xác thực symbol trước khi giao dịch

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Kiểm tra symbol có tồn tại hay không
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} khả dụng")

        # Có thể giao dịch an toàn
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Đã đặt order: {ticket}")
    else:
        print(f"{symbol} không khả dụng trên broker này")

# Kết quả:
# EURUSD khả dụng
# Đã đặt order: 123456789
```

### Ví dụ 2: Xác thực dữ liệu người dùng nhập

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Người dùng nhập symbol
    user_symbol = input("Nhập symbol: ").upper()

    # Xác thực
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Lỗi: '{user_symbol}' không khả dụng")
        print("Hãy kiểm tra tên symbol rồi thử lại")
        return

    # Tiếp tục với symbol hợp lệ
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Ví dụ tương tác:
# Nhập symbol: FAKEUSD
# Lỗi: 'FAKEUSD' không khả dụng
# Hãy kiểm tra tên symbol rồi thử lại
```

### Ví dụ 3: Xác thực danh sách symbol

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

    # Watchlist của người dùng
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Xác thực tất cả symbol
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Symbol hợp lệ ({len(valid_symbols)}): {valid_symbols}")
    print(f"Symbol không hợp lệ ({len(invalid_symbols)}): {invalid_symbols}")

# Kết quả:
# Symbol hợp lệ (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Symbol không hợp lệ (1): ['FAKEUSD']
```

---

## Lỗi thường gặp

**Lỗi 1: Phân biệt chữ hoa chữ thường**
```python
# LỖI: Chữ hoa/chữ thường trong symbol có ý nghĩa
exists = await sugar.is_symbol_available("eurusd")
# Trả về False nếu broker dùng "EURUSD"
```

**Cách xử lý:** Luôn dùng chữ hoa
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Lỗi 2: Cho rằng khả dụng đồng nghĩa với giao dịch được**
```python
# Symbol tồn tại nhưng có thể hiện không giao dịch được
if await sugar.is_symbol_available("EURUSD"):
    # Symbol tồn tại nhưng có thể:
    # - Thị trường đóng cửa
    # - Giao dịch bị tắt
    # - Không đủ margin
    await sugar.buy_market("EURUSD", volume=0.1)  # Vẫn có thể thất bại
```

**Cách xử lý:** Xử lý riêng lỗi giao dịch
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Giao dịch thất bại: {e}")
```

**Lỗi 3: Kiểm tra trước mỗi thao tác**
```python
# Các bước kiểm tra thừa
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**Cách xử lý:** Chỉ kiểm tra một lần rồi tiếp tục
```python
# Xác thực một lần
if await sugar.is_symbol_available("EURUSD"):
    # Các lần gọi tiếp theo sẽ hoạt động
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Mẹo hữu ích

**Mẹo 1: Xác thực và dùng phương án dự phòng**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Thử symbol chính, chuyển sang symbol dự phòng nếu không khả dụng."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} không khả dụng, dùng {fallback}")
        return fallback
    else:
        raise ValueError(f"Cả {primary} và {fallback} đều không khả dụng")

# Cách dùng
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Mẹo 2: Tạo helper xác thực theo lô**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Xác thực nhiều symbol một cách hiệu quả."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Cách dùng
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Hợp lệ: {valid}")
print(f"Không hợp lệ: {invalid}")
```

**Mẹo 3: Tạo getter symbol an toàn**
```python
async def get_symbol_info_safe(symbol: str):
    """Lấy thông tin symbol sau khi kiểm tra sự tồn tại."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' không khả dụng")

    return await sugar.get_symbol_info(symbol)

# Cách dùng
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Đã lấy thông tin: {info.name}")
except ValueError as e:
    print(f"Lỗi: {e}")
```

---

## 📚 Xem thêm

- [get_symbol_info](get_symbol_info.md) - Lấy đầy đủ thông tin symbol
- [get_all_symbols](get_all_symbols.md) - Liệt kê tất cả symbol hiện có
- [get_symbol_digits](get_symbol_digits.md) - Lấy số chữ số thập phân
