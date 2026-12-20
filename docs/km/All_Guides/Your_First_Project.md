# គម្រោងដំបូងរបស់អ្នកក្នុង ១០ នាទី (Python)

> **ធ្វើតាមដៃ** — សង់ស្គ្រីប PyMT5 តូច ប៉ុន្តែពេញ៖ ភ្ជាប់, អានតម្លៃ, ជួញដោយទំហំហានិភ័យ ហើយរាយការណ៍។

---

## ជំហាន ០៖ យកសោ API

ដើម្បីភ្ជាប់ទៅ endpoint MetaRPC (`mt5.mrpc.pro:443`) សូមយកសោ API៖

1. ចុះឈ្មោះឥតគិតថ្លៃនៅ [https://mrpc.pro/signup](https://mrpc.pro/signup)។
2. បង្កើត token API ក្នុងផ្ទាំងនៅ [https://mrpc.pro/my](https://mrpc.pro/my)។
3. ទុក token ទុកជិត — បញ្ជូនតាមអថេរបរិស្ថាន `MRPC_API_KEY` (ឬដាក់អក្សរ `TRIAL` សម្រាប់មើលលើកដំបូងដោយគ្មានសោ)។

កំណត់អថេរក្នុង shell មុនពេលរត់ស្គ្រីប៖

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

អ្នកក៏ត្រូវការគណនី **demo** MT5 (login / password / server ឧ. `MetaQuotes-Demo`) — មើល [MT5 សម្រាប់អ្នកចាប់ផ្តើម](MT5_For_Beginners.md) ដើម្បីបង្កើត។

---

## ជំហាន ១៖ រៀបគម្រោង

SDK បីស្រទាប់ (`MT5Account` → `MT5Service` → `MT5Sugar`) មកជាមួយ repository ដូច្នេះ clone ហើយដំឡើង client កម្រិតទាប៖

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

បង្កើត `main.py` នៅឫស repo។ រាល់ការហៅជា asynchronous ដូច្នេះស្គ្រីបទាំងមូលរត់ក្នុង `asyncio.run(...)`។

---

## ជំហាន ២៖ ភ្ជាប់

PyMT5 រៀបជា **បីស្រទាប់** ដែលអាចលាយបាន — `MT5Account` កម្រិតទាប (gRPC ឆៅ), `MT5Service` កម្រិតកណ្តាល (វត្ថុមានប្រភេទ) និង `MT5Sugar` កម្រិតខ្ពស់ (ជំនួយមួយបន្ទាត់)។ គម្រោងនេះបើកស្រទាប់ **Sugar** ដែលរុំស្រទាប់ពីរទៀត៖

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Build the low-level client (session id is generated and attached automatically).
    account = MT5Account(
        user=591129415,                  # your MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # the MetaRPC gateway address
    )

    # Wrap it in Service + Sugar, with a default symbol for every helper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Connect by broker/cluster name (uses the credentials above).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("connected?", sugar.is_connected())
```

> មិនចង់សរសេរសម្ងាត់ផ្ទាល់ក្នុងកូដ? អាន `user` / `password` ពីអថេរបរិស្ថាន ហើយបញ្ជូនសោ API តាម `MRPC_API_KEY` (ឬ `TRIAL` សម្រាប់សាកល្បងរហ័សដោយគ្មានសោ)។ មើល [ចាប់ផ្តើម → សោ API](GETTING_STARTED.md)។

---

## ជំហាន ៣៖ មើលទីផ្សារ

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` ត្រឡប់ `PriceInfo` ដែលមាន `.bid`, `.ask`, `.spread` (ask − bid ក្នុងឯកតាតម្លៃ) និង `.time`។

---

## ជំហាន ៤៖ ជួញដោយទំហំហានិភ័យ

ឱ្យ SDK គណនាទំហំទីតាំងឱ្យអ្នក — ហានិភ័យ ១% នៃសមតុល្យលើ stop ២០ pip គោលដៅ ៤០ pip៖

```python
    # Size a trade: risk 1% of balance over a 20-pip stop.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Pre-flight check before sending anything to the broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Market BUY with SL/TP expressed in pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"opened #{ticket} with {lots} lots")
```

`can_open_position()` ត្រឡប់ tuple `(can_open, reason)`។ `buy_market_with_pips()` ត្រឡប់ **ticket ទីតាំង**។

---

## ជំហាន ៥៖ គ្រប់គ្រង និងរាយការណ៍

```python
    print("open positions:", await sugar.count_open_positions())
    print("floating P/L:", await sugar.get_total_profit())

    # Tidy up for the demo — close everything we opened.
    await sugar.close_all_positions()

    # Daily summary, straight from position history.
    stats = await sugar.get_daily_stats()
    print(f"today: {stats.deals_count} deals, net {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` ត្រឡប់ចំនួនទីតាំងដែលបានបិទ។ `get_daily_stats()` ត្រឡប់ `DailyStats` ដែលមាន `.deals_count`, `.profit`, `.volume`, `.commission` និង `.swap`។

---

## ជំហាន ៦៖ រត់វា

```bash
python main.py
```

អ្នកគួរឃើញស្ថានភាពតភ្ជាប់, តម្លៃផ្ទាល់, ticket ដែលបានបើក និងសង្ខេបប្រចាំថ្ងៃ ឧទាហរណ៍៖

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 បន្ទាប់ទៅណា

អបអរសាទរ! អ្នកបានសង់រង្វិលជុំពេញ៖ ភ្ជាប់ → តម្លៃ → ជួញ → រាយការណ៍។ បន្ទាប់៖

- Stream តម្លៃផ្ទាល់ → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**។
- រង្វិលជុំយុទ្ធសាស្ត្រ → **[ទិដ្ឋភាពទូទៅ Strategies](../Strategies/Strategies.Master.Overview.md)**។
- ជំនួយទាំងអស់ → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (៦២ វិធី + ៧ លក្ខណៈសម្បត្តិ)។
- API terminal ពេញ → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (៤៣ វិធី)។
