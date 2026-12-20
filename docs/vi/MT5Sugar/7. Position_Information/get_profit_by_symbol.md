# Lấy lợi nhuận theo symbol (`get_profit_by_symbol`)

> **Sugar method:** Trả về tổng lãi/lỗ chưa thực hiện của symbol cụ thể.

**Thông tin API:**

* **Phương thức:** `sugar.get_profit_by_symbol(symbol)`
* **Giá trị trả về:** Tổng P&L thả nổi của symbol dưới dạng float
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | Tổng P&L thả nổi của symbol theo tiền tệ tài khoản (số dương = lãi, số âm = lỗ) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Cộng lãi/lỗ của tất cả vị thế thuộc symbol được chỉ định
- Trả về tổng P&L chưa thực hiện của symbol đó
- Trả về 0.0 nếu symbol không có vị thế
- Giá trị được tính theo tiền tệ tài khoản

**Cách hoạt động chính:**

- So khớp symbol có phân biệt chữ hoa chữ thường
- Bao gồm cả vị thế BUY và SELL
- Trả về 0.0 nếu không có vị thế khớp
- Chỉ tính P&L thả nổi (chưa thực hiện)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders()
2. Sugar lọc position_infos theo symbol
3. Cộng pos.profit của các vị thế khớp
4. Trả về tổng (0.0 nếu không có vị thế khớp)

**Các file liên quan:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Khi nào nên dùng

**Dùng `get_profit_by_symbol()` khi:**

- Theo dõi kết quả của từng symbol
- Quản lý rủi ro theo symbol
- So sánh lợi nhuận giữa các symbol
- Triển khai strategy tập trung vào symbol

**Không nên dùng khi:**

- Cần tổng lợi nhuận của tất cả symbol (dùng `get_total_profit()`)
- Cần lợi nhuận của một vị thế cụ thể (dùng position.profit)
- Cần lợi nhuận đã thực hiện (dùng các method lịch sử)

---

## 🔗 Ví dụ

### Ví dụ 1: P&L cơ bản theo symbol

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy lợi nhuận của EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD lãi: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD lỗ: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD hòa vốn hoặc không có vị thế")
```

### Ví dụ 2: So sánh kết quả giữa các symbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Kết quả theo symbol:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "lãi" if profit > 0 else "lỗ"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: không có vị thế")
```

### Ví dụ 3: Stop Loss riêng theo symbol

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Đóng EURUSD nếu khoản lỗ vượt quá $50

    # Mở vị thế EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Đang theo dõi {symbol}, mức lỗ tối đa ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Đã chạm mức lỗ tối đa, đang đóng tất cả vị thế {symbol}")

            # Đóng tất cả vị thế của symbol
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Đã đóng {closed} vị thế {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Lỗi thường gặp

**Lỗi 1: Symbol phân biệt chữ hoa chữ thường**
```python
# LỖI: Chữ hoa/chữ thường trong symbol có ý nghĩa
profit = await sugar.get_profit_by_symbol("eurusd")
# Trả về 0.0 nếu các vị thế dùng "EURUSD"
```

**Cách xử lý:** Dùng symbol viết hoa
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Lỗi 2: Mong đợi None thay vì 0**
```python
# Trả về 0.0 nếu không có vị thế, không phải None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("Có lãi/lỗ")
```

**Cách xử lý:** So sánh rõ ràng
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD không có P&L ròng hoặc không có vị thế")
```

**Lỗi 3: Không kiểm tra vị thế có tồn tại hay không**
```python
# Lấy lợi nhuận của symbol không có vị thế
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Trả về 0.0, không thể phân biệt giữa:
# 1. Không có vị thế
# 2. Vị thế đang hòa vốn
```

**Cách xử lý:** Trước tiên kiểm tra số lượng vị thế
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD có {count} vị thế: ${profit:.2f}")
else:
    print("Không có vị thế XAUUSD")
```

---

## Mẹo hữu ích

**Mẹo 1: Tìm symbol có kết quả tốt nhất/kém nhất**
```python
# Lấy tất cả symbol đang giao dịch
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Tìm symbol có kết quả tốt nhất
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Best: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Worst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Mẹo 2: Xem mức độ rủi ro và P&L theo symbol**
```python
async def symbol_exposure(sugar, symbol):
    """Lấy đầy đủ thông tin về mức độ rủi ro của symbol."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Cách dùng
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} vị thế, "
      f"{exposure['volume']} lot, ${exposure['profit']:.2f}")
```

**Mẹo 3: Đóng vị thế của symbol nếu đang thua lỗ**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Đóng vị thế của các symbol có mức lỗ vượt ngưỡng."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Đã đóng {closed} vị thế {symbol} (lỗ: ${profit:.2f})")
```

---

## 📚 Xem thêm

- [get_total_profit](get_total_profit.md) - Tổng lợi nhuận của tất cả symbol
- [get_positions_by_symbol](get_positions_by_symbol.md) - Lấy vị thế theo symbol
- [count_open_positions](count_open_positions.md) - Đếm vị thế theo symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Đóng tất cả vị thế của symbol
