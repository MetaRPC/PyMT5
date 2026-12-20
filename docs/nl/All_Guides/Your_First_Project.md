# Je eerste project in 10 minuten (Python)

> **Praktische snelstart** - Bouw een klein, compleet PyMT5-script: verbinden, een koers lezen, traden met risicogebaseerde positiegrootte, en rapporteren.

---

## Stap 0: Verkrijg je API-sleutel

Om te verbinden met de endpoints van MetaRPC (`mt5.mrpc.pro:443`), verkrijg je je API-sleutel:

1. Registreer je gratis op [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Genereer je API-token in je dashboard op [https://mrpc.pro/my](https://mrpc.pro/my).
3. Houd de token bij de hand — geef die door via de omgevingsvariabele `MRPC_API_KEY` (of geef de letterlijke waarde `TRIAL` door voor een eerste blik zonder sleutel).

Stel de variabele in in je shell voordat je het script draait:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Je hebt ook een MT5-**demo**-account nodig (login / wachtwoord / server, bijv. `MetaQuotes-Demo`) — zie [MT5 voor beginners](MT5_For_Beginners.md) om er een aan te maken.

---

## Stap 1: Zet je project op

De drielaagse SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) wordt met de repository meegeleverd, dus kloon die en installeer de low-level client:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Maak `main.py` in de root van de repo. Elke aanroep is asynchroon, dus het hele script draait binnen `asyncio.run(...)`.

---

## Stap 2: Verbinden

PyMT5 is georganiseerd in **drie lagen** die je vrij kunt combineren — low-level `MT5Account` (pure gRPC), mid-level `MT5Service` (getypeerde objecten) en high-level `MT5Sugar` (helpers van één regel). Dit project stuurt de vriendelijke **Sugar**-laag aan, die de andere twee omwikkelt:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Bouw de low-level client (de sessie-id wordt automatisch gegenereerd en gekoppeld).
    account = MT5Account(
        user=591129415,                  # je MT5-login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # het adres van de MetaRPC-gateway
    )

    # Wikkel het in Service + Sugar, met een standaardsymbool voor elke helper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Verbind via broker-/clusternaam (gebruikt de inloggegevens hierboven).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("verbonden?", sugar.is_connected())
```

> Liever geen secrets hardcoderen? Lees `user` / `password` uit omgevingsvariabelen, en geef je API-sleutel door via `MRPC_API_KEY` (of `TRIAL` voor een snelle test zonder sleutel). Zie [Aan de slag → API-sleutel](GETTING_STARTED.md).

---

## Stap 3: Kijk naar de markt

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` geeft een `PriceInfo` terug met `.bid`, `.ask`, `.spread` (ask − bid, in prijseenheden) en `.time`.

---

## Stap 4: Traden met risicogebaseerde positiegrootte

Laat de SDK de positiegrootte voor je bepalen — riskeer 1% van het saldo over een stop van 20 pips, met een doel van 40 pips:

```python
    # Bepaal de ordergrootte: riskeer 1% van het saldo over een stop van 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Controle vooraf voordat er iets naar de broker wordt gestuurd.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Kan niet traden: {reason}")

    # Market BUY met SL/TP uitgedrukt in pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"geopend #{ticket} met {lots} lots")
```

`can_open_position()` geeft een tuple `(can_open, reason)` terug; `buy_market_with_pips()` geeft het **positie-ticket** terug.

---

## Stap 5: Beheren en rapporteren

```python
    print("open posities:", await sugar.count_open_positions())
    print("zwevende P/L:", await sugar.get_total_profit())

    # Ruim op na de demo — sluit alles wat we hebben geopend.
    await sugar.close_all_positions()

    # Dagelijkse samenvatting, rechtstreeks uit de positiegeschiedenis.
    stats = await sugar.get_daily_stats()
    print(f"vandaag: {stats.deals_count} deals, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` geeft terug hoeveel posities het heeft gesloten; `get_daily_stats()` geeft een `DailyStats` terug met `.deals_count`, `.profit`, `.volume`, `.commission` en `.swap`.

---

## Stap 6: Draai het

```bash
python main.py
```

Je zou de verbindingsvlag, de live koers, het geopende ticket en de dagelijkse samenvatting moeten zien, bijv.:

```
verbonden? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
geopend #123456789 met 0.5 lots
open posities: 1
zwevende P/L: -0.17
vandaag: 1 deals, netto -0.02
```

---

## 🚀 Hoe nu verder

Gefeliciteerd! Je hebt een complete lus van verbinden → koers → traden → rapporteren gebouwd. Hierna:

- Stream live prijzen → **[gRPC-streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Strategie-lussen → **[Overzicht strategieën](../Strategies/Strategies.Master.Overview.md)**.
- Elke helper → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 methoden + 7 properties).
- Volledige terminal-API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 methoden).
