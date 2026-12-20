# Ditt första projekt på 10 minuter (Python)

> **Praktisk snabbstart** - Bygg ett litet, komplett PyMT5-skript: anslut, läs en notering, handla med riskdimensionering och rapportera.

---

## Steg 0: Skaffa din API-nyckel

För att ansluta till MetaRPC:s endpoints (`mt5.mrpc.pro:443`), skaffa din API-nyckel:

1. Registrera dig gratis på [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Generera din API-token i din instrumentpanel på [https://mrpc.pro/my](https://mrpc.pro/my).
3. Ha token till hands — ange den via miljövariabeln `MRPC_API_KEY` (eller skicka det literala värdet `TRIAL` för en första nyckellös titt).

Sätt variabeln i din shell innan du kör skriptet:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Du behöver också ett MT5-**demo**konto (login/lösenord/server, t.ex. `MetaQuotes-Demo`) — se [MT5 för nybörjare](MT5_For_Beginners.md) för att skapa ett.

---

## Steg 1: Konfigurera ditt projekt

Trelagers-SDK:n (`MT5Account` → `MT5Service` → `MT5Sugar`) levereras med arkivet, så klona det och installera lågnivåklienten:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Skapa `main.py` i arkivets rot. Varje anrop är asynkront, så hela skriptet körs inuti `asyncio.run(...)`.

---

## Steg 2: Anslut

PyMT5 är organiserat i **tre lager** som du kan kombinera fritt — lågnivå `MT5Account` (rå gRPC), mellannivå `MT5Service` (typade objekt) och högnivå `MT5Sugar` (enradshjälpare). Det här projektet driver det vänliga **Sugar**-lagret, som lindar in de andra två:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Bygg lågnivåklienten (sessions-id genereras och bifogas automatiskt).
    account = MT5Account(
        user=591129415,                  # ditt MT5-login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC-gatewayens adress
    )

    # Linda in det i Service + Sugar, med en standardsymbol för varje hjälpare.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Anslut via broker-/klusternamn (använder inloggningsuppgifterna ovan).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("ansluten?", sugar.is_connected())
```

> Föredrar du att inte hårdkoda hemligheter? Läs `user` / `password` från miljövariabler, och skicka din API-nyckel via `MRPC_API_KEY` (eller `TRIAL` för ett snabbt nyckellöst test). Se [Kom igång → API-nyckel](GETTING_STARTED.md).

---

## Steg 3: Titta på marknaden

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` returnerar ett `PriceInfo` med `.bid`, `.ask`, `.spread` (ask − bid, i prisenheter) och `.time`.

---

## Steg 4: Handla med riskdimensionering

Låt SDK:n dimensionera positionen åt dig — riskera 1 % av saldot över ett 20-pips stop, med ett mål på 40 pips:

```python
    # Dimensionera en affär: riskera 1 % av saldot över ett 20-pips stop.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Förhandskontroll innan något skickas till brokern.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Kan inte handla: {reason}")

    # Marknads-BUY med SL/TP uttryckta i pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"öppnade #{ticket} med {lots} lots")
```

`can_open_position()` returnerar en `(can_open, reason)`-tupel; `buy_market_with_pips()` returnerar **positionens ticket**.

---

## Steg 5: Hantera och rapportera

```python
    print("öppna positioner:", await sugar.count_open_positions())
    print("flytande P/L:", await sugar.get_total_profit())

    # Städa upp efter demon — stäng allt vi öppnade.
    await sugar.close_all_positions()

    # Daglig sammanfattning, direkt från positionshistoriken.
    stats = await sugar.get_daily_stats()
    print(f"idag: {stats.deals_count} affärer, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` returnerar hur många positioner den stängde; `get_daily_stats()` returnerar ett `DailyStats` med `.deals_count`, `.profit`, `.volume`, `.commission` och `.swap`.

---

## Steg 6: Kör det

```bash
python main.py
```

Du bör se anslutningsflaggan, live-noteringen, det öppnade ticketnumret och den dagliga sammanfattningen, t.ex.:

```
ansluten? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
öppnade #123456789 med 0.5 lots
öppna positioner: 1
flytande P/L: -0.17
idag: 1 affärer, netto -0.02
```

---

## 🚀 Vart du går härnäst

Grattis! Du byggde en komplett loop för anslut → notering → handla → rapportera. Härnäst:

- Strömma live-priser → **[gRPC-streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategiloopar → **[Översikt över Strategies](../Strategies/Strategies.Master.Overview.md)**.
- Varje hjälpare → **[MT5Sugar-API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metoder + 7 egenskaper).
- Fullständigt terminal-API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metoder).
