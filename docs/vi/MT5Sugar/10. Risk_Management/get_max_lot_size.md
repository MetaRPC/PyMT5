# Lấy kích thước lot tối đa (`get_max_lot_size`)

> **Sugar method:** Trả về khối lượng vị thế tối đa được phép cho symbol giao dịch.

**Thông tin API:**

* **Phương thức:** `sugar.get_max_lot_size(symbol)`
* **Giá trị trả về:** Volume tối đa tính bằng lot (float)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | Volume tối đa tính bằng lot (ví dụ: 100.0 với phần lớn cặp forex) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy kích thước lot tối đa mà broker cho phép
- Giới hạn tùy theo symbol
- Cần thiết để xác thực volume
- Là một phần trong tham số giao dịch của symbol

**Cách hoạt động chính:**

- Trả về mức tối đa do broker quy định
- Với các cặp forex chính thường là 100.0 lot
- Có thể thay đổi tùy loại symbol
- Vượt quá giới hạn sẽ khiến order bị từ chối
- Tương đương SymbolInfo.volume_max

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_symbol_double() với property SYMBOL_VOLUME_MAX
2. Service chuyển tiếp yêu cầu đến Account.symbol_info_double()
3. Account gửi request gRPC kèm enum property
4. Terminal lấy volume tối đa của symbol
5. Trả về giá trị float (số lot tối đa)

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Khi nào nên dùng

**Dùng `get_max_lot_size()` khi:**

- Xác thực khối lượng vị thế lớn
- Tạo bộ xác thực khối lượng vị thế
- Kiểm tra giới hạn giao dịch
- Giới hạn volume đã tính
- Xây dựng hệ thống quản lý rủi ro

**Không nên dùng khi:**

- Đã có SymbolInfo (dùng info.volume_max)
- Giao dịch vị thế nhỏ (khó vượt giới hạn)
- Đã khai báo sẵn và biết mức tối đa
- Không cần xác thực volume

---

## 🔗 Ví dụ

### Ví dụ 1: Kiểm tra kích thước lot tối đa

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Kích thước lot tối đa:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lot")

# Kết quả:
# Kích thước lot tối đa:
#   EURUSD: 100.0 lot
#   XAUUSD: 50.0 lot
#   BTCUSD: 10.0 lot
```

### Ví dụ 2: Xác thực volume trước khi giao dịch

```python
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
    desired_volume = 150.0  # Quá lớn

    # Lấy mức tối đa
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"LỖI: {desired_volume} lot vượt quá mức tối đa {max_volume}")
        print(f"Giảm xuống mức tối đa: {max_volume}")
        desired_volume = max_volume

    # Bây giờ có thể giao dịch an toàn
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Đã đặt order: {ticket} ({desired_volume} lot)")

# Kết quả:
# LỖI: 150.0 lot vượt quá mức tối đa 100.0
# Giảm xuống mức tối đa: 100.0
# Đã đặt order: 123456789 (100.0 lot)
```

### Ví dụ 3: Giới hạn volume đã tính

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Tính khối lượng vị thế dựa trên rủi ro
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Rủi ro cao
        sl_pips=10  # SL hẹp
    )

    print(f"Volume đã tính: {calculated_volume} lot")

    # Lấy các giới hạn
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Giới hạn trong khoảng cho phép
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume đã được giới hạn ở mức: {final_volume} lot")

    # Giao dịch với volume an toàn
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Đã đặt order: {ticket}")

# Kết quả:
# Volume đã tính: 200.0 lot
# Volume đã được giới hạn ở mức: 100.0 lot
# Đã đặt order: 123456789
```

---

## Lỗi thường gặp

**Lỗi 1: Cho rằng mọi symbol đều có cùng mức tối đa**
```python
# LỖI: Mức tối đa thay đổi tùy symbol
max_forex = 100.0  # Hardcoded for forex

# Tiền mã hóa có thể có mức tối đa khác
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**Cách xử lý:** Luôn lấy giá trị động
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Lỗi 2: Không kiểm tra cả mức tối thiểu**
```python
# Chỉ kiểm tra mức tối đa
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Nhưng mức tối thiểu có thể là 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**Cách xử lý:** Kiểm tra cả mức tối thiểu và tối đa
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Lỗi 3: Vượt giới hạn do sai số làm tròn nhỏ**
```python
# Kết quả tính có thể vượt nhẹ do sai số số thực
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Phép so sánh chính xác có thể không đạt
if calculated > max_vol:
    # Làm tròn xuống không cần thiết
```

**Cách xử lý:** Trước tiên làm tròn theo bước volume
```python
info = await sugar.get_symbol_info("EURUSD")

# Làm tròn theo bước
volume = round(calculated / info.volume_step) * info.volume_step

# Sau đó giới hạn trong khoảng
volume = min(volume, info.volume_max)
```

---

## Mẹo hữu ích

**Mẹo 1: Tạo helper xác thực volume**
```python
async def validate_volume(sugar, symbol, volume):
    """Xác thực và điều chỉnh volume theo các giới hạn."""
    info = await sugar.get_symbol_info(symbol)

    # Làm tròn theo bước
    volume = round(volume / info.volume_step) * info.volume_step

    # Giới hạn trong phạm vi cho phép
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Cách dùng
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Đã điều chỉnh từ {desired} thành {safe_volume}")
```

**Mẹo 2: Lấy tất cả giới hạn volume**
```python
async def get_volume_constraints(sugar, symbol):
    """Lấy tất cả giới hạn liên quan đến volume."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Cách dùng
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Khoảng volume: {constraints['range']}")
print(f"Bước: {constraints['step']}")
print(f"Số giá trị có thể dùng: {constraints['step_count']}")

# Kết quả:
# Khoảng volume: 0.01 - 100.0
# Bước: 0.01
# Số giá trị có thể dùng: 9991
```

**Mẹo 3: Tạo bộ tính volume an toàn**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Tính volume và đảm bảo tuân thủ mọi giới hạn."""
    info = await sugar.get_symbol_info(symbol)

    # Làm tròn theo bước
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Giới hạn trong phạm vi cho phép
    if volume < info.volume_min:
        print(f"Volume {desired_volume} thấp hơn mức tối thiểu {info.volume_min}, dùng mức tối thiểu")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} cao hơn mức tối đa {info.volume_max}, dùng mức tối đa")
        volume = info.volume_max

    # Kiểm tra lần cuối
    if volume != desired_volume:
        print(f"Volume đã điều chỉnh: {desired_volume} → {volume}")

    return volume

# Cách dùng
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Kết quả: Volume 150.0 cao hơn mức tối đa 100.0, dùng mức tối đa
# Kết quả: Volume đã điều chỉnh: 150.0 → 100.0
```

---

## 📚 Xem thêm

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Lấy đầy đủ thông tin symbol (bao gồm volume_max)
- [calculate_position_size](calculate_position_size.md) - Tính khối lượng vị thế theo rủi ro
- [can_open_position](can_open_position.md) - Xác thực có thể mở vị thế hay không
