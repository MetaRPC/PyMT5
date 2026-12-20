# Your First Project in 10 Minutes (Python)

> **Hands-on Quick Start** - Build a small, complete PyMT5 script: connect, read a quote, trade with risk sizing, and report.

---

## Step 0: Obtain Your API Key

To connect to MetaRPC endpoints (`mt5.mrpc.pro:443`), obtain your API key:

1. Register for free at [https://mrpc.pro/signup](https://mrpc.pro/signup?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_signup&utm_content=pymt5_en).
2. Generate your API token in your dashboard at [https://mrpc.pro/my](https://mrpc.pro/my).
3. Keep the token handy — supply it via the `MRPC_API_KEY` environment variable (or pass the literal value `TRIAL` for a first keyless look).

Set the variable in your shell before running the script:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

You also need an MT5 **demo** account (login / password / server, e.g. `MetaQuotes-Demo`) — see [MT5 for Beginners](MT5_For_Beginners.md) to create one.

---

## Step 1: Set Up Your Project

The three-layer SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) ships with the repository, so clone it and install the low-level client:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Create `main.py` in the repo root. Every call is asynchronous, so the whole script runs inside `asyncio.run(...)`.

---

## Step 2: Connect

PyMT5 is organised in **three layers** you can mix freely — low-level `MT5Account` (raw gRPC), mid-level `MT5Service` (typed objects), and high-level `MT5Sugar` (one-line helpers). This project drives the friendly **Sugar** layer, which wraps the other two:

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

> Prefer not to hard-code secrets? Read `user` / `password` from environment variables, and pass your API key via `MRPC_API_KEY` (or `TRIAL` for a quick keyless test). See [Getting Started → API Key](GETTING_STARTED.md).

---

## Step 3: Look at the Market

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` returns a `PriceInfo` with `.bid`, `.ask`, `.spread` (ask − bid, in price units) and `.time`.

---

## Step 4: Trade with Risk Sizing

Let the SDK size the position for you — risk 1% of balance over a 20-pip stop, with a 40-pip target:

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

`can_open_position()` returns a `(can_open, reason)` tuple; `buy_market_with_pips()` returns the **position ticket**.

---

## Step 5: Manage & Report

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

`close_all_positions()` returns how many positions it closed; `get_daily_stats()` returns a `DailyStats` with `.deals_count`, `.profit`, `.volume`, `.commission` and `.swap`.

---

## Step 6: Run It

```bash
python main.py
```

You should see the connection flag, the live quote, the opened ticket, and the daily summary, e.g.:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 Where to Go Next

Congratulations! You built a complete connect → quote → trade → report loop. Next:

- Stream live prices → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategy loops → **[Strategies Overview](../Strategies/Strategies.Master.Overview.md)**.
- Every helper → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 methods + 7 properties).
- Full terminal API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 methods).
