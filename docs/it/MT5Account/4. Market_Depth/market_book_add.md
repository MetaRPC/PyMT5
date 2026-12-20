# Iscriversi alla profondità del mercato (DOM)

> **Richiesta:** iscriviti agli aggiornamenti della Profondità di mercato (libro degli ordini) per un simbolo.

**Informazioni sull'API:**

* **API Python:** `MT5Account.market_book_add(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `MarketBookAdd` (definito in `mt5-term-api-market-info.proto`)
* **Enum in questo metodo:** 0 enum (risultato booleano semplice)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Client di basso livello (generato):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Apre la Profondità di mercato (DOM) per un simbolo e si iscrive agli aggiornamenti.

        Returns:
            MarketBookAddData: Risultato dell'iscrizione.
        """
```

**Messaggio di richiesta:**

```protobuf
MarketBookAddRequest {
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

Restituisce un oggetto `MarketBookAddData`.

**Campi di MarketBookAddData:**

| Campo                  | Tipo   | Descrizione                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True se l'iscrizione è andata a buon fine |

---

## 💬 Solo l'essenziale

* **Che cos'è.** Si iscrive ai dati di mercato di Livello 2 (libro degli ordini) per un simbolo.
* **Perché ti serve.** Necessario prima di poter chiamare `market_book_get` per recuperare i dati DOM.
* **Iscrizione una tantum.** Chiamalo una volta per simbolo, poi usa `market_book_get` per recuperare i dati.

---

## 🎯 Scopo

Usalo per:

* Iscriverti agli aggiornamenti della profondità di mercato (DOM)
* Abilitare l'accesso ai dati di Livello 2 per un simbolo
* Prepararti all'analisi del libro degli ordini
* Monitorare i livelli di liquidità bid/ask
* Analizzare la microstruttura del mercato

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[market_book_add - Come funziona](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Iscrizione necessaria:** devi chiamarlo prima di `market_book_get`.
* **Il simbolo deve essere selezionato:** assicurati che il simbolo sia in Market Watch prima di iscriverti.
* **Supporto del broker:** non tutti i broker forniscono dati DOM.
* **Pulizia delle risorse:** chiama `market_book_release` quando hai finito per annullare l'iscrizione.
* **Una sola iscrizione:** ti basta iscriverti una sola volta per simbolo.
* **Verifica il successo:** verifica sempre che `opened_successfully == True`.

---

## 🔗 Esempi di utilizzo

### 1) Iscriversi al DOM di EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Iscriviti al DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Iscrizione al DOM di EURUSD effettuata")
        else:
            print(f"[FAILED] Impossibile iscriversi al DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Iscriversi e verificare

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Prima, assicurati che il simbolo sia selezionato in Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Simbolo {symbol} selezionato in Market Watch")

        # Ora iscriviti al DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Iscrizione al DOM di {symbol} effettuata con successo")

            # Verifica ottenendo i dati DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] Il DOM ha {len(dom_data.mql_book_infos)} livelli")
        else:
            print(f"[2] Impossibile iscriversi al DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Iscriversi a più simboli

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM sottoscritto")
            else:
                print(f"[FAIL] {symbol} - Impossibile iscriversi")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Iscriversi con gestione degli errori

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # Iscriviti al DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Iscrizione al DOM di {symbol} effettuata")
            return True
        else:
            print(f"[WARNING] L'iscrizione ha restituito false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Errore imprevisto: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Verificare il supporto DOM del broker

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Verifica del supporto DOM per i simboli:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Prova a ottenere i dati DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'SÌ ('+str(len(dom_data.mql_book_infos))+' livelli)':<15}")
                    else:
                        print(f"{symbol:<10} {'NESSUN DATO':<15}")

                    # Libera le risorse
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NON SUPPORTATO':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Iscriversi e monitorare il DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Si iscrive e monitora il DOM per la durata specificata"""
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
        # Iscriviti al DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Impossibile iscriversi al DOM di {symbol}")
            return

        print(f"[SUBSCRIBED] Monitoraggio del DOM di {symbol} per {duration} secondi\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Ottieni lo stato attuale del DOM
            dom_data = await account.market_book_get(symbol)

            # Pulisci lo schermo
            print("\033[2J\033[H")

            print(f"=== Profondità di mercato di {symbol} ===")
            print(f"Livelli totali: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Mostra i primi 10 livelli
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Aggiorna ogni secondo

        # Annulla l'iscrizione quando hai finito
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Monitoraggio del DOM di {symbol} interrotto")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Vedi anche

* [MarketBookGet](./market_book_get.md) - Ottieni i dati DOM attuali
* [MarketBookRelease](./market_book_release.md) - Annulla l'iscrizione al DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Aggiungi il simbolo a Market Watch
