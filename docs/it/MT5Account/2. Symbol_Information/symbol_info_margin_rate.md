# Ottenere i tassi di margine del simbolo

> **Richiesta:** recupera i tassi di margine per simbolo e tipo di ordine.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_info_margin_rate(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolInfoMarginRate` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera i tassi di margine iniziale e di mantenimento per un simbolo e un tipo di ordine specifici.
* **Perché ti serve.** Calcola i requisiti di margine prima di piazzare ordini, comprendi le condizioni di leva.
* **Quando usarlo.** Usalo prima di operare per stimare i requisiti di margine, specialmente per diversi tipi di ordine (BUY/SELL).

---

## 🎯 Scopo

Usalo per interrogare i requisiti di margine:

* Calcola il margine richiesto prima di aprire posizioni
* Comprendi le differenze di margine tra gli ordini BUY e SELL
* Stima l'impatto della leva sul margine
* Valida il margine disponibile prima di operare
* Confronta i requisiti di margine tra i simboli
* Pianifica il dimensionamento delle posizioni in base alla disponibilità di margine

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_info_margin_rate - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Firma del metodo

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Messaggio di richiesta:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Input

| Parametro    | Tipo                     | Descrizione                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (obbligatorio)     | Nome del simbolo                      |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Tipo di ordine (BUY, SELL, ecc.)      |
| `deadline`    | `datetime` (opzionale)   | Scadenza per la chiamata gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione |

---

## ⬆️ Output

| Campo                     | Tipo     | Tipo Python | Descrizione                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Tasso di margine iniziale       |
| `maintenance_margin_rate` | `double` | `float`     | Tasso di margine di mantenimento |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolInfoMarginRateData` con i campi dei tassi di margine.

---

## 🧱 Enum correlati (da proto)

> **Nota:** nel codice Python, usa il percorso completo dell'enum dal modulo market_info.

### `ENUM_ORDER_TYPE`

Definito in `mt5-term-api-market-info.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Ordine di mercato Buy |
| `ORDER_TYPE_SELL` | 1 | Ordine di mercato Sell |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Ordine pendente Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Ordine pendente Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Ordine pendente Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Ordine pendente Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordine pendente Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordine pendente Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Chiusura tramite ordine opposto |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni i tassi di margine per gli ordini BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Tasso di margine iniziale: {rates.initial_margin_rate}")
print(f"Tasso di margine di mantenimento: {rates.maintenance_margin_rate}")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Significato dei tassi di margine:**
  - **Tasso di margine iniziale:** Il tasso usato all'apertura di una posizione (moltiplicato per il valore del contratto)
  - **Tasso di margine di mantenimento:** Il tasso usato per mantenere una posizione aperta
* **Differenze tra i tassi:** Gli ordini BUY e SELL possono avere tassi di margine diversi per lo stesso simbolo.
* **Conti hedge:** Nei conti hedge, i tassi di margine sono di solito gli stessi per BUY e SELL.
* **Conti netting:** Nei conti netting, i calcoli del margine possono variare in base alla direzione della posizione.
* **Calcolo:** Margine richiesto = (Contract Size × Volume × Prezzo) × Tasso di margine
* **Gestione dell'UUID:** L'UUID dell'istanza del terminale viene generato automaticamente dal server se non viene fornito.
  Per un controllo esplicito (ad es. in scenari di streaming), passa `id_=uuid4()` al costruttore.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere i tassi di margine per un ordine BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni i tassi di margine per un ordine BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Tassi di margine dell'ordine BUY:")
print(f"  Iniziale: {rates.initial_margin_rate}")
print(f"  Mantenimento: {rates.maintenance_margin_rate}")
```

### 2) Confrontare i tassi di margine BUY e SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni i tassi di margine BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Ottieni i tassi di margine SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Tassi di margine di XAUUSD:")
print(f"  BUY  - Iniziale: {buy_rates.initial_margin_rate}, Mantenimento: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Iniziale: {sell_rates.initial_margin_rate}, Mantenimento: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Stessi tassi di margine per entrambe le direzioni (conto hedge)")
else:
    print("  Tassi di margine diversi (controlla il tipo di conto)")
```

### 3) Calcolare il margine richiesto prima di operare

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Calcola il margine richiesto per aprire una posizione"""

    # Ottieni i tassi di margine
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Ottieni il contract size
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Ottieni il prezzo corrente (ASK per BUY, BID per SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Calcola il margine
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Uso
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Margine richiesto per 1.0 lot EURUSD BUY: ${margin:.2f}")
```

### 4) Controllare se è disponibile margine sufficiente

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Controlla se il conto ha margine sufficiente per aprire una posizione"""

    # Calcola il margine richiesto (dall'esempio precedente)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Ottieni il margine libero
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Controlla se è sufficiente
    if free_margin >= required_margin:
        print(f"[OK] Margine sufficiente:")
        print(f"  Richiesto: ${required_margin:.2f}")
        print(f"  Disponibile: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Margine insufficiente:")
        print(f"  Richiesto: ${required_margin:.2f}")
        print(f"  Disponibile: ${free_margin:.2f}")
        print(f"  Deficit: ${required_margin - free_margin:.2f}")
        return False

# Uso
if await can_open_position(account, "EURUSD", 2.0):
    print("Il conto ha abbastanza margine libero per aprire la posizione da 2.0 lot (secondo questa stima)")
```

### 5) Ottenere i tassi di margine con un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Imposta il deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Tassi di margine ottenuti: {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout o errore: {e}")
```

### 6) Confrontare i requisiti di margine tra i simboli

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Confronta i requisiti di margine per più simboli"""

    print(f"{'Simbolo':<10} {'Tasso iniziale':<15} {'Tasso di mantenimento':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Uso
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Vedi anche

* [symbol_info_double](./symbol_info_double.md) - Ottieni proprietà double del simbolo (contract size, prezzi)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Calcola il margine per parametri di ordine specifici
* [account_info_double](../1. Account_Information/account_info_double.md) - Ottieni informazioni sul margine del conto
