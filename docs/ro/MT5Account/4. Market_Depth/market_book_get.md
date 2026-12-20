# Citirea registrului de ordine

> Citește starea curentă a registrului de ordine pentru un instrument la care te-ai abonat.

**Date despre API:**

* **API Python:** `MT5Account.market_book_get(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `MarketBookGet` (definit în `mt5-term-api-market-info.proto`)
* **Enumerări:** Răspunsul folosește o enumerare cu patru constante.

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Client generat de nivel jos:** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Citește starea curentă a registrului de ordine pentru instrument.

        Rezultat:
            MarketBookGetData: Lista intrărilor din registrul instrumentului.
        """
```

**Mesajul cererii:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Numele instrumentului
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Numele instrumentului, de exemplu "EURUSD"                  |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

---

## ⬆️ Rezultat

Metoda returnează un obiect `MarketBookGetData`.

**Câmpurile obiectului MarketBookGetData:**

| Câmp                   | Tip                      | Descriere                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos` | `list[MrpcMqlBookInfo]` | Lista intrărilor din registru |

**Câmpurile obiectului MrpcMqlBookInfo:**

| Câmp                   | Tip       | Descriere                          |
| ---------------------- | --------- | ------------------------------------ |
| `type` | `BookType` | Tipul ordinului (enumerare) |
| `price` | `double` | Nivelul de preț |
| `volume` | `int64` | Volumul în loturi, în formatul vechi |
| `volume_real` | `double` | Volumul real în loturi |

---

## 🧱 Enumerări din definițiile Protobuf

### `BookType`

În `MrpcMqlBookInfo`, enumerarea indică tipul intrării din registru.

| Constantă | Valoare | Descriere |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL` | 0 | Ordin de vânzare |
| `BOOK_TYPE_BUY` | 1 | Ordin de cumpărare |
| `BOOK_TYPE_SELL_MARKET` | 2 | Ordin de vânzare la piață |
| `BOOK_TYPE_BUY_MARKET` | 3 | Ordin de cumpărare la piață |

**Utilizare:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Accesează valorile enumerării
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Pe scurt

* **Ce face.** Citește datele curente de nivel 2 pentru instrument.
* **De ce e utilă.** Poți analiza adâncimea pieței, lichiditatea de pe ambele părți și fluxul ordinelor.
* **Abonament obligatoriu.** Apelează mai întâi `market_book_add`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* citi starea curentă a registrului;
* analiza lichiditatea la cumpărare și la vânzare;
* urmări adâncimea registrului de ordine;
* identifica posibile zone de suport și rezistență;
* calcula volumul pe niveluri de preț;
* identifica ordine mari afișate în registru și investiga eventuale ordine iceberg;
* analiza microstructura pieței.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[MarketBookGet— cum funcționează](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Abonament:** Apelează `market_book_add` înainte de a citi registrul.
* **Listă goală:** Dacă nu sunt disponibile date, metoda returnează o listă goală.
* **Disponibilitate:** Datele DOM depind de broker.
* **Stare la momentul cererii:** Răspunsul reflectă registrul în momentul apelului.
* **Volum:** Folosește câmpul `volume_real`, de tip `double`, pentru volumul cu zecimale.
* **Niveluri de preț:** Cele mai bune niveluri Bid și Ask apar primele.

---

## 🔗 Exemple de utilizare

### 1) Citește starea curentă a registrului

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
        # Activează mai întâi abonamentul
        await account.market_book_add("EURUSD")

        # Citește registrul
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Registrul de ordine pentru EURUSD:")
        print(f"Număr total de niveluri: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Tip':<10} {'Preț':<15} {'Volum':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Afișează primele 10 niveluri
            entry_type = "VÂNZARE" if entry.type in [0, 2] else "CUMPĂRARE"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analizează diferența dintre Bid și Ask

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

        # Activează abonamentul și citește registrul
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[ATENȚIE] Datele DOM pentru {symbol} nu sunt disponibile")
            return

        # Separă ordinele de cumpărare de cele de vânzare
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[ANALIZA SPREAD-ULUI] {symbol}")
            print(f"  Cel mai bun Bid: {best_bid.price:.5f} (volum: {best_bid.volume_real:.2f})")
            print(f"  Cel mai bun Ask: {best_ask.price:.5f} (volum: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Calculează lichiditatea totală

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

        # Calculează volumul total pentru fiecare parte
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LICHIDITATE] {symbol}")
        print(f"  Număr total de niveluri în registru: {len(dom_data.mql_book_infos)}")
        print(f"  Volum la cumpărare: {buy_volume:.2f} loturi")
        print(f"  Volum la vânzare: {sell_volume:.2f} loturi")
        print(f"  Volum total: {total_volume:.2f} loturi")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  Cumpărare: {buy_percent:.1f}% | Vânzare: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SEMNAL] Lichiditate ridicată la cumpărare")
            elif sell_percent > 60:
                print("  [SEMNAL] Lichiditate ridicată la vânzare")
            else:
                print("  [SEMNAL] Lichiditate echilibrată")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Caută niveluri de suport și rezistență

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

        # Identifică cele cinci niveluri cu cel mai mare volum
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[NIVELURI IMPORTANTE] {symbol} — cele mai mari volume:\n")
        print(f"{'Loc':<6} {'Tip':<10} {'Preț':<15} {'Volum':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "VÂNZARE" if entry.type in [0, 2] else "CUMPĂRARE"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTĂ] Zonele cu volum ridicat pot acționa ca suport sau rezistență")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Urmărește dezechilibrul din registru

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Urmărește dezechilibrul din registru în intervalul specificat."""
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
        print(f"[MONITORIZARE] Urmăresc dezechilibrul din registrul {symbol} timp de {duration} secunde\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Calculează dezechilibrul
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Șterge conținutul ecranului
                print("\033[2J\033[H")

                print(f"=== Dezechilibrul din registrul {symbol} ===\n")
                print(f"Cumpărare: {buy_volume:>8.2f} loturi")
                print(f"Vânzare:   {sell_volume:>8.2f} loturi")
                print(f"\nDezechilibru: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SEMNAL] Presiune ridicată la cumpărare")
                elif imbalance < -20:
                    print("\n[SEMNAL] Presiune ridicată la vânzare")
                else:
                    print("\n[SEMNAL] Piață echilibrată")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOP] Monitorizarea s-a încheiat")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analizează volumul pe intervale de preț (VAP)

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

        # Grupează volumul pe intervale de preț, de exemplu din 5 în 5 pips
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Rotunjește prețul la cel mai apropiat interval
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sortează după preț
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUM PE INTERVALE DE PREȚ] {symbol} (intervale de {pip_range} pips)\n")
        print(f"{'Interval de preț':<20} {'Volum':<15} {'Bară':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Afișează primele 15 intervale
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} loturi  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Vezi și

* [MarketBookAdd](./market_book_add.md) — activează abonamentul la registru.
* [MarketBookRelease](./market_book_release.md) — închide abonamentul.
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) — citește ultima cotație.
