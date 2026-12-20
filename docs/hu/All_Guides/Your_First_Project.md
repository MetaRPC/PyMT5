# Az első projekted 10 perc alatt (Python)

> **Gyakorlati gyorskezdés** — építs egy kis, teljes PyMT5 szkriptet: csatlakozás, árjegyzés, kockázatalapú trade, jelentés.

---

## 0. lépés: Szerezd be az API-kulcsot

A MetaRPC végpontokhoz (`mt5.mrpc.pro:443`) API-kulcs kell:

1. Regisztrálj ingyen a [https://mrpc.pro/signup](https://mrpc.pro/signup) oldalon.
2. Generáld az API-tokent az irányítópulton: [https://mrpc.pro/my](https://mrpc.pro/my).
3. Tartsd kéznél — add át a `MRPC_API_KEY` környezeti változóval (vagy a literális `TRIAL` értékkel az első kulcs nélküli betekintéshez).

Állítsd be a változót a shellben a szkript futtatása előtt:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Szükséged lesz egy MT5 **demo** számlára is (login / jelszó / szerver, pl. `MetaQuotes-Demo`) — lásd [MT5 kezdőknek](MT5_For_Beginners.md).

---

## 1. lépés: Állítsd be a projektet

A háromrétegű SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) a repositoryval jön, ezért klónozd, és telepítsd az alacsony szintű klienst:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Hozz létre egy `main.py`-t a repo gyökerében. Minden hívás aszinkron, ezért az egész szkript `asyncio.run(...)` belsejében fut.

---

## 2. lépés: Csatlakozás

A PyMT5 **három rétegben** van szervezve, amelyeket szabadon keverhetsz — alacsony szintű `MT5Account` (nyers gRPC), középszintű `MT5Service` (típusos objektumok) és magas szintű `MT5Sugar` (egysoros segédek). Ez a projekt a barátságos **Sugar** réteget hajtja, amely a másik kettőt csomagolja:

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

> Nem szeretnél titkokat hardkódolni? Olvasd a `user` / `password` értékeket környezeti változókból, és add át az API-kulcsot a `MRPC_API_KEY`-en (vagy `TRIAL` gyors, kulcs nélküli teszthez). Lásd [Első lépések → API-kulcs](GETTING_STARTED.md).

---

## 3. lépés: Nézd meg a piacot

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

A `get_price_info()` egy `PriceInfo`-t ad `.bid`, `.ask`, `.spread` (ask − bid, áregységben) és `.time` mezőkkel.

---

## 4. lépés: Trade kockázatalapú méretezéssel

Hagyd, hogy az SDK méretezze a pozíciót — 1% egyenleg kockázat 20 pip stopon, 40 pip cél:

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

A `can_open_position()` `(can_open, reason)` tuple-t ad; a `buy_market_with_pips()` a **pozíció ticketjét** adja vissza.

---

## 5. lépés: Kezelés és jelentés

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

A `close_all_positions()` azt adja vissza, hány pozíciót zárt; a `get_daily_stats()` egy `DailyStats` objektum `.deals_count`, `.profit`, `.volume`, `.commission` és `.swap` mezőkkel.

---

## 6. lépés: Futtasd

```bash
python main.py
```

Látnod kell a kapcsolatjelzőt, az élő árjegyzést, a megnyitott ticketet és a napi összefoglalót, pl.:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 Merre tovább

Gratulálunk! Felépítettél egy teljes connect → quote → trade → report kört. Következő:

- Élő árak streamelése → **[gRPC streamelés](GRPC_STREAM_MANAGEMENT.md)**.
- Stratégia-hurkok → **[Strategies áttekintés](../Strategies/Strategies.Master.Overview.md)**.
- Minden segéd → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metódus + 7 tulajdonság).
- Teljes terminál API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metódus).
