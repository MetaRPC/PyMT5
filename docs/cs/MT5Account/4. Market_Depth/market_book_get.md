# Získání dat hloubky trhu

> **Požadavek:** Získání aktuálních dat hloubky trhu (kniha pokynů) pro přihlášený symbol.

**Informace o API:**

* **Python API:** `MT5Account.market_book_get(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto definice:** `MarketBookGet` (definováno v `mt5-term-api-market-info.proto`)
* **Enumy v této metodě:** 1 enum se 4 konstantami (1 výstup)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metoda:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Nízkoúrovňový klient (generovaný):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Získá aktuální data hloubky trhu (DOM) pro symbol.

        Vrací:
            MarketBookGetData: Seznam záznamů knihy pokynů pro DOM daného symbolu.
        """
```

**Zpráva požadavku:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Název symbolu (např. "EURUSD")                |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Událost pro zrušení požadavku (volitelné)     |

---

## ⬆️ Výstup

Vrací objekt `MarketBookGetData`.

**Pole MarketBookGetData:**

| Pole                   | Typ                      | Popis                                |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Seznam záznamů knihy pokynů          |

**Pole MrpcMqlBookInfo:**

| Pole                   | Typ       | Popis                                |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Typ pokynu (enum)                   |
| `price`                | `double`  | Cenová úroveň                        |
| `volume`               | `int64`   | Objem v lotech (legacy)              |
| `volume_real`          | `double`  | Skutečný objem v lotech              |

---

## 🧱 Související enumy (z proto)

### `BookType`

Používá se v `MrpcMqlBookInfo` k označení typu záznamu knihy pokynů.

| Název konstanty         | Hodnota | Popis                                |
| ----------------------- | ------- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0       | Pokyn sell                           |
| `BOOK_TYPE_BUY`         | 1       | Pokyn buy                            |
| `BOOK_TYPE_SELL_MARKET` | 2       | Pokyn sell za tržní cenu             |
| `BOOK_TYPE_BUY_MARKET`  | 3       | Pokyn buy za tržní cenu              |

**Použití:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Přístup k hodnotám enumu
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Jen to podstatné

* **Co to je.** Získá aktuální tržní data úrovně 2 (kniha pokynů) pro symbol.
* **Proč to potřebujete.** Analýza hloubky trhu, likvidity bid/ask a toku pokynů.
* **Vyžadován odběr.** Nejprve je nutné zavolat `market_book_add`.

---

## 🎯 Účel

Použijte jej k:

* Získání aktuálního snímku DOM
* Analýze úrovní likvidity bid/ask
* Sledování hloubky knihy pokynů
* Identifikaci zón support/rezistence
* Výpočtu objemu na cenových úrovních
* Detekci velkých pokynů (detekce icebergů)
* Analýze mikrostruktury trhu

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[MarketBookGet - Jak to funguje](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Vyžadován odběr:** Před touto metodou je nutné zavolat `market_book_add`.
* **Prázdná data:** Vrací prázdný seznam, pokud nejsou k dispozici data DOM.
* **Podpora brokera:** Ne všichni brokeři poskytují data DOM.
* **Snímek v reálném čase:** Vrací aktuální stav v okamžiku požadavku.
* **Pole objemu:** Místo `volume` (int64) používejte `volume_real` (double).
* **Cenové úrovně:** Seřazeno podle ceny (nejlepší bid/ask jako první).

---

## 🔗 Příklady použití

### 1) Získání aktuálních dat DOM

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
        # Nejprve se přihlaste k odběru DOM
        await account.market_book_add("EURUSD")

        # Získání dat DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Hloubka trhu EURUSD:")
        print(f"Celkem úrovní: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Typ':<10} {'Cena':<15} {'Objem':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Zobrazit prvních 10 úrovní
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analýza spreadu bid/ask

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

        # Přihlášení k odběru a získání DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[VAROVÁNÍ] Pro {symbol} nejsou k dispozici žádná data DOM")
            return

        # Oddělení pokynů buy a sell
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[ANALÝZA SPREADU] {symbol}")
            print(f"  Nejlepší Bid: {best_bid.price:.5f} (Objem: {best_bid.volume_real:.2f})")
            print(f"  Nejlepší Ask: {best_ask.price:.5f} (Objem: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Výpočet celkové likvidity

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

        # Výpočet celkového objemu podle strany
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIKVIDITA] {symbol}")
        print(f"  Celkem úrovní DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Objem na straně BUY: {buy_volume:.2f} lotů")
        print(f"  Objem na straně SELL: {sell_volume:.2f} lotů")
        print(f"  Celkový objem: {total_volume:.2f} lotů")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNÁL] Silná likvidita na straně BUY")
            elif sell_percent > 60:
                print("  [SIGNÁL] Silná likvidita na straně SELL")
            else:
                print("  [SIGNÁL] Vyvážená likvidita")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Nalezení úrovní support/rezistence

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

        # Nalezení 5 úrovní s nejvyšším objemem
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KLÍČOVÉ ÚROVNĚ] {symbol} - Úrovně s nejvyšším objemem:\n")
        print(f"{'Pořadí':<6} {'Typ':<10} {'Cena':<15} {'Objem':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[POZN.] Velké shluky objemu mohou fungovat jako support/rezistence")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Sledování nerovnováhy DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Sledování nerovnováhy DOM po zadanou dobu"""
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
        print(f"[SLEDOVÁNÍ] Nerovnováha DOM pro {symbol} po dobu {duration} sekund\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Výpočet nerovnováhy
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Vymazání obrazovky
                print("\033[2J\033[H")

                print(f"=== Nerovnováha DOM {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lotů")
                print(f"SELL: {sell_volume:>8.2f} lotů")
                print(f"\nNerovnováha: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNÁL] Silný tlak BUY")
                elif imbalance < -20:
                    print("\n[SIGNÁL] Silný tlak SELL")
                else:
                    print("\n[SIGNÁL] Vyvážený trh")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[ZASTAVENO] Sledování ukončeno")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analýza objemu na ceně (VAP)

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

        # Seskupení objemu do cenových přihrádek (např. rozsahy po 5 pipech)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Zaokrouhlení ceny na nejbližší přihrádku
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Seřazení podle ceny
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[OBJEM NA CENĚ] {symbol} (přihrádky po {pip_range} pipech)\n")
        print(f"{'Cenové rozpětí':<20} {'Objem':<15} {'Sloupec':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Zobrazit prvních 15 přihrádek
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lotů  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Viz také

* [MarketBookAdd](./market_book_add.md) - Přihlášení k odběru aktualizací DOM
* [MarketBookRelease](./market_book_release.md) - Odhlášení z odběru DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Získání aktuálních cen tick
