# Hämta marknadsdjupsdata

> **Begäran:** hämta aktuella marknadsdjupsdata (orderbok) för en prenumererad symbol.

**API-information:**

* **Python-API:** `MT5Account.market_book_get(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `MarketBookGet` (definierad i `mt5-term-api-market-info.proto`)
* **Enums i denna metod:** 1 enum med 4 konstanter (1 utdata)

### RPC

* **Tjänst:** `mt5_term_api.MarketInfo`
* **Metod:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Klient på låg nivå (genererad):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Hämtar aktuella marknadsdjupsdata (DOM) för en symbol.

        Returns:
            MarketBookGetData: en lista med bokposter för symbolens DOM.
        """
```

**Begäranmeddelande:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolnamn (t.ex. "EURUSD")                   |
| `deadline`           | `Optional[datetime]`           | Tidsgräns för operationen (valfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta begäran (valfri)     |

---

## ⬆️ Utdata

Returnerar ett `MarketBookGetData`-objekt.

**MarketBookGetData-fält:**

| Fält                   | Typ                      | Beskrivning                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Lista med orderbokposter             |

**MrpcMqlBookInfo-fält:**

| Fält                   | Typ       | Beskrivning                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Ordertyp (enum)                     |
| `price`                | `double`  | Prisnivå                             |
| `volume`               | `int64`   | Volym i lots (legacy)                |
| `volume_real`          | `double`  | Verklig volym i lots                 |

---

## 🧱 Relaterade enums (från proto)

### `BookType`

Används i `MrpcMqlBookInfo` för att ange typ av orderbokspost.

| Konstantnamn            | Värde | Beskrivning                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Säljorder                            |
| `BOOK_TYPE_BUY`         | 1     | Köporder                             |
| `BOOK_TYPE_SELL_MARKET` | 2     | Säljorder till marknadspris          |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Köporder till marknadspris           |

**Användning:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Åtkomst till enum-värden
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Bara det väsentliga

* **Vad det är.** Hämtar aktuell Level 2-marknadsdata (orderbok) för en symbol.
* **Varför du behöver det.** Analysera marknadsdjup, bid/ask-likviditet och orderflöde.
* **Prenumeration krävs.** Måste anropa `market_book_add` först.

---

## 🎯 Syfte

Använd det för att:

* Hämta aktuell DOM-ögonblicksbild
* Analysera bid/ask-likviditetsnivåer
* Övervaka orderbokens djup
* Identifiera stöd-/motståndszoner
* Beräkna volym på prisnivåer
* Upptäcka stora ordrar (iceberg-detektering)
* Analys av marknadens mikrostruktur

---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[MarketBookGet - Hur det fungerar](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Prenumeration krävs:** måste anropa `market_book_add` innan denna metod.
* **Tomma data:** returnerar en tom lista om inga DOM-data är tillgängliga.
* **Broker-stöd:** alla brokrar tillhandahåller inte DOM-data.
* **Realtidsögonblicksbild:** returnerar aktuellt tillstånd vid tidpunkten för begäran.
* **Volymfält:** använd `volume_real` (`double`) i stället för `volume` (`int64`).
* **Prisnivåer:** sorterade efter pris (bästa bid/ask först).

---

## 🔗 Användningsexempel

### 1) Hämta aktuella DOM-data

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
        # Prenumerera först på DOM
        await account.market_book_add("EURUSD")

        # Hämta DOM-data
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Marknadsdjup:")
        print(f"Totalt antal nivåer: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Typ':<10} {'Pris':<15} {'Volym':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Visa de första 10 nivåerna
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analysera bid/ask-spread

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

        # Prenumerera och hämta DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Inga DOM-data tillgängliga för {symbol}")
            return

        # Separera köp- och säljordrar
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD-ANALYS] {symbol}")
            print(f"  Bästa Bid: {best_bid.price:.5f} (Volym: {best_bid.volume_real:.2f})")
            print(f"  Bästa Ask: {best_ask.price:.5f} (Volym: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Beräkna total likviditet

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

        # Beräkna total volym per sida
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Totalt antal DOM-nivåer: {len(dom_data.mql_book_infos)}")
        print(f"  BUY-sidans volym: {buy_volume:.2f} lots")
        print(f"  SELL-sidans volym: {sell_volume:.2f} lots")
        print(f"  Total volym: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Stark likviditet på BUY-sidan")
            elif sell_percent > 60:
                print("  [SIGNAL] Stark likviditet på SELL-sidan")
            else:
                print("  [SIGNAL] Balanserad likviditet")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Hitta stöd-/motståndsnivåer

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

        # Hitta de 5 nivåerna med högst volym
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[NYCKELNIVÅER] {symbol} - Nivåer med högst volym:\n")
        print(f"{'Rang':<6} {'Typ':<10} {'Pris':<15} {'Volym':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Stora volymkluster kan fungera som stöd/motstånd")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Övervaka DOM-obalans

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Övervaka DOM-obalans under angiven varaktighet"""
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
        print(f"[MONITORING] {symbol} DOM-obalans i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Beräkna obalans
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Rensa skärmen
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM-obalans ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nObalans: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Starkt BUY-tryck")
                elif imbalance < -20:
                    print("\n[SIGNAL] Starkt SELL-tryck")
                else:
                    print("\n[SIGNAL] Balanserad marknad")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Övervakning avslutad")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analys av volym per pris (VAP)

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

        # Gruppera volym efter prisintervall (t.ex. 5 pip-intervall)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Avrunda priset till närmaste intervall
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sortera efter pris
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLYM PER PRIS] {symbol} ({pip_range} pip-intervall)\n")
        print(f"{'Prisintervall':<20} {'Volym':<15} {'Stapel':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Visa de 15 översta intervallen
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Se även

* [MarketBookAdd](./market_book_add.md) - Prenumerera på DOM-uppdateringar
* [MarketBookRelease](./market_book_release.md) - Avsluta prenumerationen på DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hämta aktuella tick-priser
