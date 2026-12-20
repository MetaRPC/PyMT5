# Hent Market Depth-data

> **Anmodning:** Hent aktuelle data for Depth of Market (ordrebogen) for et symbol, der er abonneret på.

**API-information:**

* **Python API:** `MT5Account.market_book_get(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definition:** `MarketBookGet` (defineret i `mt5-term-api-market-info.proto`)
* **Enums i denne metode:** 1 enum med 4 konstanter (1 output)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Lav-niveau-klient (genereret):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Henter de aktuelle Depth of Market (DOM)-data for et symbol.

        Returns:
            MarketBookGetData: En liste over bogposter for symbolets DOM.
        """
```

**Anmodningsbesked:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolnavn (f.eks. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

---

## ⬆️ Output

Returnerer et `MarketBookGetData`-objekt.

**MarketBookGetData-felter:**

| Felt                   | Type                     | Beskrivelse                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Liste over poster i ordrebogen       |

**MrpcMqlBookInfo-felter:**

| Felt                   | Type      | Beskrivelse                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Ordretype (enum)                    |
| `price`                | `double`  | Prisniveau                           |
| `volume`               | `int64`   | Volumen i lots (ældre felt)          |
| `volume_real`          | `double`  | Reel volumen i lots                  |

---

## 🧱 Relaterede enums (fra proto)

### `BookType`

Bruges i `MrpcMqlBookInfo` til at angive typen af en post i ordrebogen.

| Konstantnavn            | Værdi | Beskrivelse                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Sælgsordre                           |
| `BOOK_TYPE_BUY`         | 1     | Købsordre                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | Sælgsordre til markedspris           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Købsordre til markedspris            |

**Brug:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Tilgå enum-værdier
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Kun det væsentlige

* **Hvad det er.** Henter aktuelle Level 2-markedsdata (ordrebogen) for et symbol.
* **Hvorfor du har brug for det.** Analysér markedsdybde, bid/ask-likviditet og ordreflow.
* **Abonnement påkrævet.** Du skal kalde `market_book_add` først.

---

## 🎯 Formål

Brug den til at:

* Hente et aktuelt DOM-øjebliksbillede
* Analysere bid/ask-likviditetsniveauer
* Overvåge ordrebogens dybde
* Identificere støtte-/modstandszoner
* Beregne volumen på prisniveauer
* Opdage store ordrer (iceberg-detektion)
* Analysere markedets mikrostruktur

---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[MarketBookGet - Sådan virker det](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Abonnement påkrævet:** Du skal kalde `market_book_add` før denne metode.
* **Tomme data:** Returnerer en tom liste, hvis der ikke er DOM-data tilgængelige.
* **Broker-understøttelse:** Ikke alle brokere leverer DOM-data.
* **Realtids-øjebliksbillede:** Returnerer den aktuelle tilstand på anmodningstidspunktet.
* **Volumenfelter:** Brug `volume_real` (double) i stedet for `volume` (int64).
* **Prisniveauer:** Sorteret efter pris (bedste bid/ask først).

---

## 🔗 Eksempler på brug

### 1) Hent aktuelle DOM-data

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
        # Abonnér først på DOM
        await account.market_book_add("EURUSD")

        # Hent DOM-data
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Market Depth:")
        print(f"Antal niveauer i alt: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Pris':<15} {'Volumen':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Vis de første 10 niveauer
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analysér bid/ask-spread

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

        # Abonnér og hent DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[ADVARSEL] Ingen DOM-data tilgængelige for {symbol}")
            return

        # Adskil buy- og sell-ordrer
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD-ANALYSE] {symbol}")
            print(f"  Bedste Bid: {best_bid.price:.5f} (Volumen: {best_bid.volume_real:.2f})")
            print(f"  Bedste Ask: {best_ask.price:.5f} (Volumen: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Beregn samlet likviditet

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

        # Beregn samlet volumen per side
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIKVIDITET] {symbol}")
        print(f"  Samlet antal DOM-niveauer: {len(dom_data.mql_book_infos)}")
        print(f"  Volumen på BUY-siden: {buy_volume:.2f} lots")
        print(f"  Volumen på SELL-siden: {sell_volume:.2f} lots")
        print(f"  Samlet volumen: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Stærk likviditet på BUY-siden")
            elif sell_percent > 60:
                print("  [SIGNAL] Stærk likviditet på SELL-siden")
            else:
                print("  [SIGNAL] Balanceret likviditet")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Find støtte-/modstandsniveauer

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

        # Find de 5 niveauer med størst volumen
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[VIGTIGE NIVEAUER] {symbol} - Niveauer med størst volumen:\n")
        print(f"{'Rang':<6} {'Type':<10} {'Pris':<15} {'Volumen':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[BEMÆRK] Store volumenklynger kan fungere som støtte/modstand")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Overvåg DOM-ubalance

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Overvåg DOM-ubalance i den angivne varighed"""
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
        print(f"[OVERVÅGER] {symbol} DOM-ubalance i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Beregn ubalance
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Ryd skærmen
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM-ubalance ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nUbalance: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Stærkt BUY-pres")
                elif imbalance < -20:
                    print("\n[SIGNAL] Stærkt SELL-pres")
                else:
                    print("\n[SIGNAL] Balanceret marked")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPET] Overvågning afsluttet")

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

        # Gruppér volumen i prisintervaller (f.eks. 5-pip-intervaller)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Afrund prisen til nærmeste interval
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sortér efter pris
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range}-pip-intervaller)\n")
        print(f"{'Prisinterval':<20} {'Volumen':<15} {'Bjælke':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Vis de øverste 15 intervaller
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Se også

* [MarketBookAdd](./market_book_add.md) - Abonnér på DOM-opdateringer
* [MarketBookRelease](./market_book_release.md) - Afmeld abonnement på DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hent aktuelle tick-priser
