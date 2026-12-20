# دس منٹ میں آپ کا پہلا پروجیکٹ (Python)

> **عملی Quick Start** — ایک چھوٹا مکمل PyMT5 script: connect، quote پڑھیں، risk sizing کے ساتھ trade، اور report۔

---

## Step 0: اپنی API کلید حاصل کریں

MetaRPC endpoints (`mt5.mrpc.pro:443`) سے جڑنے کے لیے API کلید:

1. [https://mrpc.pro/signup](https://mrpc.pro/signup) پر مفت رجسٹر کریں۔
2. [https://mrpc.pro/my](https://mrpc.pro/my) ڈیش بورڈ میں API ٹوکن بنائیں۔
3. ٹوکن محفوظ رکھیں — `MRPC_API_KEY` ماحول متغیر سے دیں (یا پہلی keyless نظر کے لیے لفظ `TRIAL`)۔

script چلانے سے پہلے shell میں متغیر سیٹ کریں:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

آپ کو MT5 **ڈیمو** اکاؤنٹ بھی چاہیے (login / password / server، مثلاً `MetaQuotes-Demo`) — بنانے کے لیے [ابتدائیوں کے لیے MT5](MT5_For_Beginners.md)۔

---

## Step 1: پروجیکٹ سیٹ اپ

تین تہوں والا SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) ریپو کے ساتھ آتا ہے، کلون کریں اور کم سطح کا کلائنٹ انسٹال کریں:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

ریپو جڑ میں `main.py` بنائیں۔ ہر call asynchronous ہے، پوری script `asyncio.run(...)` میں چلتی ہے۔

---

## Step 2: Connect

PyMT5 **تین تہوں** میں ہے — کم سطح `MT5Account` (خام gRPC)، درمیانی `MT5Service` (typed objects)، اعلیٰ `MT5Sugar` (ایک لائن helpers)۔ یہ پروجیکٹ **Sugar** چلاتا ہے جو دونوں wrap کرتا ہے:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # کم سطح کلائنٹ (session id خود generate اور attach ہوتا ہے)۔
    account = MT5Account(
        user=591129415,                  # آپ کا MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC gateway address
    )

    # Service + Sugar wrap، ہر helper کے لیے default symbol۔
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # broker/cluster نام سے connect (اوپر والے credentials)۔
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("connected?", sugar.is_connected())
```

> secrets کوڈ میں نہ لکھیں؟ `user` / `password` ماحول سے پڑھیں، API key `MRPC_API_KEY` (یا تیز keyless test کے لیے `TRIAL`)۔ دیکھیں [شروعات → API کلید](GETTING_STARTED.md)۔

---

## Step 3: مارکیٹ دیکھیں

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` `PriceInfo` لوٹاتا ہے: `.bid`، `.ask`، `.spread` (ask − bid، price units) اور `.time`۔

---

## Step 4: Risk sizing کے ساتھ trade

SDK position size خود نکالے — balance کا 1% risk، 20-pip stop، 40-pip target:

```python
    # Size: balance کا 1%، 20-pip stop پر۔
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # broker کو بھیجنے سے پہلے pre-flight۔
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Market BUY، SL/TP pips میں۔
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"opened #{ticket} with {lots} lots")
```

`can_open_position()` `(can_open, reason)` tuple؛ `buy_market_with_pips()` **position ticket** لوٹاتا ہے۔

---

## Step 5: Manage اور report

```python
    print("open positions:", await sugar.count_open_positions())
    print("floating P/L:", await sugar.get_total_profit())

    # demo صاف — جو کھولیں سب بند۔
    await sugar.close_all_positions()

    # روزانہ summary، position history سے۔
    stats = await sugar.get_daily_stats()
    print(f"today: {stats.deals_count} deals, net {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()`کتنی positions بند کیں؛ `get_daily_stats()` `DailyStats` — `.deals_count`، `.profit`، `.volume`، `.commission`، `.swap`۔

---

## Step 6: چلائیں

```bash
python main.py
```

connection flag، live quote، opened ticket، daily summary، مثلاً:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 آگے کہاں جائیں

مبارک ہو! مکمل connect → quote → trade → report loop بنایا۔ آگے:

- Live prices stream → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**۔
- Strategy loops → **[Strategies Overview](../Strategies/Strategies.Master.Overview.md)**۔
- ہر helper → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 methods + 7 properties)۔
- پورا terminal API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 methods)۔