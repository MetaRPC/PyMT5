# Ottenere una proprietà string del simbolo

> **Richiesta:** recupera il valore di una proprietà di tipo string per un simbolo.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_info_string(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolInfoString` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera il valore di una singola proprietà di tipo string per un simbolo (DESCRIPTION, CURRENCY_BASE, PATH, ecc.).
* **Perché ti serve.** Ottieni proprietà testuali specifiche del simbolo come codici valuta, descrizioni e metadati.
* **Quando usarlo.** Usa `symbol_params_many()` per più proprietà. Usa questo metodo per interrogare una singola proprietà.

---

## 🎯 Scopo

Usalo per interrogare proprietà string specifiche del simbolo:

* Ottieni la descrizione del simbolo e i nomi visualizzati
* Recupera i codici valuta (base, profit, margin)
* Controlla la path e la classificazione del simbolo
* Ottieni informazioni su borsa e ISIN
* Interroga la formula e i metadati del simbolo
* Controlla le informazioni su banca e paese

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_info_string - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Firma del metodo

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Messaggio di richiesta:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Input

| Parametro   | Tipo                             | Descrizione                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (obbligatorio)             | Nome del simbolo                               |
| `property`  | `SymbolInfoStringProperty` (enum) | Proprietà da recuperare (DESCRIPTION, PATH, ecc.) |
| `deadline`    | `datetime` (opzionale)             | Scadenza per la chiamata gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione |

---

## ⬆️ Output

| Campo   | Tipo     | Tipo Python | Descrizione                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | Il valore stringa della proprietà  |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolInfoStringData` con il campo `value` che contiene la proprietà richiesta.

---

## 🧱 Enum correlati (da proto)

> **Nota:** nel codice Python, usa il percorso completo dell'enum dal modulo market_info.

### `SymbolInfoStringProperty`

Definito in `mt5-term-api-market-info.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Base del simbolo |
| `SYMBOL_CATEGORY` | 1 | Categoria del simbolo |
| `SYMBOL_COUNTRY` | 2 | Paese del simbolo |
| `SYMBOL_SECTOR_NAME` | 3 | Nome del settore |
| `SYMBOL_INDUSTRY_NAME` | 4 | Nome dell'industria |
| `SYMBOL_CURRENCY_BASE` | 5 | Valuta base |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Valuta di profitto |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Valuta di margine |
| `SYMBOL_BANK` | 8 | Banca fornitrice |
| `SYMBOL_DESCRIPTION` | 9 | Descrizione del simbolo |
| `SYMBOL_EXCHANGE` | 10 | Nome della borsa |
| `SYMBOL_FORMULA` | 11 | Formula per i simboli personalizzati |
| `SYMBOL_ISIN` | 12 | Codice ISIN |
| `SYMBOL_PAGE` | 13 | URL della pagina web |
| `SYMBOL_PATH` | 14 | Path del simbolo nell'albero dei simboli |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni la descrizione del simbolo
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Descrizione: {desc.value}")

# Ottieni la coppia di valute
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Coppia: {base.value}/{profit.value}")
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Accedere al valore:** L'oggetto `SymbolInfoStringData` restituito ha un campo `.value` che contiene la stringa.
* **Proprietà di valuta:** CURRENCY_BASE, CURRENCY_PROFIT e CURRENCY_MARGIN sono essenziali per i calcoli di margine e profitto.
* **Formato della path:** SYMBOL_PATH usa le barre rovesciate come separatori (ad es. "Forex\\Majors\\EURUSD").
* **Valori vuoti:** Alcune proprietà possono restituire stringhe vuote se non impostate dal broker.
* **Codici ISIN:** Disponibili solo per i titoli come azioni e obbligazioni.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere la descrizione del simbolo

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni la descrizione del simbolo
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Descrizione: {result.value}")  # Output: Descrizione: Euro vs US Dollar
```

### 2) Ottenere la terna di valute (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Ottieni tutti e tre i codici valuta
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Valute di XAUUSD:")
print(f"  Base: {base.value}")      # XAU (Oro)
print(f"  Profitto: {profit.value}")  # USD
print(f"  Margine: {margin.value}")  # USD
```

### 3) Ottenere la path del simbolo e analizzare la gerarchia

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Analizza la gerarchia della path
path = result.value
folders = path.split("\\")

print(f"Path del simbolo: {path}")
print(f"Gerarchia: {' > '.join(folders)}")
# Output: Gerarchia: Forex > Majors > EURUSD
```

### 4) Ottenere il codice ISIN per le azioni

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN di AAPL: {result.value}")
else:
    print("ISIN non disponibile")
```

### 5) Ottenere il nome della borsa

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Borsa: {result.value}")
```

### 6) Visualizzare i metadati del simbolo

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Mostra metadati string completi per un simbolo"""

    # Ottieni la descrizione
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Ottieni la path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Ottieni le valute
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Metadati del simbolo: {symbol}")
    print(f"  Descrizione: {desc.value}")
    print(f"  Path: {path.value}")
    print(f"  Valuta base: {base_curr.value}")
    print(f"  Valuta di profitto: {profit_curr.value}")

# Uso
await display_symbol_metadata(account, "EURUSD")
```

### 7) Ottenere un simbolo con un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Descrizione: {result.value}")
except Exception as e:
    print(f"Timeout o errore: {e}")
```

---

## 📚 Vedi anche

* [symbol_info_double](./symbol_info_double.md) - Ottieni proprietà double
* [symbol_info_integer](./symbol_info_integer.md) - Ottieni proprietà integer
* [symbol_params_many](./symbol_params_many.md) - Ottieni tutti i parametri del simbolo in una volta
