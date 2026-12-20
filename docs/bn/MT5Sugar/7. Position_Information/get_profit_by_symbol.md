# symbol অনুযায়ী profit সংগ্রহ (`get_profit_by_symbol`)

> **Sugar method:** নির্দিষ্ট symbol-এর মোট unrealized profit/loss ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_profit_by_symbol(symbol)`
* **ফেরত দেয়:** symbol-এর মোট floating P&L float হিসেবে
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Input parameters

| প্যারামিটার | ধরন | আবশ্যক | ডিফল্ট | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (যেমন, "EURUSD") |

---

## Return value

| ধরন | বিবরণ |
|------|-------------|
| `float` | account currency-তে symbol-এর মোট floating P&L (ধনাত্মক হলে লাভ, ঋণাত্মক হলে ক্ষতি) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- নির্দিষ্ট symbol-এর সব position-এর profit/loss যোগ করে
- সেই symbol-এর মোট unrealized P&L ফেরত দেয়
- symbol-এ position না থাকলে 0.0 ফেরত দেয়
- account currency-তে হিসাব করা হয়

**গুরুত্বপূর্ণ আচরণ:**

- symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর আলাদা করে বিবেচনা করা হয়
- BUY ও SELL—দুই ধরনের position-ই অন্তর্ভুক্ত
- কোনো position না মিললে 0.0 ফেরত দেয়
- শুধু floating (unrealized) P&L

---

## ⚡ ভেতরে কীভাবে কাজ করে

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**কলের ধাপ:**

1. Sugar, Service.get_opened_orders() কল করে
২. Sugar position_infos-কে symbol দিয়ে filter করে
3. মিলে যাওয়া position-গুলোর pos.profit যোগ করে
4. মোট যোগফল ফেরত দেয় (কোনোটি না মিললে 0.0)

**সংশ্লিষ্ট ফাইল:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## কখন ব্যবহার করবেন

**`get_profit_by_symbol()` ব্যবহার করুন, যখন:**

- নির্দিষ্ট symbol-এর performance পর্যবেক্ষণ করা
- symbol অনুযায়ী risk management
- বিভিন্ন symbol-এর profitability তুলনা করতে
- Symbol-focused strategies

**ব্যবহার করবেন না, যখন:**

- সব symbol-এর মোট profit দরকার হলে (`get_total_profit()` ব্যবহার করুন)
- নির্দিষ্ট position-এর profit দরকার হলে position.profit ব্যবহার করুন
- realized profit দরকার হলে history method ব্যবহার করুন

---

## 🔗 উদাহরণ

### উদাহরণ ১: Basic Symbol P&L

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

    # EURUSD-এর profit নিন
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD profit: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD loss: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD breakeven-এ আছে অথবা কোনো position নেই")
```

### উদাহরণ ২: Compare Symbol Performance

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

    print("symbol অনুযায়ী ফলাফল:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "loss"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: কোনো position নেই")
```

### উদাহরণ ৩: Symbol-Specific Stop Loss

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
    max_loss = -50.0  # Close EURUSD if loss exceeds $50

    # EURUSD position খুলুন
    await sugar.buy_market(symbol, volume=0.1)

    print(f"সর্বোচ্চ loss ${max_loss} সীমার জন্য {symbol} পর্যবেক্ষণ করা হচ্ছে...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"সর্বোচ্চ loss-এর সীমায় পৌঁছেছে, {symbol}-এর সব position বন্ধ করা হচ্ছে")

            # সব বন্ধ করুন symbol positions
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol}-এর {closed}টি position বন্ধ হয়েছে")
            break

        await asyncio.sleep(5)
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Case-sensitive symbol**
```python
# ERROR: symbol-এর ক্ষেত্রে বড়–ছোট অক্ষর গুরুত্বপূর্ণ
profit = await sugar.get_profit_by_symbol("eurusd")
# position-এর symbol "EURUSD" হলে 0.0 ফেরত দেয়
```

**সমাধান:** symbol বড় হাতের অক্ষরে লিখুন
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**সাধারণ ভুল ২: Expecting None instead of 0**
```python
# position না থাকলে 0.0 ফেরত দেয়, not None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 is falsy
    print("Profit/loss আছে")
```

**সমাধান:** Compare explicitly
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD-এ position নেই অথবা net অবস্থান শূন্য")
```

**সাধারণ ভুল ৩: position আছে কি না পরীক্ষা না করা**
```python
# কোনো position নেই এমন symbol-এর profit নেওয়া
profit = await sugar.get_profit_by_symbol("XAUUSD")
# 0.0 ফেরত দেয়; এতে এই দুটির মধ্যে পার্থক্য বোঝা যায় না:
# 1. No positions
# 2. Positions at breakeven
```

**সমাধান:** Check position count first
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD-এর {count}টি position: ${profit:.2f}")
else:
    print("XAUUSD-এ কোনো position নেই")
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Find best/worst performing symbol**
```python
# যেসব symbol-এ trade হয়েছে সেগুলো নিন
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# সবচেয়ে ভালো ফল করা symbol খুঁজুন
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Best: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Worst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**পরামর্শ ২: Symbol exposure with P&L**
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

# ব্যবহার
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**পরামর্শ ৩: Close symbol if unprofitable**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Close positions for symbols with loss > threshold."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{symbol}-এর {closed}টি position বন্ধ হয়েছে (loss: ${profit:.2f})")
```

---

## 📚 আরও দেখুন

- [get_total_profit](get_total_profit.md) - সব symbol-এর মোট profit
- [get_positions_by_symbol](get_positions_by_symbol.md) - symbol-এর position পান
- [count_open_positions](count_open_positions.md) - symbol অনুযায়ী গুনুন
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - সব বন্ধ করুন for symbol
