# Ottenere i dati di profondità del mercato

> **Richiesta:** recupera i dati attuali di Profondità di mercato (libro degli ordini) per un simbolo sottoscritto.

**Informazioni sull'API:**

* **API Python:** `MT5Account.market_book_get(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `MarketBookGet` (definito in `mt5-term-api-market-info.proto`)
* **Enum in questo metodo:** 1 enum con 4 costanti (1 di output)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Client di basso livello (generato):** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        Ottiene i dati attuali di Profondità di mercato (DOM) per un simbolo.

        Returns:
            MarketBookGetData: Una lista di voci del book per il DOM del simbolo.
        """
```

**Messaggio di richiesta:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nome del simbolo (ad es. "EURUSD")            |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

---

## ⬆️ Output

Restituisce un oggetto `MarketBookGetData`.

**Campi di MarketBookGetData:**

| Campo                  | Tipo                     | Descrizione                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Lista delle voci del libro degli ordini |

**Campi di MrpcMqlBookInfo:**

| Campo                  | Tipo      | Descrizione                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Tipo di ordine (enum)               |
| `price`                | `double`  | Livello di prezzo                    |
| `volume`               | `int64`   | Volume in lots (legacy)             |
| `volume_real`          | `double`  | Volume reale in lots                |

---

## 🧱 Enum correlati (da proto)

### `BookType`

Usato in `MrpcMqlBookInfo` per indicare il tipo di voce del libro degli ordini.

| Nome della costante     | Valore | Descrizione                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Ordine di vendita                    |
| `BOOK_TYPE_BUY`         | 1     | Ordine di acquisto                   |
| `BOOK_TYPE_SELL_MARKET` | 2     | Ordine di vendita al prezzo di mercato |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Ordine di acquisto al prezzo di mercato |

**Utilizzo:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Accedi ai valori dell'enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Solo l'essenziale

* **Che cos'è.** Recupera i dati di mercato di Livello 2 (libro degli ordini) attuali per un simbolo.
* **Perché ti serve.** Analizzare la profondità di mercato, la liquidità bid/ask e il flusso degli ordini.
* **Iscrizione necessaria.** Devi prima chiamare `market_book_add`.

---

## 🎯 Scopo

Usalo per:

* Ottenere lo snapshot DOM attuale
* Analizzare i livelli di liquidità bid/ask
* Monitorare la profondità del libro degli ordini
* Identificare le zone di supporto/resistenza
* Calcolare il volume ai vari livelli di prezzo
* Rilevare ordini di grandi dimensioni (rilevamento iceberg)
* Analisi della microstruttura di mercato

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[MarketBookGet - Come funziona](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Iscrizione necessaria:** devi chiamare `market_book_add` prima di questo metodo.
* **Dati vuoti:** restituisce una lista vuota se non ci sono dati DOM disponibili.
* **Supporto del broker:** non tutti i broker forniscono dati DOM.
* **Snapshot in tempo reale:** restituisce lo stato attuale al momento della richiesta.
* **Campi di volume:** usa `volume_real` (double) invece di `volume` (int64).
* **Livelli di prezzo:** ordinati per prezzo (prima il miglior bid/ask).

---

## 🔗 Esempi di utilizzo

### 1) Ottenere i dati DOM attuali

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
        # Prima, iscriviti al DOM
        await account.market_book_add("EURUSD")

        # Ottieni i dati DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Profondità di mercato di EURUSD:")
        print(f"Livelli totali: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Tipo':<10} {'Prezzo':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Mostra i primi 10 livelli
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analizzare lo spread bid/ask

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

        # Iscriviti e ottieni il DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Nessun dato DOM disponibile per {symbol}")
            return

        # Separa gli ordini di acquisto e di vendita
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[ANALISI DELLO SPREAD] {symbol}")
            print(f"  Miglior Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Miglior Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Calcolare la liquidità totale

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

        # Calcola il volume totale per lato
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITÀ] {symbol}")
        print(f"  Livelli DOM totali: {len(dom_data.mql_book_infos)}")
        print(f"  Volume lato BUY: {buy_volume:.2f} lots")
        print(f"  Volume lato SELL: {sell_volume:.2f} lots")
        print(f"  Volume totale: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SEGNALE] Forte liquidità lato BUY")
            elif sell_percent > 60:
                print("  [SEGNALE] Forte liquidità lato SELL")
            else:
                print("  [SEGNALE] Liquidità equilibrata")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Trovare i livelli di supporto/resistenza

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

        # Trova i 5 livelli con il volume maggiore
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[LIVELLI CHIAVE] {symbol} - Livelli con volume maggiore:\n")
        print(f"{'Posizione':<6} {'Tipo':<10} {'Prezzo':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTA] Le concentrazioni di grande volume possono agire come supporto/resistenza")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Monitorare lo squilibrio del DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Monitora lo squilibrio del DOM per la durata specificata"""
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
        print(f"[MONITORAGGIO] Squilibrio del DOM di {symbol} per {duration} secondi\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Calcola lo squilibrio
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Pulisci lo schermo
                print("\033[2J\033[H")

                print(f"=== Squilibrio del DOM di {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nSquilibrio: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SEGNALE] Forte pressione BUY")
                elif imbalance < -20:
                    print("\n[SEGNALE] Forte pressione SELL")
                else:
                    print("\n[SEGNALE] Mercato equilibrato")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[FERMATO] Monitoraggio terminato")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analisi Volume at Price (VAP)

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

        # Raggruppa il volume per intervalli di prezzo (ad es. intervalli da 5 pip)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Arrotonda il prezzo all'intervallo più vicino
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Ordina per prezzo
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AL PREZZO] {symbol} (intervalli da {pip_range} pip)\n")
        print(f"{'Intervallo di prezzo':<20} {'Volume':<15} {'Barra':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Mostra i primi 15 intervalli
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Vedi anche

* [MarketBookAdd](./market_book_add.md) - Iscriviti agli aggiornamenti DOM
* [MarketBookRelease](./market_book_release.md) - Annulla l'iscrizione al DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Ottieni i prezzi tick attuali
