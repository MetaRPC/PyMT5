# MT5Service - Panoramica dell'API di livello intermedio

---

## ⚠️ Concetto fondamentale

**MT5Service è un middleware architetturale**: si colloca tra MT5Account (gRPC protobuf) e MT5Sugar (logica di business).

### Architettura a tre livelli:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ Business logic, ready patterns, one-line operations      │
└────────────────────┬─────────────────────────────────────┘
                     │  uses Service methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← you are here                    │
│ Unpacks protobuf into dataclasses                        │
│ (some methods add value, some are pass-through)          │
└────────────────────┬─────────────────────────────────────┘
                     │  calls Account methods
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ Direct gRPC calls, returns protobuf Data objects         │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Verifica del valore reale

**Non tutti i metodi di MT5Service aggiungono lo stesso valore:**

- ✅ **Valore HIGH/VERY HIGH**: unpacking complesso del protobuf + conversione in dataclass

- ⚪ **Valore MEDIUM/LOW**: semplice estrazione di un campo protobuf

- ⚪ **Valore NONE**: pass-through diretto (`return await account.method()` oppure `yield data`)

**Intuizione chiave:** MT5Service esiste principalmente per le **esigenze architetturali di MT5Sugar**. Per l'uso diretto, valuta il reale valore di elaborazione di ciascun metodo.

---

## Navigazione rapida - Panoramiche delle sezioni

### [1. Account Information](./1.%20Account_Information.md)

**4 metodi** - Balance/equity/margin/leverage del conto

- ✅ 1 di valore HIGH: `get_account_summary()` - aggrega 5 chiamate RPC + conversione datetime

- ⚪ 3 di valore NONE: semplici wrapper pass-through per coerenza architetturale

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 metodi** - Proprietà dei simboli, quotazioni, condizioni di trading

- ✅ 9 metodi hanno valore - MT5Account restituisce dati protobuf che richiedono unpacking (da VERY HIGH a LOW)
- ⚪ 4 metodi di valore NONE - pass-through diretto per coerenza architetturale

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 metodi** - Posizioni aperte, ordini pendenti, cronologia

- ✅ 1 di valore MEDIUM: `get_opened_tickets()` - converte i campi protobuf repeated → liste Python

- ⚪ 1 di valore LOW: semplice unpacking

- ⚪ 3 di valore NONE: pass-through diretto

### [4. Market Depth](./4.%20Market_Depth.md)

**3 metodi** - Quotazioni Level II, order book (DOM)

- ✅ 1 di valore HIGH: `get_market_depth()` - converte i campi protobuf repeated → List[BookInfo]

- ⚪ 2 di valore MEDIUM: semplice unpacking di valori bool

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 metodi** - Esecuzione degli ordini, calcoli di margine

- ✅ 1 di valore VERY HIGH: `check_order()` - estrae una struttura protobuf profondamente annidata

- ✅ 2 di valore HIGH: `place_order()`, `modify_order()` - appiattiscono 10 campi → dataclass

- ⚪ 3 di valore LOW: semplice estrazione di un singolo campo

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 generatori asincroni** - Tick, trade e profitti in tempo reale

- ✅ 1 di valore HIGH: `stream_ticks()` - conversione datetime + creazione dataclass

- ⚪ 4 di valore NONE: pass-through diretto (`yield data`)

---

## Tutti i 36 metodi - Raggruppati per valore

### ✅ Metodi che vale la pena usare direttamente

**Valore VERY HIGH** (1 metodo):

- `check_order()` - Estrae `mql_trade_check_result` profondamente annidato → OrderCheckResult

**Valore HIGH** (7 metodi):

- `get_account_summary()` - Aggrega 5 chiamate RPC + conversione datetime
- `get_symbol_params_many()` - Aggrega 17 campi + unpacking della lista protobuf
- `get_symbol_tick()` - Unix timestamp → datetime + unpacking di 8 campi
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Appiattisce 10 campi protobuf → dataclass OrderResult
- `modify_order()` - Appiattisce 10 campi protobuf → dataclass OrderResult
- `get_market_depth()` - Converte i campi protobuf repeated → dataclass List[BookInfo]
- `stream_ticks()` - Converte protobuf Timestamp → datetime + dataclass SymbolTick

**Valore MEDIUM** (3 metodi):

- `get_symbol_margin_rate()` - Unpacking del protobuf + creazione dataclass
- `get_opened_tickets()` - Converte i campi protobuf repeated → liste Python
- `subscribe_market_depth()` - Unpacking di `data.opened_successfully` dal protobuf
- `unsubscribe_market_depth()` - Unpacking di `data.closed_successfully` dal protobuf

### ⚪ Metodi con valore minimo/nullo

**Valore LOW** (8 metodi) - Semplice estrazione di un singolo campo:

- `get_symbols_total()` - Unpacking di `data.total`
- `get_symbol_double()` - Unpacking di `data.value`
- `get_symbol_integer()` - Unpacking di `data.value`
- `get_symbol_string()` - Unpacking di `data.value`
- `get_positions_total()` - Unpacking di `data.total_positions`
- `close_order()` - Unpacking di `data.returned_code`
- `calculate_margin()` - Unpacking di `data.margin`
- `calculate_profit()` - Unpacking di `data.profit`

**Valore NONE** (18 metodi) - Pass-through diretto:

- `get_account_double()` - Chiama semplicemente `account.account_info_double()`
- `get_account_integer()` - Chiama semplicemente `account.account_info_integer()`
- `get_account_string()` - Chiama semplicemente `account.account_info_string()`
- `symbol_exist()` - Chiama semplicemente `account.symbol_exist()`
- `get_symbol_name()` - Chiama semplicemente `account.symbol_name()`
- `symbol_select()` - Chiama semplicemente `account.symbol_select()`
- `is_symbol_synchronized()` - Chiama semplicemente `account.symbol_is_synchronized()`
- `get_opened_orders()` - Chiama semplicemente `account.opened_orders()`
- `get_order_history()` - Chiama semplicemente `account.order_history()`
- `get_positions_history()` - Chiama semplicemente `account.positions_history()`
- `stream_trade_updates()` - Semplicemente `yield data`
- `stream_position_profits()` - Semplicemente `yield data`
- `stream_opened_tickets()` - Semplicemente `yield data`
- `stream_transactions()` - Semplicemente `yield data`

---

## Quando usare MT5Service invece di MT5Account

### Usa MT5Service quando:

- ✅ Il metodo aggiunge valore significativo (HIGH/VERY HIGH dall'elenco sopra)
- ✅ Hai bisogno di un'API più pulita del protobuf (conversione datetime, dataclass)
- ✅ Lavori con MT5Sugar (requisito architetturale)

### Usa MT5Account direttamente quando:

- Il metodo ha valore NONE/LOW (pass-through diretto o semplice unpacking)
- Hai bisogno del pieno controllo sulle strutture protobuf
- Le prestazioni sono critiche (evitare un livello aggiuntivo)
- Il metodo non è disponibile in MT5Service

**Accedere a MT5Account da MT5Service:**

```python
account = service.get_account()
# Ora chiama direttamente i metodi di basso livello
```

---

## Schema d'uso

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Client gRPC di basso livello
from pymt5.mt5_service import MT5Service  # Wrapper di livello intermedio
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Crea MT5Account (client gRPC di basso livello)
    account = MT5Account(
        user=12345678,  # Numero di login MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # predefinito "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID opzionale per l'istanza del terminal
    )

    # 2. Connetti al server MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Nome del server/cluster del broker MT5
        base_chart_symbol="EURUSD",  # simbolo per l'inizializzazione del chart
        timeout_seconds=120
    )

    # 3. Avvolgi in MT5Service (livello intermedio)
    service = MT5Service(account)

    # 4. Usa i metodi di valore HIGH
    summary = await service.get_account_summary()
    print(f"Saldo: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. Per i metodi di valore NONE, valuta di chiamare direttamente Account
    # Invece di: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Chiamata diretta: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Chiudi la connessione al termine
    await account.disconnect()

asyncio.run(main())
```

---

## Indice completo dei metodi

### 1. Account Information (4 metodi)

**Panoramica:** [Account_Information.md](./1.%20Account_Information.md)

| Metodo | Valore | Cosa fa |
|--------|-------|--------------|
| `get_account_summary()` | ✅ HIGH | Aggrega 5 chiamate RPC + conversione datetime |
| `get_account_double()` | ⚪ NONE | Pass-through: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ NONE | Pass-through: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ NONE | Pass-through: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 metodi)

**Panoramica:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metodo | Valore | Cosa fa |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ VERY HIGH | Aggrega 17 campi + unpacking della lista protobuf |
| `get_symbol_tick()` | ✅ HIGH | Unix timestamp → datetime + unpacking di 8 campi |
| `get_symbol_session_quote()` | ✅ HIGH | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ HIGH | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ MEDIUM | Unpacking del protobuf + creazione dataclass |
| `get_symbols_total()` | ⚪ LOW | Unpacking di `data.total` dal protobuf |
| `get_symbol_double()` | ⚪ LOW | Unpacking di `data.value` dal protobuf |
| `get_symbol_integer()` | ⚪ LOW | Unpacking di `data.value` dal protobuf |
| `get_symbol_string()` | ⚪ LOW | Unpacking di `data.value` dal protobuf |
| `symbol_exist()` | ⚪ NONE | Pass-through: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ NONE | Pass-through: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ NONE | Pass-through: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ NONE | Pass-through: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 metodi)

**Panoramica:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metodo | Valore | Cosa fa |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ MEDIUM | Converte i campi protobuf repeated → liste Python |
| `get_positions_total()` | ⚪ LOW | Unpacking di `data.total_positions` dal protobuf |
| `get_opened_orders()` | ⚪ NONE | Pass-through: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ NONE | Pass-through: `return await account.order_history()` |
| `get_positions_history()` | ⚪ NONE | Pass-through: `return await account.positions_history()` |

---

### 4. Market Depth (3 metodi)

**Panoramica:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metodo | Valore | Cosa fa |
|--------|-------|--------------|
| `get_market_depth()` | ✅ HIGH | Converte i campi protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ MEDIUM | Unpacking di `data.opened_successfully` dal protobuf |
| `unsubscribe_market_depth()` | ⚪ MEDIUM | Unpacking di `data.closed_successfully` dal protobuf |

---

### 5. Trading Operations (6 metodi)

**Panoramica:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metodo | Valore | Cosa fa |
|--------|-------|--------------|
| `check_order()` | ✅ VERY HIGH | Estrae `mql_trade_check_result` profondamente annidato → OrderCheckResult (8 campi) |
| `place_order()` | ✅ HIGH | Appiattisce 10 campi protobuf → dataclass OrderResult |
| `modify_order()` | ✅ HIGH | Appiattisce 10 campi protobuf → dataclass OrderResult |
| `close_order()` | ⚪ LOW | Unpacking di `data.returned_code` dal protobuf → int |
| `calculate_margin()` | ⚪ LOW | Unpacking di `data.margin` dal protobuf → float |
| `calculate_profit()` | ⚪ LOW | Unpacking di `data.profit` dal protobuf → float |

---

### 6. Streaming Methods (5 generatori asincroni)

**Panoramica:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metodo | Valore | Cosa fa |
|--------|-------|--------------|
| `stream_ticks()` | ✅ HIGH | Converte protobuf Timestamp → datetime + crea dataclass SymbolTick (8 campi) |
| `stream_trade_updates()` | ⚪ NONE | Pass-through: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ NONE | Pass-through: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ NONE | Pass-through: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ NONE | Pass-through: `async for data in account.on_trade_transaction(): yield data` |

---

## Best practice

### 1. Usa i metodi di valore HIGH

```python
# BUONO - usa metodi che aggiungono valore reale
summary = await service.get_account_summary()  # Aggrega 5 chiamate RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Aggrega 17 campi
result = await service.check_order(request)  # Estrae un protobuf profondamente annidato

# VALUTA - per i metodi di valore NONE, chiama direttamente Account
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Invece di: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Convalida le operazioni di trading

```python
# USA SEMPRE check_order() prima di place_order() - ha valore VERY HIGH!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Successo! Ordine: {result.order}")
```

### 3. Gestisci gli errori

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Errore: {e}")
```

### 4. Usa gli eventi di cancellazione per gli stream

```python
import asyncio

cancel_event = asyncio.Event()

# Usa stream_ticks() di valore HIGH
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time è già datetime!
    if should_stop:
        cancel_event.set()
```

---


**Scegli con criterio in base al reale valore di elaborazione, non solo al livello dell'API!**
