# Piaci mélység (DOM) adat lekérése

> **Kérés:** aktuális Depth of Market (order book) adat egy feliratkozott szimbólumhoz.

**API információk:**

* **Python API:** `MT5Account.market_book_get(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.MarketInfo`
* **Proto definíció:** `MarketBookGet` (definiálva: `mt5-term-api-market-info.proto`)
* **Enumok ebben a metódusban:** 1 enum, 4 konstans (kimenet)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Alacsony szintű kliens (generált):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Az aktuális Depth of Market (DOM) adatot adja vissza egy szimbólumhoz.

        Returns:
            MarketBookGetData: A szimbólum DOM könyv bejegyzéseinek listája.
        """
```

**Kérés üzenet:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Bemenet

| Paraméter            | Típus                           | Leírás                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Szimbólumnév (pl. „EURUSD”)                  |
| `deadline`           | `Optional[datetime]`           | Művelet határideje (opcionális)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Kérés megszakítása (opcionális)        |

---

## ⬆️ Kimenet

`MarketBookGetData` objektum.

**MarketBookGetData mezők:**

| Mező                  | Típus                     | Leírás                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Order book bejegyzések listája           |

**MrpcMqlBookInfo mezők:**

| Mező                  | Típus      | Leírás                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Megbízás típus (enum)                   |
| `price`                | `double`  | Árszint                          |
| `volume`               | `int64`   | Volumen lotban (legacy)              |
| `volume_real`          | `double`  | Valós volumen lotban                  |

---

## 🧱 Kapcsolódó enumok (a proto-ból)

### `BookType`

A `MrpcMqlBookInfo` order book bejegyzés típusát jelöli.

| Konstans neve           | Érték | Leírás                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Sell megbízás                           |
| `BOOK_TYPE_BUY`         | 1     | Buy megbízás                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | Sell megbízás piaci áron           |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Buy megbízás piaci áron            |

**Használat:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Enum értékek elérése
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Lényeg röviden

* **Mi ez.** Aktuális Level 2 piaci adat (order book) egy szimbólumhoz.
* **Miért kell.** Piaci mélység, bid/ask likviditás és order flow elemzése.
* **Feliratkozás kötelező.** Előbb `market_book_add`.

---

## 🎯 Cél

* Aktuális DOM pillanatkép
* Bid/ask likviditási szintek elemzése
* Order book mélység monitorozása
* Támasz/ellenállás zónák azonosítása
* Volumen árszintenként
* Nagy megbízások észlelése (iceberg)
* Piaci mikrostruktúra elemzés

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**[market_book_get – hogyan működik](../HOW_IT_WORK/4.%20Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** `execute_with_reconnect` átmeneti gRPC hibákra.
* **Feliratkozás kötelező:** Előbb `market_book_add`.
* **Üres adat:** Üres lista, ha nincs DOM adat.
* **Bróker támogatás:** Nem minden bróker ad DOM adatot.
* **Valós idejű pillanatkép:** A kérés pillanatában aktuális állapot.
* **Volumen mezők:** `volume_real` (double) a `volume` (int64) helyett.
* **Árszintek:** Ár szerint rendezve (legjobb bid/ask elől).

---

## 🔗 Használati példák

### 1) Aktuális DOM adat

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
        # Először feliratkozás DOM-ra
        await account.market_book_add("EURUSD")

        # DOM adat lekérése
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD Market Depth:")
        print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Első 10 szint
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Bid/ask spread elemzése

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

        # Feliratkozás és DOM lekérés
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] No DOM data available for {symbol}")
            return

        # Buy és sell megbízások szétválasztása
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Best Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Teljes likviditás számítása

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

        # Összes volumen oldalanként
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total DOM levels: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side volume: {buy_volume:.2f} lots")
        print(f"  SELL side volume: {sell_volume:.2f} lots")
        print(f"  Total volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Strong BUY side liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] Strong SELL side liquidity")
            else:
                print("  [SIGNAL] Balanced liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Támasz/ellenállás szintek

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

        # Top 5 volumen szint
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - Highest Volume Levels:\n")
        print(f"{'Rank':<6} {'Type':<10} {'Price':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Nagy volumen klaszterek támasz/ellenállásként viselkedhetnek")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM egyensúlytalanság monitorozása

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """DOM egyensúlytalanság monitorozása megadott ideig"""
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
        print(f"[MONITORING] {symbol} DOM imbalance for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Egyensúlytalanság számítása
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Képernyő törlése
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM Imbalance ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nImbalance: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Strong BUY pressure")
                elif imbalance < -20:
                    print("\n[SIGNAL] Strong SELL pressure")
                else:
                    print("\n[SIGNAL] Balanced market")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Monitoring ended")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Volumen áron (VAP) elemzés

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

        # Volumen csoportosítása ár binekbe (pl. 5 pip tartomány)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Ár kerekítése a legközelebbi binre
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Rendezés ár szerint
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip bins)\n")
        print(f"{'Price Range':<20} {'Volume':<15} {'Bar':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Top 15 bin
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Lásd még

* [market_book_add](./market_book_add.md) – feliratkozás DOM frissítésekre
* [market_book_release](./market_book_release.md) – leiratkozás DOM-ról
* [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) – aktuális tick árak
