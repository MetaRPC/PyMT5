# سمبل کا منافع حاصل کریں (`get_profit_by_symbol`)

> **Sugar میتھڈ:** مخصوص سمبل کا کل floating P&L واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_profit_by_symbol(symbol)`
* **واپسی:** Total floating P&L for symbol as float
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | Total floating P&L for symbol in account currency (positive = profit, negative = loss) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- مخصوص سمبل کی تمام پوزیشنز کا منافع/نقصان جمع
- اس سمبل کا کل غیر حقیقی P&L
- اس سمبل کی پوزیشن نہ ہو تو `0.0`
- اکاؤنٹ کرنسی میں

**اہم رویے:**

- سمبل نام case-sensitive
- BUY اور SELL دونوں شامل
- میل نہ کھائے تو `0.0`
- صرف floating (غیر حقیقی) P&L

---

## ⚡ اندرونی کام

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**کال چین:**

1. Sugar calls Service.get_opened_orders()
2. Sugar filters position_infos by symbol
3. Sums pos.profit for matching positions
4. کل رقم واپس (کوئی میل نہ ہو تو 0.0)

**متعلقہ فائلیں:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## کب استعمال کریں

**`get_profit_by_symbol()` استعمال کریں جب:**

- مخصوص سمبل کی کارکردگی پر نظر
- سمبل کی بنیاد پر رسک مینجمنٹ
- سمبلز کے درمیان منافع کا موازنہ
- سمبل مرکوز حکمت عملی

**استعمال نہ کریں جب:**

- تمام سمبلز کا کل منافع (`get_total_profit()`)
- مخصوص پوزیشن کا منافع (`position.profit`)
- حقیقی منافع (ہسٹری میتھڈز)

---

## 🔗 مثالیں

### مثال 1: بنیادی سمبل P&L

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

    # EURUSD کا منافع
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD profit: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD loss: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven or no positions")
```

### مثال 2: سمبل کارکردگی کا موازنہ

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

    print("Symbol Performance:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: no positions")
```

### مثال 3: مخصوص سمبل stop loss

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
    max_loss = -50.0  # نقصان $50 سے زیادہ ہو تو EURUSD بند

    # EURUSD پوزیشنز کھولیں
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Monitoring {symbol} for max loss ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Max loss reached, closing all {symbol} positions")

            # اس سمبل کی تمام پوزیشنز بند
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions")
            break

        await asyncio.sleep(5)
```

---

## عام غلطیاں

**غلطی 1: سمبل case-sensitive**
```python
# غلط: سمبل case اہم ہے
profit = await sugar.get_profit_by_symbol("eurusd")
# اگر پوزیشنز "EURUSD" پر ہیں تو 0.0
```

**حل:** بڑے حروف والے سمبل
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**غلطی 2: `None` کی توقع کرنا**
```python
# پوزیشن نہ ہو تو 0.0، None نہیں
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("Have profit/loss")
```

**حل:** واضح موازنہ
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flat or no positions")
```

**غلطی 3: پوزیشن موجودگی نہ چیک کرنا**
```python
# بغیر پوزیشن والے سمبل کا منافع
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0 واپس؛ درج ذیل میں فرق نہیں کر سکتے:
# 1. No positions
# 2. Positions at breakeven
```

**حل:** پہلے پوزیشن گنتی
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positions: ${profit:.2f}")
else:
    print("No XAUUSD positions")
```

---

## ماہرانہ تجاویز

**ٹپ 1: بہترین/بدترین سمبل**
```python
# ٹریڈ شدہ تمام سمبلز
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# بہترین کارکردگی
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Best: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Worst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**ٹپ 2: P&L کے ساتھ exposure**
```python
async def symbol_exposure(sugar, symbol):
    """Get complete symbol exposure info."""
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

# استعمال
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**ٹپ 3: نقصان پر سمبل بند**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Close positions for symbols with loss > threshold."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Closed {closed} {symbol} positions (loss: ${profit:.2f})")
```

---

## 📚 مزید دیکھیں

- [get_total_profit](get_total_profit.md) - Total profit all symbols
- [get_positions_by_symbol](get_positions_by_symbol.md) — سمبل کی پوزیشنز
- [count_open_positions](count_open_positions.md) - Count by symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — سب بند کریں for symbol
