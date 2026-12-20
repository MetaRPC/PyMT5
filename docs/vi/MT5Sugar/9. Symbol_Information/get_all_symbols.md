# Lấy tất cả symbol (`get_all_symbols`)

> **Sugar method:** Trả về danh sách đầy đủ tất cả symbol giao dịch hiện có.

**Thông tin API:**

* **Phương thức:** `sugar.get_all_symbols()`
* **Giá trị trả về:** Danh sách tên symbol (string)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Tham số đầu vào

Không yêu cầu tham số.

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `List[str]` | Danh sách tên tất cả symbol hiện có (ví dụ: ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy danh sách đầy đủ các symbol có trên broker
- Dùng cách lấy theo lô có phân trang được tối ưu
- Trả về 100 symbol mỗi trang
- Hiệu quả hơn truy vấn riêng từng symbol

**Cách hoạt động chính:**

- Tự động xử lý phân trang
- Trả về TẤT CẢ symbol (không chỉ các symbol đang hiển thị)
- Lấy 100 symbol trong mỗi request
- Có thể trả về hàng trăm symbol
- Chỉ trả về tên symbol (không có thông tin đầy đủ)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**Chuỗi lời gọi:**

1. Sugar bắt đầu vòng lặp phân trang (page=1, size=100)
2. Sugar gọi Service.get_symbol_params_many() không kèm bộ lọc
3. Service chuyển tiếp yêu cầu đến Account.symbol_params_many()
4. Account gửi request gRPC đến terminal
5. Sugar lấy tên từ từng SymbolParams
6. Tiếp tục phân trang đến khi lấy đủ tất cả symbol
7. Trả về danh sách tên symbol đầy đủ

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Khi nào nên dùng

**Dùng `get_all_symbols()` khi:**

- Tạo giao diện chọn symbol
- Quét tất cả symbol để tìm cơ hội
- Xác thực danh sách symbol
- Tìm hiểu các công cụ hiện có
- Tạo tính năng tự động hoàn thành tên symbol

**Không nên dùng khi:**

- Chỉ cần một số symbol cụ thể (khai báo trực tiếp)
- Chỉ cần các cặp forex (dùng cách lọc)
- Cần đầy đủ thông tin symbol (dùng `get_symbol_info()`)
- Cần kiểm tra một symbol có tồn tại hay không (dùng `is_symbol_available()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Liệt kê tất cả symbol hiện có

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy tất cả symbol
    symbols = await sugar.get_all_symbols()

    print(f"Tổng số symbol hiện có: {len(symbols)}")
    print(f"10 symbol đầu tiên: {symbols[:10]}")

# Kết quả:
# Tổng số symbol hiện có: 358
# 10 symbol đầu tiên: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Ví dụ 2: Chỉ tìm các cặp forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy tất cả symbol
    all_symbols = await sugar.get_all_symbols()

    # Mã tiền tệ forex thường gặp
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Lọc cặp forex (cả hai mã tiền tệ đều nằm trong danh sách phổ biến)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Số cặp forex: {len(forex_pairs)}")
    print(forex_pairs)

# Kết quả:
# Số cặp forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Ví dụ 3: Tìm symbol cụ thể

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy tất cả symbol
    all_symbols = await sugar.get_all_symbols()

    # Tìm các symbol vàng
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Symbol vàng: {gold_symbols}")

    # Tìm các cặp EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Các cặp EUR ({len(eur_pairs)}): {eur_pairs}")

    # Tìm tiền mã hóa
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Tiền mã hóa: {crypto}")
```

---

## Lỗi thường gặp

**Lỗi 1: Mong đợi kết quả đã được sắp xếp**
```python
# Symbol có thể không được sắp xếp theo thứ tự bảng chữ cái
symbols = await sugar.get_all_symbols()
# Thứ tự phụ thuộc vào phản hồi của broker
```

**Cách xử lý:** Tự sắp xếp nếu cần
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Lỗi 2: Không lưu tạm kết quả**
```python
# Lấy lại tất cả symbol nhiều lần sẽ chậm
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Chậm!
    # Thực hiện thao tác với danh sách symbol
```

**Cách xử lý:** Lưu tạm danh sách
```python
# Chỉ lấy một lần
symbols_cache = await sugar.get_all_symbols()

# Dùng danh sách đã lưu
for i in range(10):
    # Dùng symbols_cache
    pass
```

**Lỗi 3: Cho rằng tất cả symbol đều có thể giao dịch**
```python
# Không phải symbol nào cũng có thể giao dịch vào lúc này
symbols = await sugar.get_all_symbols()

# Một số symbol có thể bị tắt hoặc hạn chế
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # May fail!
```

**Cách xử lý:** Trước tiên kiểm tra symbol có thể giao dịch hay không
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Kiểm tra khả năng giao dịch
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Bây giờ có thể giao dịch an toàn
        pass
```

---

## Mẹo hữu ích

**Mẹo 1: Lưu tạm symbol với TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Lấy symbol với cache có thời hạn 1 giờ."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Cách dùng
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Mẹo 2: Nhóm symbol theo loại**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Nhóm symbol thành các danh mục."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Kim loại'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Tiền mã hóa'].append(symbol)
        elif len(symbol) == 6:  # Likely forex
            groups['Forex'].append(symbol)
        else:
            groups['Khác'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} symbol")
```

**Mẹo 3: Tạo tính năng tự động hoàn thành symbol**
```python
async def autocomplete_symbol(prefix: str):
    """Tự động hoàn thành tên symbol."""
    all_symbols = await sugar.get_all_symbols()

    # Tìm kết quả khớp
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Trả về tối đa 10 kết quả khớp

# Cách dùng
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Xem thêm

- [get_symbol_info](get_symbol_info.md) - Lấy đầy đủ tham số symbol
- [is_symbol_available](is_symbol_available.md) - Kiểm tra symbol có tồn tại hay không
- [get_symbol_digits](get_symbol_digits.md) - Lấy số chữ số thập phân của symbol
