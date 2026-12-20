# Dit første projekt på 10 minutter (Python)

> **Praktisk hurtig start** - Byg et lille, komplet PyMT5-script: opret forbindelse, læs en kurs, handl med risikobaseret størrelse og rapportér.

---

## Trin 0: Hent din API-nøgle

For at oprette forbindelse til MetaRPC-endpoints (`mt5.mrpc.pro:443`) skal du hente din API-nøgle:

1. Registrer dig gratis på [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Generer dit API-token i dit dashboard på [https://mrpc.pro/my](https://mrpc.pro/my).
3. Hav tokenet klar — angiv det via miljøvariablen `MRPC_API_KEY` (eller angiv den bogstavelige værdi `TRIAL` for et første kig uden nøgle).

Sæt variablen i din shell, før du kører scriptet:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Du skal også bruge en MT5-**demo**konto (login / adgangskode / server, f.eks. `MetaQuotes-Demo`) — se [MT5 for begyndere](MT5_For_Beginners.md) for at oprette en.

---

## Trin 1: Opsæt dit projekt

Det trelagede SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) følger med repositoriet, så klon det og installer lavniveauklienten:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Opret `main.py` i repo-roden. Hvert kald er asynkront, så hele scriptet kører inde i `asyncio.run(...)`.

---

## Trin 2: Opret forbindelse

PyMT5 er organiseret i **tre lag**, som du frit kan blande — lavniveau `MT5Account` (rå gRPC), mellemniveau `MT5Service` (typede objekter) og højniveau `MT5Sugar` (enkeltlinjes hjælpemetoder). Dette projekt styrer det brugervenlige **Sugar**-lag, som indkapsler de to andre:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Byg lavniveauklienten (sessions-id genereres og tilknyttes automatisk).
    account = MT5Account(
        user=591129415,                  # dit MT5-login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # adressen på MetaRPC-gatewayen
    )

    # Pak den ind i Service + Sugar, med et standardsymbol til hver hjælpemetode.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Opret forbindelse via broker/cluster-navn (bruger legitimationsoplysningerne ovenfor).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("forbundet?", sugar.is_connected())
```

> Vil du helst ikke hardkode hemmeligheder? Læs `user` / `password` fra miljøvariabler, og angiv din API-nøgle via `MRPC_API_KEY` (eller `TRIAL` for en hurtig test uden nøgle). Se [Getting Started → API-nøgle](GETTING_STARTED.md).

---

## Trin 3: Kig på markedet

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` returnerer et `PriceInfo` med `.bid`, `.ask`, `.spread` (ask − bid, i prisenheder) og `.time`.

---

## Trin 4: Handl med risikobaseret størrelse

Lad SDK'et dimensionere positionen for dig — risikér 1% af saldoen over et 20-pip stop, med et mål på 40 pips:

```python
    # Dimensionér en handel: risikér 1% af saldoen over et 20-pip stop.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Pre-flight-tjek, før der sendes noget til brokeren.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Kan ikke handle: {reason}")

    # Market BUY med SL/TP angivet i pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"åbnede #{ticket} med {lots} lots")
```

`can_open_position()` returnerer en `(can_open, reason)`-tuple; `buy_market_with_pips()` returnerer **positionens ticket**.

---

## Trin 5: Administrér og rapportér

```python
    print("åbne positioner:", await sugar.count_open_positions())
    print("flydende P/L:", await sugar.get_total_profit())

    # Ryd op efter demoen — luk alt, vi har åbnet.
    await sugar.close_all_positions()

    # Daglig oversigt, direkte fra positionshistorikken.
    stats = await sugar.get_daily_stats()
    print(f"i dag: {stats.deals_count} handler, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` returnerer, hvor mange positioner den lukkede; `get_daily_stats()` returnerer et `DailyStats` med `.deals_count`, `.profit`, `.volume`, `.commission` og `.swap`.

---

## Trin 6: Kør det

```bash
python main.py
```

Du bør se forbindelsesflaget, den live kurs, det åbnede ticket og den daglige oversigt, f.eks.:

```
forbundet? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
åbnede #123456789 med 0.5 lots
åbne positioner: 1
flydende P/L: -0.17
i dag: 1 handler, netto -0.02
```

---

## 🚀 Hvor skal du hen næste gang

Tillykke! Du har bygget en komplet løkke med forbindelse → kurs → handel → rapport. Dernæst:

- Stream live-priser → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategiløkker → **[Strategier – oversigt](../Strategies/Strategies.Master.Overview.md)**.
- Hver hjælpemetode → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metoder + 7 egenskaber).
- Komplet terminal-API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metoder).
