# Ditt første prosjekt på 10 minutter (Python)

> **Praktisk hurtigstart** — bygg et lite, komplett PyMT5-skript: koble til, les en kurs, handle med risikostørrelse, og rapporter.

---

## Steg 0: Skaff API-nøkkelen

For å koble til MetaRPC-endepunktene (`mt5.mrpc.pro:443`) trenger du API-nøkkelen:

1. Registrer deg gratis på [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Lag API-tokenet i dashbordet på [https://mrpc.pro/my](https://mrpc.pro/my).
3. Ha tokenet klart — send det via miljøvariabelen `MRPC_API_KEY` (eller send den bokstavelige verdien `TRIAL` for en første titt uten nøkkel).

Sett variabelen i skallet før du kjører skriptet:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Du trenger også en MT5-**demokonto** (login / passord / server, for eksempel `MetaQuotes-Demo`) — se [MT5 for nybegynnere](MT5_For_Beginners.md) for å opprette en.

---

## Steg 1: Sett opp prosjektet

SDK-et med tre lag (`MT5Account` → `MT5Service` → `MT5Sugar`) følger med repositoriet, så klon det og installer lavnivåklienten:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Opprett `main.py` i rota av repoet. Hvert kall er asynkront, så hele skriptet kjører inni `asyncio.run(...)`.

---

## Steg 2: Koble til

PyMT5 er organisert i **tre lag** du kan blande fritt — lavnivå `MT5Account` (rå gRPC), mellomnivå `MT5Service` (typede objekter) og høynivå `MT5Sugar` (hjelpere på én linje). Dette prosjektet kjører det vennlige **Sugar**-laget, som pakker inn de to andre:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Bygg lavnivåklienten (økt-id lages og legges ved automatisk).
    account = MT5Account(
        user=591129415,                  # MT5-innloggingen din
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # adressen til MetaRPC-gatewayen
    )

    # Pakk den inn i Service + Sugar, med et standardsymbol for hver hjelper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Koble til med navn på broker/klynge (bruker påloggingsdataene over).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("tilkoblet?", sugar.is_connected())
```

> Vil du unngå å hardkode hemmeligheter? Les `user` / `password` fra miljøvariabler, og send API-nøkkelen via `MRPC_API_KEY` (eller `TRIAL` for en rask test uten nøkkel). Se [Kom i gang → API-nøkkel](GETTING_STARTED.md).

---

## Steg 3: Se på markedet

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` returnerer en `PriceInfo` med `.bid`, `.ask`, `.spread` (ask − bid, i prisenheter) og `.time`.

---

## Steg 4: Handle med risikostørrelse

La SDK-et sette størrelsen på posisjonen — risiker 1 % av saldoen over en stopp på 20 pip, med et mål på 40 pip:

```python
    # Størrelse på en handel: risiker 1 % av saldoen over en stopp på 20 pip.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Sjekk før du sender noe til broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Kan ikke handle: {reason}")

    # Markeds-KJØP med SL/TP oppgitt i pip.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"åpnet #{ticket} med {lots} lot")
```

`can_open_position()` returnerer en tuppel `(can_open, reason)`; `buy_market_with_pips()` returnerer **posisjonsticket**.

---

## Steg 5: Administrer og rapporter

```python
    print("åpne posisjoner:", await sugar.count_open_positions())
    print("flytende P/L:", await sugar.get_total_profit())

    # Rydd opp i demoen — lukk alt vi åpnet.
    await sugar.close_all_positions()

    # Dagsoppsummering, rett fra posisjonshistorikken.
    stats = await sugar.get_daily_stats()
    print(f"i dag: {stats.deals_count} handler, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` returnerer hvor mange posisjoner den lukket; `get_daily_stats()` returnerer en `DailyStats` med `.deals_count`, `.profit`, `.volume`, `.commission` og `.swap`.

---

## Steg 6: Kjør det

```bash
python main.py
```

Du skal se tilkoblingsflagget, live-kursen, ticketen som ble åpnet, og dagsoppsummeringen, for eksempel:

```
tilkoblet? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
åpnet #123456789 med 0.5 lot
åpne posisjoner: 1
flytende P/L: -0.17
i dag: 1 handler, netto -0.02
```

---

## 🚀 Hva nå

Gratulerer! Du bygde en komplett løkke: koble til → kurs → handel → rapport. Neste:

- Strøm live-priser → **[gRPC-strøm](GRPC_STREAM_MANAGEMENT.md)**.
- Strategiløkker → **[Strategioversikt](../Strategies/Strategies.Master.Overview.md)**.
- Hver hjelper → **[MT5Sugar-API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metoder + 7 egenskaper).
- Hele terminal-API-et → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metoder).
