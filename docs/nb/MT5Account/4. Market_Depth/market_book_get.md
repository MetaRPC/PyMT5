# Hente markedsdybdedata

> **Forespørsel:** Hent gjeldende Depth of Market (ordrebok)-data for et abonnert symbol.

**API-informasjon:**

* **Python-API:** `MT5Account.market_book_get(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.MarketInfo`
* **Proto-definisjon:** `MarketBookGet` (definert i `mt5-term-api-market-info.proto`)
* **Enum i denne metoden:** 1 enum med 4 konstanter (1 utdata)

### RPC

* **Tjeneste:** `mt5_term_api.MarketInfo`
* **Metode:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Lavnivåklient (generert):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Henter gjeldende Depth of Market (DOM)-data for et symbol.

        Returnerer:
            MarketBookGetData: En liste med bokposter for symbolets DOM.
        """
```

**Forespørselsmelding:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbolnavn
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolnavn (f.eks. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

---

## ⬆️ Utdata

Returnerer et `MarketBookGetData`-objekt.

**Felt i MarketBookGetData:**

| Felt                   | Type                     | Beskrivelse                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Liste med poster i ordreboken        |

**Felt i MrpcMqlBookInfo:**

| Felt                   | Type      | Beskrivelse                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Ordretype (enum)                    |
| `price`                | `double`  | Prisnivå                             |
| `volume`               | `int64`   | Volum i lot (eldre felt)             |
| `volume_real`          | `double`  | Reelt volum i lot                    |

---

## 🧱 Relaterte enum (fra proto)

### `BookType`

Brukes i `MrpcMqlBookInfo` for å angi type for posten i ordreboken.

| Konstantnavn            | Verdi | Beskrivelse                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Sell-ordre                           |
| `BOOK_TYPE_BUY`         | 1     | Buy-ordre                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | Sell-ordre til markedspris           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Buy-ordre til markedspris            |

**Bruk:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Få tilgang til enum-verdier
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Det viktigste

* **Hva det er.** Henter gjeldende Level 2-markedsdata (ordrebok) for et symbol.
* **Hvorfor du trenger det.** Analyser markedsdybde, bid/ask-likviditet og ordreflyt.
* **Abonnement kreves.** Du må kalle `market_book_add` først.

---

## 🎯 Formål

Bruk den til å:

* Hente gjeldende DOM-øyeblikksbilde
* Analysere bid/ask-likviditetsnivåer
* Overvåke dybden i ordreboken
* Identifisere støtte-/motstandssoner
* Beregne volum på prisnivåer
* Oppdage store ordre (iceberg-deteksjon)
* Analysere markedsmikrostruktur

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[MarketBookGet - Slik virker det](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_get_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Abonnement kreves:** Du må kalle `market_book_add` før denne metoden.
* **Tomme data:** Returnerer tom liste hvis ingen DOM-data er tilgjengelige.
* **Broker-støtte:** Ikke alle brokere leverer DOM-data.
* **Sanntidsøyeblikksbilde:** Returnerer gjeldende tilstand på tidspunktet for forespørselen.
* **Volumfelt:** Bruk `volume_real` (double) i stedet for `volume` (int64).
* **Prisnivåer:** Sortert etter pris (beste bid/ask først).

---

## 🔗 Brukseksempler

### 1) Hent gjeldende DOM-data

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
        # Abonner først på DOM
        await account.market_book_add("EURUSD")

        # Hent DOM-data
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Markedsdybde:")
        print(f"Totalt antall nivåer: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Pris':<15} {'Volum':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Vis de første 10 nivåene
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analyser bid/ask-spread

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

        # Abonner og hent DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Ingen DOM-data tilgjengelig for {symbol}")
            return

        # Skill buy- og sell-ordre
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Beste Bid: {best_bid.price:.5f} (Volum: {best_bid.volume_real:.2f})")
            print(f"  Beste Ask: {best_ask.price:.5f} (Volum: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pip)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Beregn total likviditet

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

        # Beregn totalt volum per side
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Totalt antall DOM-nivåer: {len(dom_data.mql_book_infos)}")
        print(f"  BUY-side volum: {buy_volume:.2f} lot")
        print(f"  SELL-side volum: {sell_volume:.2f} lot")
        print(f"  Totalt volum: {total_volume:.2f} lot")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Sterk BUY-side likviditet")
            elif sell_percent > 60:
                print("  [SIGNAL] Sterk SELL-side likviditet")
            else:
                print("  [SIGNAL] Balansert likviditet")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Finn støtte-/motstandsnivåer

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

        # Finn de 5 nivåene med høyest volum
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Nivåer med høyest volum:\n")
        print(f"{'Rang':<6} {'Type':<10} {'Pris':<15} {'Volum':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Store volumklynger kan fungere som støtte/motstand")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Overvåk DOM-ubalanse

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Overvåk DOM-ubalanse i angitt varighet"""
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
        print(f"[MONITORING] {symbol} DOM-ubalanse i {duration} sekunder\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Beregn ubalanse
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Tøm skjermen
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM-ubalanse ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lot")
                print(f"SELL: {sell_volume:>8.2f} lot")
                print(f"\nUbalanse: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Sterkt BUY-press")
                elif imbalance < -20:
                    print("\n[SIGNAL] Sterkt SELL-press")
                else:
                    print("\n[SIGNAL] Balansert marked")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Overvåking avsluttet")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Volum på pris (VAP)-analyse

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

        # Grupper volum etter prisbøtter (f.eks. 5 pip-intervaller)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Rund prisen til nærmeste bøtte
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sorter etter pris
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip-bøtter)\n")
        print(f"{'Prisintervall':<20} {'Volum':<15} {'Søyle':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Vis de 15 første bøttene
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lot  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Se også

* [MarketBookAdd](./market_book_add.md) - Abonner på DOM-oppdateringer
* [MarketBookRelease](./market_book_release.md) - Avslutt DOM-abonnement
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hent gjeldende tick-priser
