# MT5Account - Market Depth - Panoramica

> Iscriviti, recupera e gestisci i dati di Depth of Market (DOM): monitora il libro degli ordini, analizza la liquidità, segui i livelli bid/ask.

## 📁 Cosa si trova qui

### Operazioni DOM

* **[market_book_add](./market_book_add.md)** - iscriviti agli aggiornamenti DOM di un simbolo.
* **[market_book_get](./market_book_get.md)** - recupera i dati DOM attuali.
* **[market_book_release](./market_book_release.md)** - annulla l'iscrizione agli aggiornamenti DOM.

---

## 📚 Tutorial passo passo

**Nota:** Tutte le operazioni DOM sono metodi async. Consulta le pagine dei singoli metodi per esempi dettagliati.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Esempi di iscrizione
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Pattern di analisi DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Esempi di pulizia delle risorse

---

## 🧭 In parole semplici

* **market_book_add** -> **iscriviti** ai dati di mercato di Livello 2 (libro degli ordini).
* **market_book_get** -> **recupera** lo snapshot DOM attuale con i livelli bid/ask.
* **market_book_release** -> **annulla l'iscrizione** e libera le risorse quando hai finito.

> Regola pratica: **iscriviti una volta** con `market_book_add`, **interroga ripetutamente** con `market_book_get`, **libera le risorse** con `market_book_release`.

---

## Scelta rapida

| Se ti serve...                                   | Usa                   | Restituisce                | Input principali                    |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Iscriverti agli aggiornamenti DOM                | `market_book_add`     | MarketBookAddData          | symbol                              |
| Ottenere uno snapshot del libro degli ordini attuale | `market_book_get`  | MarketBookGetData          | symbol                              |
| Annullare l'iscrizione al DOM                    | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analizzare la liquidità bid/ask                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| Monitorare il flusso degli ordini               | `market_book_get`     | MarketBookGetData          | symbol (in un loop)                 |
| Trovare i livelli di supporto/resistenza         | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Riferimenti incrociati e insidie

* **Supporto del broker:** non tutti i broker forniscono dati DOM - verifica con il tuo broker.
* **Iscrizione necessaria:** devi chiamare `market_book_add` prima di `market_book_get`.
* **Il simbolo deve essere selezionato:** assicurati che il simbolo sia in Market Watch prima di iscriverti.
* **Libera sempre le risorse:** chiama `market_book_release` quando hai finito per liberare le risorse.
* **Dati vuoti:** restituisce una lista vuota se non ci sono dati DOM disponibili o se non sei iscritto.
* **Metodi async:** tutte le operazioni DOM sono async - usa `await`.
* **Riconnessione automatica:** tutti i metodi hanno la riconnessione integrata tramite `execute_with_reconnect`.
* **Per singolo simbolo:** iscriviti/annulla l'iscrizione di ogni simbolo separatamente.
* **Enum di tipo:** in `MrpcMqlBookInfo`, i tipi 0 e 2 = ordini SELL, i tipi 1 e 3 = ordini BUY.
* **Campi di volume:** usa `volume_real` (double) invece di `volume` (int64).
* **Dati in tempo reale:** il DOM viene aggiornato in tempo reale, chiama `market_book_get` ripetutamente per il monitoraggio.

---

## 🟢 Snippet minimi

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Iscriviti al DOM
async def subscribe_dom():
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
        # Iscriviti al DOM di EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESSO] Iscrizione al DOM di EURUSD effettuata")
        else:
            print(f"[FALLITO] Impossibile iscriversi")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Ottieni i dati DOM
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
        # Iscriviti prima
        await account.market_book_add("EURUSD")

        # Ottieni uno snapshot del DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD ha {len(dom_data.mql_book_infos)} livelli")

        for entry in dom_data.mql_book_infos[:5]:  # Mostra i primi 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Annulla l'iscrizione al DOM
async def unsubscribe_dom():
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
        # Iscriviti
        await account.market_book_add("EURUSD")

        # Esegui l'analisi...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALISI] {len(dom_data.mql_book_infos)} livelli")

        # Annulla l'iscrizione quando hai finito
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESSO] DOM rilasciato")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Flusso di lavoro DOM completo
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Iscriviti al DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Impossibile iscriversi a {symbol}")
            return

        print(f"[1] Iscrizione al DOM di {symbol} effettuata")

        # 2. Monitora il DOM per 10 secondi
        print(f"[2] Monitoraggio del DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Calcola la liquidità
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Livelli: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Annulla l'iscrizione
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM rilasciato correttamente")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analizza lo spread bid/ask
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

        # Separa gli ordini di acquisto e di vendita
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Miglior Bid: {best_bid.price:.5f}")
            print(f"  Miglior Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Libera le risorse
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Monitora più simboli
async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Iscriviti a tutti i simboli
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[ISCRITTO] {symbol}")

        # Monitora tutti i simboli
        print("\n[MONITORAGGIO] DOM di tutti i simboli:")

        for _ in range(5):  # Monitora per 5 iterazioni
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Livelli: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Annulla l'iscrizione di tutti i simboli
        print("\n[RILASCIO] Tutte le iscrizioni...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager per la pulizia automatica
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager per il rilascio automatico dell'iscrizione DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Impossibile iscriversi al DOM di {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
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
        # Il DOM viene rilasciato automaticamente all'uscita
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} livelli")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Trova i livelli chiave di liquidità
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[LIVELLI CHIAVE] {symbol} - I 5 livelli con volume maggiore:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Libera le risorse
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Vedi anche

* **Simboli:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - aggiungi il simbolo a Market Watch prima di iscriverti
* **Prezzi:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - ottieni i prezzi tick attuali
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - stream di tick in tempo reale
