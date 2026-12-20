# سمبل کی پوزیشنز حاصل کریں (`get_positions_by_symbol`)

> **Sugar میتھڈ:** مخصوص سمبل کی تمام پوزیشنز واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_positions_by_symbol(symbol)`
* **واپسی:** List of positions for symbol (may be empty)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ہاں | - | Trading symbol (e.g., "EURUSD") |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `list[PositionInfo]` | List of positions for symbol (empty list if none) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- کھلی پوزیشنز سمبل سے فلٹر
- میل کھانے والی پوزیشنز کی فہرست
- میل نہ ہو تو خالی فہرست
- سمبل نام case-sensitive

**اہم رویے:**

- فہرست (خالی بھی ہو سکتی ہے)
- سمبل بالکل وہی ہونا چاہیے
- BUY اور SELL دونوں شامل
- ایک سمبل پر کئی پوزیشنز

---

## ⚡ اندرونی کام

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**کال چین:**

1. Sugar calls Service.get_opened_orders()
2. Sugar filters position_infos by symbol
3. ملنے والی پوزیشنز کی فہرست واپس
4. کوئی میل نہ ہو تو خالی فہرست

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## کب استعمال کریں

**`get_positions_by_symbol()` استعمال کریں جب:**

- مخصوص سمبل کی پوزیشنز منظم کرنا
- سمبل کی exposure حساب
- سمبل کی تمام پوزیشنز بند
- سمبل مرکوز حکمت عملی

**استعمال نہ کریں جب:**

- تمام پوزیشنز (`get_open_positions()`)
- صرف گنتی (`count_open_positions(symbol)`)
- صرف موجودگی (`has_open_position(symbol)`)

---

## 🔗 مثالیں

### مثال 1: EURUSD پوزیشنز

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

    # تمام EURUSD پوزیشنز
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("No EURUSD positions")
    else:
        print(f"EURUSD positions: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Output:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### مثال 2: سمبل کی تمام پوزیشنز بند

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

    # تمام GBPUSD پوزیشنز
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Closing {len(positions)} {symbol} positions...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Closed #{pos.ticket}")

    print(f"Closed {closed}/{len(positions)} positions")
```

### مثال 3: سمبل exposure تجزیہ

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
        # خالص exposure
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} Exposure:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  NET: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## عام غلطیاں

**غلطی 1: case sensitivity**
```python
# غلط: سمبل case اہم ہے
positions = await sugar.get_positions_by_symbol("eurusd")
# اگر پوزیشنز "EURUSD" پر ہیں تو [] واپس ہوگا
```

**حل:** بڑے حروف والے سمبل نام
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# یا
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**غلطی 2: فہرست ہمیشہ بھرا فرض**
```python
# غلط: پوزیشن نہ ہو تو کرش
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # خالی ہو تو IndexError
```

**حل:** خالی فہرست چیک
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("No EURUSD positions")
```

**غلطی 3: لوپ میں تبدیلی**
```python
# غلط: iterate کرتے ہوئے بند کرنا
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # iteration میں فہرست خود نہیں بدلتی
```

**حل:** پہلے ٹکٹس جمع کریں
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## ماہرانہ تجاویز

**ٹپ 1: net position حساب**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# خالص exposure (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG: {net} lots")
elif net < 0:
    print(f"Net SHORT: {abs(net)} lots")
else:
    print("Flat (hedged)")
```

**ٹپ 2: سب سے بڑی پوزیشن**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Largest position: #{largest.ticket} ({largest.volume} lots)")
```

**ٹپ 3: سب سمبلز ایک ساتھ
```python
async def analyze_all_symbols(sugar):
    """Analyze exposure for all traded symbols."""
    all_positions = await sugar.get_open_positions()

    # سمبل کے لحاظ سے گروپ
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 مزید دیکھیں

- [get_open_positions](get_open_positions.md) — تمام پوزیشنز
- [get_position_by_ticket](get_position_by_ticket.md) — مخصوص پوزیشن
- [count_open_positions](count_open_positions.md) - Count by symbol
- [get_profit_by_symbol](get_profit_by_symbol.md) - Symbol profit
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — سب بند کریں for symbol
