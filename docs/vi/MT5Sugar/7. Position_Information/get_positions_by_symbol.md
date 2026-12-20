# Lấy vị thế theo symbol (`get_positions_by_symbol`)

> **Sugar method:** Trả về tất cả vị thế của symbol cụ thể.

**Thông tin API:**

* **Phương thức:** `sugar.get_positions_by_symbol(symbol)`
* **Giá trị trả về:** Danh sách vị thế của symbol (có thể rỗng)
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | Danh sách vị thế của symbol (danh sách rỗng nếu không có) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lọc tất cả vị thế đang mở theo symbol
- Trả về danh sách vị thế khớp
- Trả về danh sách rỗng nếu không có kết quả
- So khớp symbol có phân biệt chữ hoa chữ thường

**Cách hoạt động chính:**

- Trả về danh sách (có thể rỗng)
- Yêu cầu symbol khớp chính xác
- Bao gồm cả vị thế BUY và SELL
- Hỗ trợ nhiều vị thế cùng symbol

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders()
2. Sugar lọc position_infos theo symbol
3. Trả về danh sách vị thế khớp
4. Trả về danh sách rỗng nếu không có kết quả

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Khi nào nên dùng

**Dùng `get_positions_by_symbol()` khi:**

- Quản lý vị thế của một symbol cụ thể
- Tính mức độ rủi ro theo symbol
- Đóng tất cả vị thế của symbol
- Triển khai strategy tập trung vào một symbol

**Không nên dùng khi:**

- Cần tất cả vị thế (dùng `get_open_positions()`)
- Chỉ cần số lượng (dùng `count_open_positions(symbol)`)
- Chỉ cần kiểm tra có vị thế hay không (dùng `has_open_position(symbol)`)

---

## 🔗 Ví dụ

### Ví dụ 1: Lấy các vị thế EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy tất cả vị thế EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Không có vị thế EURUSD")
    else:
        print(f"Số vị thế EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lot, "
                  f"${pos.profit:.2f}")

# Kết quả:
# Số vị thế EURUSD: 2
#   #123456: BUY 0.1 lot, $12.50
#   #123457: SELL 0.05 lot, -$3.20
```

### Ví dụ 2: Đóng tất cả vị thế của symbol

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Lấy tất cả vị thế GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Đang đóng {len(positions)} vị thế {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Đã đóng #{pos.ticket}")

    print(f"Đã đóng {closed}/{len(positions)} vị thế")
```

### Ví dụ 3: Phân tích mức độ rủi ro theo symbol

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Tính mức độ rủi ro ròng
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Tính P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Mức độ rủi ro của {symbol}:")
        print(f"  BUY: {buy_volume} lot")
        print(f"  SELL: {sell_volume} lot")
        print(f"  NET: {net_volume:+.2f} lot")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Lỗi thường gặp

**Lỗi 1: Phân biệt chữ hoa chữ thường**
```python
# LỖI: Chữ hoa/chữ thường trong symbol có ý nghĩa
positions = await sugar.get_positions_by_symbol("eurusd")
# Trả về [] nếu các vị thế dùng "EURUSD"
```

**Cách xử lý:** Dùng tên symbol viết hoa
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# hoặc
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Lỗi 2: Cho rằng danh sách không bao giờ rỗng**
```python
# LỖI: Phát sinh lỗi nếu không có vị thế
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError if empty
```

**Cách xử lý:** Kiểm tra danh sách có rỗng hay không
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Không có vị thế EURUSD")
```

**Lỗi 3: Thay đổi danh sách trong khi đang duyệt**
```python
# LỖI: Đóng vị thế trong khi đang duyệt danh sách
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Danh sách không được cập nhật trong lúc duyệt
```

**Cách xử lý:** Lấy danh sách ticket trước
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Mẹo hữu ích

**Mẹo 1: Tính vị thế ròng**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Tính mức độ rủi ro ròng (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"LONG ròng: {net} lot")
elif net < 0:
    print(f"SHORT ròng: {abs(net)} lot")
else:
    print("Không có vị thế ròng (đã hedge)")
```

**Mẹo 2: Tìm vị thế lớn nhất**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Vị thế lớn nhất: #{largest.ticket} ({largest.volume} lot)")
```

**Mẹo 3: Kiểm tra tất cả symbol cùng lúc**
```python
async def analyze_all_symbols(sugar):
    """Phân tích mức độ rủi ro của tất cả symbol đang giao dịch."""
    all_positions = await sugar.get_open_positions()

    # Nhóm theo symbol
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} vị thế, "
              f"{total_volume} lot, ${total_profit:.2f}")
```

---

## 📚 Xem thêm

- [get_open_positions](get_open_positions.md) - Lấy tất cả vị thế
- [get_position_by_ticket](get_position_by_ticket.md) - Lấy vị thế cụ thể
- [count_open_positions](count_open_positions.md) - Đếm vị thế theo symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) - Lợi nhuận theo symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Đóng tất cả vị thế của symbol
