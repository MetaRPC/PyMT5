# Tính khối lượng vị thế (`calculate_position_size`)

> **Sugar method:** Tính khối lượng vị thế phù hợp dựa trên tỷ lệ rủi ro tài khoản và Stop Loss.

**Thông tin API:**

* **Phương thức:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Giá trị trả về:** Khối lượng vị thế tính bằng lot (float)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Có | - | Symbol giao dịch (ví dụ: "EURUSD") |
| `risk_percent` | `float` | Có | - | Rủi ro tính theo phần trăm số dư (ví dụ: 2.0 tương ứng 2%) |
| `sl_pips` | `float` | Có | - | Khoảng cách Stop Loss tính bằng pip |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `float` | Khối lượng vị thế phù hợp tính bằng lot, đã điều chỉnh theo giới hạn của symbol |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Tính khối lượng vị thế dựa trên tỷ lệ rủi ro cố định
- Dùng công thức quản lý rủi ro forex tiêu chuẩn
- Tự động điều chỉnh theo giới hạn volume của symbol
- Trả về volume có thể dùng ngay trong order

**Cách hoạt động chính:**

- Công thức: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Giá trị pip được tính như sau: `point × 10 × contract_size`
- Làm tròn theo volume_step của symbol
- Giới hạn trong khoảng volume_min và volume_max
- Tính dựa trên số dư tài khoản hiện tại

**Công thức quản lý rủi ro:**

1. Tính số tiền rủi ro theo tiền tệ tài khoản
2. Tính giá trị pip cho 1 lot
3. Tính volume = risk_amount / (sl_pips × pip_value)
4. Làm tròn và giới hạn theo các mức của symbol

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**Chuỗi lời gọi:**

1. Sugar gọi get_balance() để lấy số dư hiện tại
2. Sugar gọi get_symbol_info() để lấy tham số symbol
3. Sugar tính risk_amount từ số dư và risk_percent
4. Sugar tính pip_value dựa trên point và contract_size
5. Sugar tính volume thô theo công thức
6. Sugar làm tròn volume theo volume_step
7. Sugar giới hạn volume trong khoảng volume_min và volume_max
8. Trả về volume cuối cùng

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Sử dụng: get_balance (dòng 386), get_symbol_info (dòng 1615)

---

## Khi nào nên dùng

**Dùng `calculate_position_size()` khi:**

- Triển khai quản lý rủi ro theo tỷ lệ cố định
- Xây dựng hệ thống giao dịch tự động
- Tính khối lượng vị thế an toàn
- Xác định khối lượng dựa trên rủi ro
- Tuân thủ quy tắc quản lý vốn

**Không nên dùng khi:**

- Dùng lot cố định
- Tự xác định khối lượng vị thế thủ công
- Không dùng Stop Loss
- Cần phép tính rủi ro phức tạp hơn
- Khối lượng vị thế đã được xác định trước

---

## 🔗 Ví dụ

### Ví dụ 1: Rủi ro cơ bản 2% cho mỗi giao dịch

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Rủi ro 2% cho mỗi giao dịch
    sl_pips = 50  # Stop Loss 50 pip

    # Tính khối lượng vị thế
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Lấy thông tin tài khoản
    balance = await sugar.get_balance()

    print(f"Số dư tài khoản: ${balance:.2f}")
    print(f"Rủi ro mỗi giao dịch: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Mức SL: {sl_pips} pip")
    print(f"Khối lượng vị thế: {volume} lot")

    # Đặt order với khối lượng đã tính
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Đã đặt order: {ticket}")

# Kết quả:
# Số dư tài khoản: $10000.00
# Rủi ro mỗi giao dịch: 2.0% = $200.00
# Mức SL: 50 pip
# Khối lượng vị thế: 0.4 lot
# Đã đặt order: 123456789
```

### Ví dụ 2: Các mức rủi ro khác nhau

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Thử các mức rủi ro khác nhau
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Khối lượng vị thế {symbol} với SL {sl_pips} pip:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  Rủi ro {risk_pct}%: {volume} lot")

# Kết quả:
# Khối lượng vị thế EURUSD với SL 30 pip:
#   Rủi ro 0.5%: 0.17 lot
#   Rủi ro 1.0%: 0.33 lot
#   Rủi ro 2.0%: 0.67 lot
#   Rủi ro 5.0%: 1.67 lot
```

### Ví dụ 3: Stop Loss hẹp và rộng

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Các mức Stop Loss khác nhau
    stop_losses = [20, 50, 100, 200]

    print(f"Khối lượng vị thế với mức rủi ro {risk_percent}%:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL {sl_pips} pip: {volume} lot")

# Kết quả:
# Khối lượng vị thế với mức rủi ro 2.0%:
#   SL 20 pip: 1.0 lot
#   SL 50 pip: 0.4 lot
#   SL 100 pip: 0.2 lot
#   SL 200 pip: 0.1 lot
```

---

## Lỗi thường gặp

**Lỗi 1: Dùng point thay vì pip**
```python
# LỖI: sl_pips nhận giá trị pip, không phải point
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Tính theo 200 pip thay vì 20 pip, khiến volume nhỏ hơn 10 lần
```

**Cách xử lý:** Đổi point sang pip
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Lỗi 2: Không kiểm tra volume tối thiểu**
```python
# SL quá hẹp hoặc mức rủi ro thấp có thể cho volume nhỏ hơn mức tối thiểu
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Trả về volume_min (0.01) ngay cả khi kết quả tính được là 0.001
```

**Cách xử lý:** Kiểm tra giá trị nhận được
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Cảnh báo: Đang dùng volume tối thiểu {volume}")
    print("Hãy cân nhắc tăng risk% hoặc nới rộng Stop Loss")
```

**Lỗi 3: Số dư thay đổi trong quá trình giao dịch**
```python
# Volume được tính dựa trên số dư ban đầu
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Sau một số giao dịch, số dư đã thay đổi
# Nhưng vẫn dùng kết quả tính volume cũ
await sugar.buy_market("EURUSD", volume=volume)  # May risk more/less than 2%
```

**Cách xử lý:** Tính lại trước mỗi giao dịch
```python
# Luôn tính lại trước mỗi giao dịch
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Dùng ngay kết quả vừa tính
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Mẹo hữu ích

**Mẹo 1: Tạo bộ tính khối lượng an toàn kèm xác thực**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Tính khối lượng vị thế kèm bước xác thực."""
    # Tính toán
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Lấy các giới hạn
    info = await sugar.get_symbol_info(symbol)

    # Kiểm tra có đang ở mức tối thiểu hay không
    if volume == info.volume_min:
        print(f"CẢNH BÁO: Đang ở mức volume tối thiểu {volume}")
        print(f"Rủi ro thực tế có thể cao hơn {risk_pct}%")

    # Kiểm tra có đang ở mức tối đa hay không
    if volume == info.volume_max:
        print(f"CẢNH BÁO: Đang ở mức volume tối đa {volume}")
        print(f"Rủi ro vượt quá {risk_pct}% - hãy giảm rủi ro hoặc nới rộng SL")

    return volume

# Cách dùng
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Mẹo 2: Tính mức rủi ro thực tế bằng tiền**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Tính và hiển thị mức rủi ro bằng tiền."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Lấy thông tin symbol
    info = await sugar.get_symbol_info(symbol)

    # Tính giá trị pip
    pip_value = info.point * 10 * info.contract_size

    # Tính mức rủi ro bằng tiền
    dollar_risk = sl_pips * pip_value * volume

    print(f"Số dư: ${balance:.2f}")
    print(f"Rủi ro: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lot")
    print(f"SL: {sl_pips} pip")
    print(f"Rủi ro thực tế: ${dollar_risk:.2f}")

# Cách dùng
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Mẹo 3: Phân bổ rủi ro cho nhiều vị thế**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Phân bổ tổng rủi ro đồng đều cho nhiều vị thế."""
    # Chia đều mức rủi ro
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Cách dùng
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Mỗi vị thế chịu rủi ro 2% (6% / 3 vị thế)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lot")
```

---

## 📚 Xem thêm

- [calculate_required_margin](calculate_required_margin.md) - Tính margin cần thiết cho vị thế
- [can_open_position](can_open_position.md) - Kiểm tra có thể mở vị thế hay không
- [get_balance](../2.%20Account_Properties/get_balance.md) - Lấy số dư tài khoản
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Lấy tham số symbol
