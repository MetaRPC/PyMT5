# Ottenere il tick corrente del simbolo

> **Richiesta:** recupera i dati del tick corrente per un simbolo (bid, ask, last, volume, time).

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_info_tick(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolInfoTick` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera l'ultima istantanea del tick per un simbolo con prezzi bid/ask, volume e marche temporali.
* **Perché ti serve.** Ottieni dati di prezzo in tempo reale per quotazioni, calcolo dello spread e controlli di attualità prima di operare.
* **Quando usarlo.** Usalo per interrogazioni di un singolo tick. Per aggiornamenti continui, usa il metodo di streaming `on_symbol_tick()`.

---

## 🎯 Scopo

Usalo per ottenere dati di mercato correnti:

* Mostra i prezzi bid/ask in tempo reale nella UI
* Calcola lo spread corrente
* Controlla l'attualità della quotazione (età del tick)
* Ottieni il prezzo dell'ultima operazione e i volumi
* Valida i dati di mercato prima di piazzare un ordine
* Monitora le marche temporali dei tick per la latenza

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_info_tick - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Firma del metodo

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Messaggio di richiesta:**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Input

| Parametro   | Tipo                    | Descrizione          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (obbligatorio)    | Nome del simbolo     |
| `deadline`    | `datetime` (opzionale)             | Scadenza per la chiamata gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione |

---

## ⬆️ Output

| Campo         | Tipo     | Tipo Python | Descrizione                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Orario del tick, marca temporale Unix nel fuso orario del server del broker (secondi)           |
| `time_utc`    | `int64`  | `int`       | `time` espresso in UTC (stesso istante)    |
| `bid`         | `double` | `float`     | Miglior prezzo bid corrente                      |
| `ask`         | `double` | `float`     | Miglior prezzo ask corrente                      |
| `last`        | `double` | `float`     | Prezzo dell'ultima operazione (se applicabile)   |
| `volume`      | `uint64` | `int`       | Volume del tick (numero di tick)                 |
| `time_msc`    | `int64`  | `int`       | Orario del tick nel fuso orario del server del broker (millisecondi)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` espresso in UTC (stesso istante)|
| `flags`       | `uint32` | `int`       | Bitmask dei flag del tick (flag dei tick MT5)    |
| `volume_real` | `double` | `float`     | Volume reale (se fornito dal broker)             |

**Valore restituito:** Il metodo restituisce un oggetto `MrpcMqlTick` con tutti i campi dei dati del tick.

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Sincronizzazione del simbolo:** Il simbolo deve essere selezionato e sincronizzato affinché i dati siano validi. Se bid/ask sono zero, chiama prima `symbol_select()` e `symbol_is_synchronized()`.
* **Campi di tempo:** `time` (secondi) e `time_msc` (millisecondi) sono marche temporali Unix nel fuso orario del server del broker. Usa `time_utc` / `time_msc_utc` per gli stessi istanti in UTC.
* **Calcolo dello spread:** Spread = `ask - bid`. Prezzo medio = `(ask + bid) / 2`.
* **Campi di volume:** `volume` è il conteggio dei tick (uint64), `volume_real` è il volume effettivamente negoziato (double).
* **Campo flags:** Bitmask che indica le proprietà del tick (variazione di bid, variazione di ask, variazione di last, variazione di volume).
* **Controllo di attualità:** Confronta `time` con la marca temporale corrente per rilevare dati obsoleti.
* **Valori zero:** Se i dati del tick sono zero, il simbolo potrebbe non essere sincronizzato o selezionato.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere bid/ask corrente e spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni il tick corrente
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Simbolo: EURUSD")
print(f"  Bid: {tick.bid}")
print(f"  Ask: {tick.ask}")
print(f"  Spread: {tick.ask - tick.bid}")
print(f"  Prezzo medio: {(tick.bid + tick.ask) / 2}")
```

### 2) Controllare l'attualità del tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Ottieni il tick e controlla l'età
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Età del tick: {age_seconds} secondi")

    if age_seconds > 5:
        print("Attenzione: I dati del tick potrebbero essere obsoleti!")
    else:
        print("I dati del tick sono aggiornati")
else:
    print("Nessun orario del tick disponibile")
```

### 3) Assicurarsi che il simbolo sia sincronizzato prima di ottenere il tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Verifica se il simbolo è sincronizzato
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Il simbolo {symbol} non è sincronizzato, selezione in corso...")

    # Seleziona il simbolo
    await account.symbol_select(symbol, True)

    # Attendi la sincronizzazione
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Sincronizzato: {sync_status.is_synchronized}")

# Ora ottieni il tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid: {tick.bid}, Ask: {tick.ask}")
```

### 4) Visualizzare le informazioni sul volume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni il tick con i dati di volume
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Informazioni sul volume:")
print(f"  Volume del tick (conteggio): {tick.volume}")
print(f"  Volume reale: {tick.volume_real}")
print(f"  Prezzo dell'ultima operazione: {tick.last}")
```

### 5) Convertire le marche temporali in un formato leggibile

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Ottieni il tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Converti le marche temporali
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Orario del tick: {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Orario del tick (ms): {time_msc_dt.isoformat()}")
    print(f"Precisione in millisecondi: {tick.time_msc_utc % 1000}ms")
```

### 6) Ottenere il tick con un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Crea l'evento di cancellazione
cancel_event = asyncio.Event()

# Imposta il deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick ottenuto: Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout o errore: {e}")
```

### 7) Validare i dati del tick prima di operare

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Valida che i dati del tick siano aggiornati e validi per operare"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Controlla che bid/ask non siano zero
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Prezzi non validi: bid={tick.bid}, ask={tick.ask}")
            return False

        # Controlla che lo spread sia ragionevole (non zero, non troppo ampio)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread non valido: {spread}")
            return False

        # Controlla l'attualità del tick (meno di 10 secondi)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick troppo vecchio: {age} secondi")
                return False

        print(f"Validazione del tick superata")
        return True

    except Exception as e:
        print(f"Errore di validazione: {e}")
        return False

# Uso
if await validate_tick(account, "EURUSD"):
    print("Pronto per piazzare l'ordine")
else:
    print("Validazione del tick fallita, impossibile operare")
```

---

## 📚 Vedi anche

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Controlla lo stato di sincronizzazione del simbolo
* [symbol_select](./symbol_select.md) - Seleziona/deseleziona un simbolo in Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - Sottoscrivi gli aggiornamenti dei tick in tempo reale
* [symbol_info_double](./symbol_info_double.md) - Ottieni proprietà double del simbolo
