# Ottenere una proprietà integer del simbolo

> **Richiesta:** recupera il valore di una proprietà di tipo integer per un simbolo.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_info_integer(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolInfoInteger` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera il valore di una singola proprietà di tipo integer per un simbolo (DIGITS, SPREAD, TRADE_MODE, ecc.).
* **Perché ti serve.** Ottieni proprietà integer specifiche del simbolo senza recuperare tutti i dati del simbolo.
* **Quando usarlo.** Usa `symbol_params_many()` per più proprietà. Usa questo metodo per interrogare una singola proprietà.

---

## 🎯 Scopo

Usalo per interrogare proprietà integer specifiche del simbolo:

* Ottieni i digits del simbolo (posizioni decimali)
* Controlla lo spread corrente in points
* Interroga le modalità di trading e di esecuzione
* Ottieni marche temporali (orario di inizio, scadenza)
* Controlla i parametri di volume
* Recupera i livelli di stops e freeze di trading
* Interroga le impostazioni di rollover dello swap
* Monitora le modalità di ordine e di filling

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_info_integer - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Firma del metodo

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Messaggio di richiesta:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Input

| Parametro   | Tipo                              | Descrizione                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (obbligatorio)              | Nome del simbolo                          |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Proprietà da recuperare (DIGITS, SPREAD, ecc.) |
| `deadline`    | `datetime` (opzionale)            | Scadenza per la chiamata gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione |

---

## ⬆️ Output

| Campo   | Tipo    | Tipo Python | Descrizione                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | Il valore intero della proprietà   |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolInfoIntegerData` con il campo `value` che contiene la proprietà richiesta.

---

## 🧱 Enum correlati (da proto)

> **Nota:** nel codice Python, usa il percorso completo dell'enum dal modulo market_info.

### `SymbolInfoIntegerProperty`

Definito in `mt5-term-api-market-info.proto`.

### Stato e visualizzazione del simbolo

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Flag di esistenza del simbolo |
| `SYMBOL_SELECT` | 7 | Simbolo selezionato in MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Simbolo visibile in MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Ritardo della sottoscrizione |
| `SYMBOL_CUSTOM` | 3 | Flag di simbolo personalizzato |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Colore di sfondo |
| `SYMBOL_CHART_MODE` | 5 | Modalità del grafico |

### Classificazione

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Settore |
| `SYMBOL_INDUSTRY` | 2 | Industria |

### Tempo e precisione

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Orario dell'ultima quotazione |
| `SYMBOL_TIME_MSC` | 16 | Orario dell'ultima quotazione in millisecondi |
| `SYMBOL_DIGITS` | 17 | Cifre dopo la virgola decimale |
| `SYMBOL_START_TIME` | 23 | Orario di inizio del simbolo |
| `SYMBOL_EXPIRATION_TIME` | 24 | Orario di scadenza del simbolo |

### Spread e volume

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Valore dello spread in points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Flag di spread variabile |
| `SYMBOL_VOLUME` | 12 | Volume dell'ultima operazione |
| `SYMBOL_VOLUMEHIGH` | 13 | Volume massimo della giornata |
| `SYMBOL_VOLUMELOW` | 14 | Volume minimo della giornata |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Numero massimo di richieste mostrate nel DOM |

### Dati di sessione

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Numero di operazioni nella sessione corrente |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Numero di ordini di acquisto |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Numero di ordini di vendita |

### Proprietà di trading

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Modalità di calcolo del prezzo del contratto |
| `SYMBOL_TRADE_MODE` | 22 | Modalità di trading consentita per il simbolo |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Distanza minima degli stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Distanza per congelare le operazioni di trading |
| `SYMBOL_TRADE_EXEMODE` | 27 | Modalità di esecuzione delle operazioni |

### Modalità di ordine e scadenza

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Flag delle modalità di scadenza consentite |
| `SYMBOL_FILLING_MODE` | 32 | Flag delle modalità di filling consentite |
| `SYMBOL_ORDER_MODE` | 33 | Flag dei tipi di ordine consentiti |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Scadenza degli ordini pendenti in modalità GTC |

### Swap e margine

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Modello di calcolo dello swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Giorno della settimana in cui applicare lo swap di 3 giorni |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Calcolo del margine hedged usando la leg più grande |

### Opzioni

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Tipo di opzione |
| `SYMBOL_OPTION_RIGHT` | 36 | Diritto dell'opzione (Call/Put) |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni i digits del simbolo
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Cifre: {digits_data.value}")

# Controlla lo spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Accedere al valore:** L'oggetto `SymbolInfoIntegerData` restituito ha un campo `.value` che contiene l'intero.
* **Modalità di trading:** Le proprietà di modalità restituiscono flag interi - consulta la documentazione di MT5 per il significato dei flag.
* **Marche temporali:** Le proprietà TIME e TIME_MSC restituiscono marche temporali Unix (secondi o millisecondi).
* **Unità dello spread:** SYMBOL_SPREAD restituisce lo spread in points, non in pips.
* **Flag booleani:** Proprietà come SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE restituiscono 0 o 1.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere i digits e lo spread del simbolo

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni i digits (posizioni decimali)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Cifre: {result.value}")  # Output: Cifre: 5

# Ottieni lo spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Output: Spread: 10 points
```

### 2) Verificare se il simbolo è selezionato in MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Il simbolo è in MarketWatch")
else:
    print("Il simbolo NON è in MarketWatch")
```

### 3) Ottenere la modalità di trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Mappa ai nomi delle modalità di trading
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Modalità di trading: {mode_name} (valore: {result.value})")
```

### 4) Ottenere la marca temporale dell'ultima quotazione

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Ottieni la marca temporale in secondi
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Converti in datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Orario dell'ultima quotazione: {quote_time}")

# Oppure ottieni la marca temporale in millisecondi
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Orario dell'ultima quotazione (precisione ms): {quote_time_msc}")
```

### 5) Controllare il livello degli stops prima di piazzare un ordine

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Livello minimo degli stops: {stops_level} points")
print(f"SL/TP deve essere ad almeno {stops_level} points dal prezzo corrente")
```

### 6) Ottenere il livello di freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Livello di freeze: {freeze_level} points")
    print(f"Gli ordini non possono essere modificati quando il prezzo è entro {freeze_level} points")
else:
    print("Nessun livello di freeze impostato")
```

### 7) Controllare i tipi di ordine consentiti

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE è un bitfield
order_flags = result.value

# Controlla tipi di ordine specifici (valori di flag di esempio)
if order_flags & 1:
    print("Ordini di mercato consentiti")
if order_flags & 2:
    print("Ordini Limit consentiti")
if order_flags & 4:
    print("Ordini Stop consentiti")
if order_flags & 8:
    print("Ordini Stop Limit consentiti")
```

---

## 📚 Vedi anche

* [symbol_info_double](./symbol_info_double.md) - Ottieni proprietà double
* [symbol_info_string](./symbol_info_string.md) - Ottieni proprietà string
* [symbol_params_many](./symbol_params_many.md) - Ottieni tutti i parametri del simbolo in una volta
