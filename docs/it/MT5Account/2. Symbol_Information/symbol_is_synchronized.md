# Verificare se un simbolo è sincronizzato

> **Richiesta:** verifica se i dati del simbolo sono sincronizzati con il server.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_is_synchronized(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolIsSynchronized` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Verifica se i dati di mercato di un simbolo sono attualmente sincronizzati con il server del broker.
* **Perché ti serve.** Assicurati che il simbolo abbia dati validi e aggiornati prima di interrogare i prezzi o piazzare ordini.
* **Quando usarlo.** Dopo aver selezionato un simbolo, prima di leggere i dati del tick, o quando validi la disponibilità del simbolo.

---

## 🎯 Scopo

Usalo per verificare la disponibilità dei dati del simbolo:

* Controlla lo stato di sincronizzazione del simbolo prima di operare
* Valida i dati del simbolo dopo aver chiamato `symbol_select()`
* Assicurati che i dati del tick siano aggiornati e validi
* Diagnostica dati di mercato mancanti o obsoleti
* Implementa una logica di retry per la selezione del simbolo
* Verifica la connettività del simbolo prima delle operazioni

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_is_synchronized - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Firma del metodo

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Messaggio di richiesta:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obbligatorio)    | Nome del simbolo da verificare                          |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione               |

---

## ⬆️ Output

| Campo          | Tipo   | Tipo Python | Descrizione                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True se i dati del simbolo sono sincronizzati |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolIsSynchronizedData` con il campo booleano `synchronized`.

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Accedere al valore:** L'oggetto restituito ha un campo `.synchronized` (non `.is_synchronized`).
* **Selezione del simbolo:** Se `synchronized` è `False`, chiama `symbol_select(symbol, True)` per aggiungere il simbolo a Market Watch.
* **Ritardo di sincronizzazione:** Dopo aver selezionato un simbolo, la sincronizzazione può richiedere 1-2 secondi.
* **Logica di retry:** Implementa un polling con pause quando attendi la sincronizzazione.
* **Dipendenza dai dati del tick:** Se non è sincronizzato, `symbol_info_tick()` può restituire valori zero o obsoleti.
* **Non è un errore:** Restituire `False` è uno stato normale, non una condizione di errore.

---

## 🔗 Esempi di utilizzo

### 1) Verificare se un simbolo è sincronizzato

```python

# Controlla lo stato di sincronizzazione
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Il simbolo è sincronizzato")
else:
    print("Il simbolo NON è sincronizzato")
```

### 2) Garantire che il simbolo sia sincronizzato prima di ottenere un tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Ottiene i dati del tick solo se il simbolo è sincronizzato"""

    # Controlla la sincronizzazione
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Il simbolo {symbol} non è sincronizzato, selezione in corso...")

        # Seleziona il simbolo
        await account.symbol_select(symbol, True)

        # Attendi un momento per la sincronizzazione
        import asyncio
        await asyncio.sleep(1)

        # Ricontrolla
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Impossibile sincronizzare {symbol}")

    # Ora è sicuro ottenere il tick
    tick = await account.symbol_info_tick(symbol)
    return tick

# Uso
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) Attendere la sincronizzazione con un timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Attende la sincronizzazione del simbolo con un timeout"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Controlla lo stato corrente
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} sincronizzato")
            return True

        # Controlla il timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout in attesa della sincronizzazione di {symbol}")
            return False

        # Attendi prima del controllo successivo
        await asyncio.sleep(check_interval)

# Uso
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Pronto per operare")
else:
    print("Simbolo non disponibile")
```

### 4) Controllare la sincronizzazione di più simboli in batch

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Controlla lo stato di sincronizzazione di più simboli"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Errore durante il controllo di {symbol}: {e}")
            results[symbol] = False

    # Mostra i risultati
    print(f"{'Simbolo':<10} {'Stato':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Sincronizzato" if is_synced else "Non sincronizzato"
        print(f"{symbol:<10} {status:<15}")

    return results

# Uso
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Selezionare il simbolo e attendere la sincronizzazione

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Seleziona il simbolo e attende la sincronizzazione"""

    # Prima controlla se è già sincronizzato
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} già sincronizzato")
        return True

    # Seleziona il simbolo
    print(f"Selezione di {symbol}...")
    await account.symbol_select(symbol, True)

    # Riprova con backoff esponenziale
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} sincronizzato dopo {attempt + 1} tentativo/i")
            return True

        print(f"Tentativo {attempt + 1}/{max_retries}: ancora in attesa...")

    print(f"Impossibile sincronizzare {symbol} dopo {max_retries} tentativi")
    return False

# Uso
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick: {tick.bid}/{tick.ask}")
```

### 6) Controllare la sincronizzazione con il parametro timeout

```python
from datetime import datetime, timedelta, timezone

# Imposta il deadline per la chiamata
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Il simbolo è sincronizzato")
    else:
        print("Il simbolo necessita di sincronizzazione")
except Exception as e:
    print(f"Timeout o errore: {e}")
```

### 7) Validare prima di un'operazione di trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Controllo completo che il simbolo sia pronto per il trading.
    Restituisce True solo se il simbolo esiste, è selezionato ed è sincronizzato.
    """

    # Passo 1: Controlla se il simbolo esiste
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Il simbolo {symbol} non esiste")
        return False
    print(f"Il simbolo esiste")

    # Passo 2: Controlla se è selezionato
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Simbolo non selezionato, aggiunta a Market Watch in corso...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Passo 3: Controlla la sincronizzazione
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"In attesa della sincronizzazione...")

        # Attendi fino a 5 secondi
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Il simbolo {symbol} non è riuscito a sincronizzarsi")
            return False

    print(f"Il simbolo {symbol} è pronto per il trading")
    return True

# Uso
if await validate_symbol_ready(account, "EURUSD"):
    # Sicuro per piazzare ordini
    print("Proseguo con l'operazione...")
else:
    print("Impossibile operare - simbolo non pronto")
```

---

## 📚 Vedi anche

* [symbol_select](./symbol_select.md) - Seleziona/deseleziona un simbolo in Market Watch
* [symbol_exist](./symbol_exist.md) - Verifica se un simbolo esiste
* [symbol_info_tick](./symbol_info_tick.md) - Ottieni i dati del tick corrente (richiede un simbolo sincronizzato)
* [symbol_info_integer](./symbol_info_integer.md) - Ottieni le proprietà integer del simbolo
