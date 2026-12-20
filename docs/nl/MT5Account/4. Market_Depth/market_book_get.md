# Marktdieptegegevens ophalen

> **Verzoek:** huidige marktdieptegegevens (orderboek) ophalen voor een symbool waarop je geabonneerd bent.

**API-informatie:**

* **Python API:** `MT5Account.market_book_get(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.MarketInfo`
* **Proto-definitie:** `MarketBookGet` (gedefinieerd in `mt5-term-api-market-info.proto`)
* **Enums in deze methode:** 1 enum met 4 constanten (1 uitvoer)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Methode:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Low-level client (gegenereerd):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Haalt de huidige marktdieptegegevens (DOM) voor een symbool op.

        Returns:
            MarketBookGetData: een lijst met boekvermeldingen voor het DOM van het symbool.
        """
```

**Verzoekbericht:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symboolnaam (bijv. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

---

## ⬆️ Uitvoer

Geeft een `MarketBookGetData`-object terug.

**MarketBookGetData-velden:**

| Veld                   | Type                     | Beschrijving                         |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Lijst met orderboekvermeldingen      |

**MrpcMqlBookInfo-velden:**

| Veld                   | Type      | Beschrijving                         |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Ordertype (enum)                    |
| `price`                | `double`  | Prijsniveau                          |
| `volume`               | `int64`   | Volume in lots (legacy)              |
| `volume_real`          | `double`  | Reëel volume in lots                 |

---

## 🧱 Gerelateerde enums (uit proto)

### `BookType`

Wordt in `MrpcMqlBookInfo` gebruikt om het type orderboekvermelding aan te geven.

| Naam constante          | Waarde | Beschrijving                         |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Sell-order                           |
| `BOOK_TYPE_BUY`         | 1     | Buy-order                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | Sell-order tegen marktprijs          |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Buy-order tegen marktprijs           |

**Gebruik:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# De enum-waarden opvragen
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Alleen het essentiële

* **Wat het is.** Haalt de huidige Level 2-marktgegevens (orderboek) voor een symbool op.
* **Waarom je het nodig hebt.** De marktdiepte, bid/ask-liquiditeit en orderflow analyseren.
* **Abonnement vereist.** Je moet eerst `market_book_add` aanroepen.

---

## 🎯 Doel

Gebruik het om:

* Een huidige DOM-momentopname op te halen
* Bid/ask-liquiditeitsniveaus te analyseren
* De diepte van het orderboek te monitoren
* Steun-/weerstandszones te identificeren
* Het volume op prijsniveaus te berekenen
* Grote orders te detecteren (iceberg-detectie)
* De marktmicrostructuur te analyseren

---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[MarketBookGet - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Abonnement vereist:** je moet `market_book_add` aanroepen vóór deze methode.
* **Lege gegevens:** geeft een lege lijst terug als er geen DOM-gegevens beschikbaar zijn.
* **Broker-ondersteuning:** niet alle brokers leveren DOM-gegevens.
* **Realtime momentopname:** geeft de huidige status terug op het moment van het verzoek.
* **Volumevelden:** gebruik `volume_real` (double) in plaats van `volume` (int64).
* **Prijsniveaus:** gesorteerd op prijs (beste bid/ask eerst).

---

## 🔗 Gebruiksvoorbeelden

### 1) Huidige DOM-gegevens ophalen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Eerst abonneren op het DOM
        await account.market_book_add("EURUSD")

        # De DOM-gegevens ophalen
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Marktdiepte:")
        print(f"Totaal aantal niveaus: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Prijs':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # De eerste 10 niveaus tonen
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) De bid/ask-spread analyseren

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # Abonneren en het DOM ophalen
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Geen DOM-gegevens beschikbaar voor {symbol}")
            return

        # Buy- en sell-orders scheiden
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD-ANALYSE] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) De totale liquiditeit berekenen

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Het totale volume per zijde berekenen
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Totaal aantal DOM-niveaus: {len(dom_data.mql_book_infos)}")
        print(f"  Volume aan de BUY-zijde: {buy_volume:.2f} lots")
        print(f"  Volume aan de SELL-zijde: {sell_volume:.2f} lots")
        print(f"  Totaal volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Sterke liquiditeit aan de BUY-zijde")
            elif sell_percent > 60:
                print("  [SIGNAL] Sterke liquiditeit aan de SELL-zijde")
            else:
                print("  [SIGNAL] Gebalanceerde liquiditeit")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Steun-/weerstandsniveaus vinden

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # De 5 niveaus met het hoogste volume vinden
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Niveaus met het hoogste volume:\n")
        print(f"{'Rang':<6} {'Type':<10} {'Prijs':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Grote volumeclusters kunnen als steun/weerstand fungeren")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) De DOM-onbalans monitoren

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """De DOM-onbalans monitoren gedurende de opgegeven tijd"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        print(f"[MONITORING] {symbol}-DOM-onbalans gedurende {duration} seconden\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # De onbalans berekenen
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Scherm wissen
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM-onbalans ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nOnbalans: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Sterke BUY-druk")
                elif imbalance < -20:
                    print("\n[SIGNAL] Sterke SELL-druk")
                else:
                    print("\n[SIGNAL] Gebalanceerde markt")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Monitoren beëindigd")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Volume at Price (VAP)-analyse

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Het volume groeperen per prijsinterval (bijv. ranges van 5 pips)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # De prijs afronden op het dichtstbijzijnde interval
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sorteren op prijs
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME PER PRIJS] {symbol} (intervallen van {pip_range} pips)\n")
        print(f"{'Prijsbereik':<20} {'Volume':<15} {'Balk':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # De eerste 15 intervallen tonen
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Zie ook

* [MarketBookAdd](./market_book_add.md) - Abonneren op DOM-updates
* [MarketBookRelease](./market_book_release.md) - Abonnement op DOM opzeggen
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Huidige tick-koersen ophalen
