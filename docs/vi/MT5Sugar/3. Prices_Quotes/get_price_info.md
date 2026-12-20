# Lấy đầy đủ thông tin giá (`get_price_info`)

> **Phương thức Sugar:** Trả về toàn bộ dữ liệu giá (BID, ASK, Spread, dấu thời gian) trong một lần gọi.

**Thông tin API:**

* **Phương thức:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Giá trị trả về:** Dataclass `PriceInfo` gồm Bid, Ask, Spread, thời gian và mã giao dịch
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Tên mã giao dịch (dùng giá trị mặc định nếu không chỉ định) |

---

## Giá trị trả về

| Trường | Kiểu | Mô tả |
|-------|------|-------------|
| `symbol` | `str` | Tên mã giao dịch |
| `bid` | `float` | Giá BID hiện tại (giá bán) |
| `ask` | `float` | Giá ASK hiện tại (giá mua) |
| `spread` | `float` | Spread hiện tại (Ask - Bid) |
| `time` | `datetime` | Dấu thời gian của giá |

---

## 🏛️ Nội dung chính

**Chức năng:**

- Lấy toàn bộ dữ liệu tick từ MT5 terminal
- Tự động tính Spread
- Trả về dataclass PriceInfo có cấu trúc rõ ràng
- Dùng mã giao dịch mặc định nếu không chỉ định

**Đặc điểm chính:**

- Phát sinh `ValueError` nếu không chỉ định mã giao dịch và chưa đặt mã giao dịch mặc định
- Trả về dữ liệu thị trường theo thời gian thực
- Spread được tính toán, không lấy từ trường Spread của terminal

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_price_info()
    ↓ gọi
MT5Service.get_symbol_tick()
    ↓ gọi
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar xác thực mã giao dịch (dùng giá trị mặc định hoặc phát sinh lỗi)
2. Service lấy tick thông qua tầng Account
3. Tài khoản gửi request gRPC đến terminal
4. Sugar bọc kết quả trong dataclass PriceInfo cùng Spread đã tính

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Khi nào nên dùng

**Dùng `get_price_info()` khi:**

- Cần toàn bộ thông tin giá kèm dấu thời gian
- Đang xây dựng hệ thống theo dõi giá
- Cần ghi log dữ liệu giá kèm thời điểm chính xác
- Muốn nhận dữ liệu có cấu trúc thay vì gọi riêng từng giá trị

**Không nên dùng khi:**

- Chỉ cần BID hoặc ASK (dùng `get_bid()` hoặc `get_ask()`)
- Chỉ cần Spread (dùng `get_spread()`)
- Cần cập nhật streaming (dùng stream lợi nhuận vị thế)

---

## 🔗 Ví dụ

### Ví dụ 1: Thông tin giá cơ bản

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Lấy đầy đủ thông tin giá
    price = await sugar.get_price_info()

    print(f"Mã giao dịch: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Thời gian: {price.time}")

    await sugar.disconnect()

# Kết quả:
# Mã giao dịch: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Thời gian: 2026-02-03 14:23:15
```

### Ví dụ 2: Giá của mã giao dịch cụ thể

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Lấy giá của nhiều mã giao dịch
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"Spread EURUSD: {eurusd.spread:.5f}")
    print(f"Spread GBPUSD: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Ví dụ 3: Hệ thống ghi log giá

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ghi log giá mỗi 5 giây
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Lỗi thường gặp

**Lỗi 1: Chưa đặt mã giao dịch mặc định**
```python
# LỖI: Chưa chỉ định mã giao dịch
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Raises ValueError
```

**Cách khắc phục:** Luôn chỉ định mã giao dịch hoặc đặt giá trị mặc định
```python
# Cách 1: Đặt mã giao dịch mặc định
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Cách 2: Truyền mã giao dịch trực tiếp
price = await sugar.get_price_info("EURUSD")
```

**Lỗi 2: Dùng dữ liệu giá cũ**
```python
# Giá là snapshot, không được cập nhật liên tục
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Hiển thị giá cũ từ 60 giây trước
```

**Cách khắc phục:** Luôn lấy dữ liệu mới trước khi sử dụng
```python
# Lấy snapshot mới khi cần
price = await sugar.get_price_info()
print(price.bid)  # Giá hiện tại
```

---

## Mẹo hữu ích

**Mẹo 1: Dữ liệu có cấu trúc giúp truy cập dễ dàng**

```python
price = await sugar.get_price_info()

# Truy cập các trường dễ dàng
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Mẹo 2: Dùng để xác minh giá**

```python
price = await sugar.get_price_info()

# Kiểm tra Spread có quá rộng không
if price.spread > 0.0005:  # 5 pips cho EURUSD
    print(f"Cảnh báo: Phát hiện Spread rộng ({price.spread})")
```

**Mẹo 3: Kết hợp với thông tin mã giao dịch**

```python
# Lấy giá và tính theo tiền tệ của tài khoản
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Dùng số chữ số của mã giao dịch để định dạng giá chính xác
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Xem thêm

- [get_bid](get_bid.md) - Chỉ lấy giá BID
- [get_ask](get_ask.md) - Chỉ lấy giá ASK
- [get_spread](get_spread.md) - Chỉ lấy Spread
- [wait_for_price](wait_for_price.md) - Chờ cập nhật giá có thời gian chờ
