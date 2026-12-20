# Ang Iyong Unang Proyekto sa 10 Minuto (Python)

> **Praktikal na Mabilis na Simula** — Gumawa ng maliit pero kumpletong PyMT5 script: kumonekta, basahin ang quote, mag-trade na may risk sizing, at mag-report.

---

## Hakbang 0: Kunin ang API Key

Para kumonekta sa MetaRPC endpoints (`mt5.mrpc.pro:443`), kailangan mo ng API key:

1. Mag-register nang libre sa [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Gumawa ng API token sa dashboard mo sa [https://mrpc.pro/my](https://mrpc.pro/my).
3. Itabi ang token — ibigay via environment variable na `MRPC_API_KEY` (o gamitin ang literal na `TRIAL` para sa unang tingin nang walang key).

Itakda ang variable sa shell bago patakbuhin ang script:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Kailangan mo rin ng MT5 **demo** account (login / password / server, hal. `MetaQuotes-Demo`) — tingnan ang [MT5 for Beginners](MT5_For_Beginners.md) para gumawa.

---

## Hakbang 1: I-set Up ang Proyekto

Kasama sa repository ang three-layer SDK (`MT5Account` → `MT5Service` → `MT5Sugar`), kaya i-clone at i-install ang low-level client:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Gumawa ng `main.py` sa repo root. Lahat ng tawag ay asynchronous, kaya tumatakbo ang buong script sa loob ng `asyncio.run(...)`.

---

## Hakbang 2: Kumonekta

Nakaayos ang PyMT5 sa **tatlong layer** na puwedeng haluin — low-level `MT5Account` (raw gRPC), mid-level `MT5Service` (typed objects), at high-level `MT5Sugar` (one-line helpers). Ang proyektong ito ay gumagamit ng **Sugar** layer, na bumabalot sa dalawang iba pa:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Gumawa ng low-level client (session id awtomatikong nabubuo at nakakabit).
    account = MT5Account(
        user=591129415,                  # MT5 login mo
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # address ng MetaRPC gateway
    )

    # Bumabalot sa Service + Sugar, may default symbol para sa bawat helper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Kumonekta gamit ang broker/cluster name (gagamit ng credentials sa itaas).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("connected?", sugar.is_connected())
```

> Ayaw mag-hard-code ng secrets? Basahin ang `user` / `password` mula sa environment variables, at ang API key via `MRPC_API_KEY` (o `TRIAL` para sa mabilis na test). Tingnan ang [Getting Started → API Key](GETTING_STARTED.md).

---

## Hakbang 3: Tingnan ang Merkado

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

Ang `get_price_info()` ay nagbabalik ng `PriceInfo` na may `.bid`, `.ask`, `.spread` (ask − bid, sa price units) at `.time`.

---

## Hakbang 4: Mag-trade na may Risk Sizing

Hayaan ang SDK na kalkulahin ang position — risk 1% ng balance sa 20-pip stop, 40-pip target:

```python
    # I-size ang trade: risk 1% ng balance sa 20-pip stop.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Pre-flight check bago magpadala sa broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # Market BUY na may SL/TP sa pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"opened #{ticket} with {lots} lots")
```

Ang `can_open_position()` ay nagbabalik ng tuple na `(can_open, reason)`; ang `buy_market_with_pips()` ay nagbabalik ng **position ticket**.

---

## Hakbang 5: Pamahalaan at Mag-report

```python
    print("open positions:", await sugar.count_open_positions())
    print("floating P/L:", await sugar.get_total_profit())

    # Linisin para sa demo — isara lahat ng binuksan natin.
    await sugar.close_all_positions()

    # Araw-araw na buod mula sa position history.
    stats = await sugar.get_daily_stats()
    print(f"today: {stats.deals_count} deals, net {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

Ang `close_all_positions()` ay nagbabalik kung ilang position ang isinara; ang `get_daily_stats()` ay nagbabalik ng `DailyStats` na may `.deals_count`, `.profit`, `.volume`, `.commission`, at `.swap`.

---

## Hakbang 6: Patakbuhin

```bash
python main.py
```

Dapat mong makita ang connection flag, live quote, ticket na binuksan, at daily summary, hal.:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 Saan Susunod

Binuo mo na ang kumpletong connect → quote → trade → report loop. Susunod:

- Mag-stream ng live prices → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategy loops → **[Strategies Overview](../Strategies/Strategies.Master.Overview.md)**.
- Bawat helper → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 methods + 7 properties).
- Buong terminal API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 methods).