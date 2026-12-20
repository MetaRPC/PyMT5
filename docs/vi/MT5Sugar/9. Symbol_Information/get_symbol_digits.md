# Lấy số chữ số của symbol (`get_symbol_digits`)

> **Sugar method:** Trả về số chữ số thập phân trong giá của symbol.

**Thông tin API:**

* **Phương thức:** `sugar.get_symbol_digits(symbol)`
* **Giá trị trả về:** Số chữ số sau dấu thập phân (số nguyên)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | Số chữ số thập phân (ví dụ: EURUSD có 5, USDJPY có 3, XAUUSD có 2) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy độ chính xác thập phân của giá symbol
- Cần thiết để định dạng giá
- Được dùng trong các phép tính giá
- Giá trị tùy theo broker

**Cách hoạt động chính:**

- Các cặp forex chính thường có 5 chữ số (EURUSD: 1.08432)
- Các cặp JPY thường có 3 chữ số (USDJPY: 149.385)
- Kim loại thường có 2 chữ số (XAUUSD: 2043.50)
- Cần dùng để hiển thị giá chính xác
- Được dùng khi làm tròn giá

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_symbol_integer() với property SYMBOL_DIGITS
2. Service chuyển tiếp yêu cầu đến Account.symbol_info_integer()
3. Account gửi request gRPC kèm enum property
4. Terminal lấy số chữ số của symbol
5. Trả về số nguyên (số chữ số thập phân)

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Khi nào nên dùng

**Dùng `get_symbol_digits()` khi:**

- Định dạng giá để hiển thị
- Làm tròn giá đến độ chính xác hợp lệ
- Tính chênh lệch giá
- Ghi log giá
- Xây dựng bước xác thực giá đầu vào

**Không nên dùng khi:**

- Đã có SymbolInfo (dùng info.digits)
- Dùng symbol khai báo sẵn và đã biết số chữ số
- Không cần định dạng chính xác
- Đang xử lý volume thay vì giá

---

## 🔗 Ví dụ

### Ví dụ 1: Định dạng giá chính xác

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Lấy số chữ số
        digits = await sugar.get_symbol_digits(symbol)

        # Lấy giá hiện tại
        bid = await sugar.get_bid(symbol)

        # Định dạng với độ chính xác phù hợp
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} chữ số)")

# Kết quả:
# EURUSD: 1.08432 (5 chữ số)
# USDJPY: 149.385 (3 chữ số)
# XAUUSD: 2043.50 (2 chữ số)
```

### Ví dụ 2: Làm tròn giá đến độ chính xác hợp lệ

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Người dùng tính giá tùy chỉnh
    calculated_price = 1.084567890123  # Too many decimals

    # Lấy độ chính xác hợp lệ
    digits = await sugar.get_symbol_digits(symbol)

    # Làm tròn đến độ chính xác hợp lệ
    valid_price = round(calculated_price, digits)

    print(f"Giá đã tính: {calculated_price}")
    print(f"Sau khi làm tròn ({digits} chữ số): {valid_price:.{digits}f}")

    # Giờ có thể dùng an toàn trong order
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Kết quả:
# Giá đã tính: 1.084567890123
# Sau khi làm tròn (5 chữ số): 1.08457
```

### Ví dụ 3: Tính giá trị pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Lấy hai mức giá
    price1 = 1.08432
    price2 = 1.08567

    # Lấy số chữ số để xác định kích thước pip
    digits = await sugar.get_symbol_digits(symbol)

    # Tính chênh lệch
    diff = abs(price2 - price1)

    # Đổi sang pip dựa trên số chữ số
    if digits == 5 or digits == 3:
        # Giá có 5 chữ số: 1 pip = 10 point
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Giá có 4 chữ số: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} chữ số):")
    print(f"Giá 1: {price1:.{digits}f}")
    print(f"Giá 2: {price2:.{digits}f}")
    print(f"Chênh lệch: {pips:.1f} pip")

# Kết quả:
# EURUSD (5 chữ số):
# Giá 1: 1.08432
# Giá 2: 1.08567
# Chênh lệch: 13.5 pip
```

---

## Lỗi thường gặp

**Lỗi 1: Ghi cố định số chữ số**
```python
# LỖI: Số chữ số có thể khác nhau tùy broker
price = 1.08432
formatted = f"{price:.5f}"  # Assumes 5 digits

# Hoạt động với một số broker nhưng có thể lỗi với broker khác
```

**Cách xử lý:** Luôn lấy giá trị động
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Lỗi 2: Nhầm số chữ số với point**
```python
# LỖI: digits không phải giá trị point
digits = await sugar.get_symbol_digits("EURUSD")  # Returns 5

# Giá trị này KHÔNG giống point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Cách xử lý:** Lấy point từ SymbolInfo
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Lỗi 3: Dùng sai dấu phân cách thập phân**
```python
# Locale của hệ thống có thể dùng dấu phẩy
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Might print "1,08432" in some locales

# MT5 yêu cầu dấu chấm, không phải dấu phẩy
```

**Cách xử lý:** Buộc dùng dấu chấm
```python
# Luôn dùng dấu chấm cho MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Hoặc dùng cách định dạng tường minh
formatted = "{:.{}f}".format(price, digits)
```

---

## Mẹo hữu ích

**Mẹo 1: Tạo helper định dạng giá**
```python
async def format_price(sugar, symbol, price):
    """Định dạng giá với độ chính xác phù hợp cho symbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Cách dùng
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Mẹo 2: Tạo bộ xác thực giá**
```python
async def validate_price_precision(sugar, symbol, price):
    """Kiểm tra giá có độ chính xác hợp lệ hay không."""
    digits = await sugar.get_symbol_digits(symbol)

    # Làm tròn đến độ chính xác hợp lệ
    rounded = round(price, digits)

    # Kiểm tra giá trị có thay đổi hay không
    if rounded != price:
        print(f"Cảnh báo: Giá {price} được làm tròn thành {rounded:.{digits}f}")
        return rounded

    return price

# Cách dùng
price = 1.084567890  # Too many decimals
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Mẹo 3: Tạo bảng giá cho nhiều symbol**
```python
async def price_table(sugar, symbols):
    """Hiển thị giá đã định dạng cho nhiều symbol."""
    print(f"{'Mã giao dịch':<12} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Cách dùng
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Kết quả:
# Mã giao dịch BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Xem thêm

- [get_symbol_info](get_symbol_info.md) - Lấy đầy đủ thông tin symbol (bao gồm số chữ số)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Lấy giá BID hiện tại
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Lấy giá ASK hiện tại
