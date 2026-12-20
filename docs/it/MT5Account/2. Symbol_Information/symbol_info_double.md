# Ottenere una proprietà double del simbolo

> **Richiesta:** recupera il valore di una proprietà di tipo double per un simbolo.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_info_double(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolInfoDouble` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera il valore di una singola proprietà di tipo double per un simbolo (BID, ASK, VOLUME, ecc.).
* **Perché ti serve.** Ottieni proprietà numeriche specifiche del simbolo senza recuperare tutti i dati del simbolo.
* **Quando usarlo.** Usa `symbol_params_many()` per più proprietà. Usa questo metodo per interrogare una singola proprietà.

---

## 🎯 Scopo

Usalo per interrogare proprietà double specifiche del simbolo:

* Ottieni i prezzi BID/ASK correnti
* Controlla i volumi di trading
* Recupera i requisiti di margine
* Ottieni i tassi di swap
* Interroga i valori di tick e le dimensioni dei contratti
* Monitora i prezzi e i limiti della sessione

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_info_double - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Firma del metodo

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Messaggio di richiesta:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Input

| Parametro   | Tipo                            | Descrizione                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (obbligatorio)            | Nome del simbolo                     |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Proprietà da recuperare (BID, ASK, ecc.) |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione               |

---

## ⬆️ Output - `SymbolInfoDoubleData`

| Campo   | Tipo     | Tipo Python | Descrizione                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | Il valore della proprietà richiesta  |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolInfoDoubleData`. Accedi al valore numerico tramite l'attributo `.value`.

## 🧱 Enum correlati (da proto)

> **Nota:** nel codice Python, usa il percorso completo dell'enum dal modulo market_info.

### `SymbolInfoDoubleProperty`

Definito in `mt5-term-api-market-info.proto`.

### Proprietà di prezzo

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Prezzo Bid corrente |
| `SYMBOL_BIDHIGH` | 1 | Bid massimo della giornata |
| `SYMBOL_BIDLOW` | 2 | Bid minimo della giornata |
| `SYMBOL_ASK` | 3 | Prezzo Ask corrente |
| `SYMBOL_ASKHIGH` | 4 | Ask massimo della giornata |
| `SYMBOL_ASKLOW` | 5 | Ask minimo della giornata |
| `SYMBOL_LAST` | 6 | Prezzo dell'ultima operazione |
| `SYMBOL_LASTHIGH` | 7 | Last massimo della giornata |
| `SYMBOL_LASTLOW` | 8 | Last minimo della giornata |

### Proprietà di volume

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Volume reale della giornata |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Volume reale massimo della giornata |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Volume reale minimo della giornata |
| `SYMBOL_VOLUME_MIN` | 22 | Volume minimo per un'operazione |
| `SYMBOL_VOLUME_MAX` | 23 | Volume massimo per un'operazione |
| `SYMBOL_VOLUME_STEP` | 24 | Step minimo di variazione del volume |
| `SYMBOL_VOLUME_LIMIT` | 25 | Volume aggregato massimo consentito |

### Proprietà di trading

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Valore del point del simbolo |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Prezzo del tick calcolato per la posizione |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Prezzo del tick calcolato per il profitto |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Prezzo del tick calcolato per la perdita |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Variazione minima del prezzo |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Dimensione del contratto di trading |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Interessi maturati |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Valore nominale |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Tasso di liquidità |

### Tassi di swap

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Valore dello swap long |
| `SYMBOL_SWAP_SHORT` | 27 | Valore dello swap short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Valore dello swap per domenica |
| `SYMBOL_SWAP_MONDAY` | 29 | Valore dello swap per lunedì |
| `SYMBOL_SWAP_TUESDAY` | 30 | Valore dello swap per martedì |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Valore dello swap per mercoledì |
| `SYMBOL_SWAP_THURSDAY` | 32 | Valore dello swap per giovedì |
| `SYMBOL_SWAP_FRIDAY` | 33 | Valore dello swap per venerdì |
| `SYMBOL_SWAP_SATURDAY` | 34 | Valore dello swap per sabato |

### Requisiti di margine

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Margine iniziale |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Margine di mantenimento |
| `SYMBOL_MARGIN_HEDGED` | 48 | Margine hedged |

### Proprietà di sessione

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Volume complessivo della sessione corrente |
| `SYMBOL_SESSION_TURNOVER` | 38 | Turnover complessivo della sessione corrente |
| `SYMBOL_SESSION_INTEREST` | 39 | Open interest complessivo |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Volume corrente degli ordini di acquisto |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Volume corrente degli ordini di vendita |
| `SYMBOL_SESSION_OPEN` | 42 | Prezzo di apertura della sessione corrente |
| `SYMBOL_SESSION_CLOSE` | 43 | Prezzo di chiusura della sessione corrente |
| `SYMBOL_SESSION_AW` | 44 | Prezzo medio ponderato |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Prezzo di regolamento della sessione corrente |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Prezzo minimo della sessione corrente |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Prezzo massimo della sessione corrente |

### Analisi dei prezzi e opzioni

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Prezzo strike dell'opzione |
| `SYMBOL_PRICE_CHANGE` | 49 | Variazione del prezzo in % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Volatilità del prezzo in % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Prezzo teorico dell'opzione |
| `SYMBOL_PRICE_DELTA` | 52 | Delta dell'opzione/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta dell'opzione/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma dell'opzione/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega dell'opzione/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho dell'opzione/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega dell'opzione/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Sensibilità dell'opzione/warrant |
| `SYMBOL_COUNT` | 59 | Numero totale di proprietà |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Accedi alle costanti di prezzo
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Usa nella chiamata al metodo
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Disponibilità delle proprietà:** Non tutte le proprietà sono disponibili per tutti i simboli. Consulta la documentazione del broker per le proprietà specifiche di ogni simbolo.
* **Valori di tick:** Usa le proprietà `SYMBOL_TRADE_TICK_VALUE` per calcoli accurati di profitto/perdita.
* **Limiti di volume:** Controlla sempre `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` e `SYMBOL_VOLUME_STEP` prima di piazzare ordini.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere i prezzi BID e ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni il prezzo BID (formato abbreviato - consigliato)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Ottieni il prezzo ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Calcola lo spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Ottenere i limiti di volume per il trading

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Ottiene i vincoli di volume per un simbolo"""

    # Ottieni il volume minimo
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Ottieni il volume massimo
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Ottieni lo step di volume
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Limiti di volume per {symbol}:")
    print(f"  Minimo: {min_vol_data.value:.2f} lots")
    print(f"  Massimo: {max_vol_data.value:.2f} lots")
    print(f"  Step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Uso:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Ottenere i tassi di swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Ottiene i tassi di swap long e short"""

    # Ottieni lo swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Ottieni lo swap short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap per {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Uso:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Ottenere il tick size e il contract size

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Ottiene il tick size e il contract size per calcoli precisi"""

    # Ottieni il tick size (variazione minima del prezzo)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Ottieni il contract size
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Ottieni il valore del point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Specifiche di trading per {symbol}:")
    print(f"  Dimensione del tick: {tick_size_data.value}")
    print(f"  Dimensione del contratto: {contract_size_data.value}")
    print(f"  Valore del point: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Uso:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Verificare se il prezzo è entro i limiti della sessione

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Verifica se il prezzo è entro i limiti della sessione corrente"""

    # Ottieni i limiti di prezzo della sessione
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Il prezzo {price} è entro i limiti [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Il prezzo {price} è fuori dai limiti [{min_price}, {max_price}]")
        return False

# Uso:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Pattern comuni

### Validare il volume prima dell'ordine

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Valida che il volume soddisfi i requisiti del simbolo"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Controlla l'intervallo
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Il volume {volume} è fuori dall'intervallo [{min_vol}, {max_vol}]")
        return False

    # Controlla lo step
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Il volume {volume} non corrisponde allo step {step}")
        return False

    return True
```

### Ottenere il prezzo corrente di mercato

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Ottiene il prezzo corrente di mercato per acquisto o vendita"""

    if side.upper() == "BUY":
        # Per gli ordini di acquisto, usa il prezzo ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Per gli ordini di vendita, usa il prezzo BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Vedi anche

* [symbol_info_integer](./symbol_info_integer.md) - Ottieni proprietà integer
* [symbol_info_string](./symbol_info_string.md) - Ottieni proprietà string
* [symbol_params_many](./symbol_params_many.md) - Ottieni tutti i parametri del simbolo in una volta