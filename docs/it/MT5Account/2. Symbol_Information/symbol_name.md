# Ottenere il nome del simbolo per indice

> **Richiesta:** recupera il nome del simbolo in base alla posizione nell'indice.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_name(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolName` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera il nome del simbolo in base alla sua posizione numerica nella lista dei simboli.
* **Perché ti serve.** Enumera i simboli in sequenza, itera programmaticamente i simboli disponibili.
* **Quando usarlo.** Usalo insieme a `symbols_total()` per iterare tutti i simboli o i simboli di Market Watch.

---

## 🎯 Scopo

Usalo per enumerare i simboli:

* Itera tutti i simboli disponibili
* Ottieni i simboli di Market Watch in base alla posizione
* Crea liste di simboli programmaticamente
* Implementa una UI di selezione dei simboli
* Scopri gli strumenti di trading disponibili
* Associa le posizioni dell'indice ai nomi dei simboli

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_name - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Firma del metodo

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Messaggio di richiesta:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (obbligatorio)    | Indice del simbolo (basato su zero, a partire da 0)     |
| `selected`    | `bool` (obbligatorio)   | True = solo Market Watch, False = tutti i simboli disponibili |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione               |

---

## ⬆️ Output

| Campo  | Tipo     | Tipo Python | Descrizione                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Nome del simbolo all'indice specificato |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolNameData` con il campo `name` che contiene il nome del simbolo.

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Accedere al valore:** L'oggetto restituito ha un campo `.name` che contiene la stringa con il nome del simbolo.
* **Intervallo degli indici:** Gli indici validi vanno da 0 a `symbols_total() - 1`. Gli indici fuori intervallo genereranno un errore.
* **Selezionati vs tutti:** Usa `selected=True` per i simboli di Market Watch, `selected=False` per tutti i simboli del broker.
* **Dipendenza dall'ordine:** L'ordine dei simboli può cambiare tra una chiamata e l'altra se Market Watch viene modificato.
* **Indicizzazione basata su zero:** Il primo simbolo è all'indice 0, non all'1.
* **Combina con symbols_total:** Chiama sempre prima `symbols_total()` per ottenere l'intervallo valido degli indici.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere tutti i simboli di Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Ottiene la lista di tutti i simboli in Market Watch"""

    # Ottieni il numero totale di simboli di Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Trovati {total} simboli in Market Watch")

    # Itera e raccogli tutti i nomi dei simboli
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Uso
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Simboli in Market Watch: {mw_symbols}")
```

### 2) Ottenere tutti i simboli disponibili dal broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Ottiene TUTTI i simboli disponibili dal broker"""

    # Ottieni il numero totale di tutti i simboli
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"Trovati {total} simboli totali dal broker")

    # Itera e raccogli tutti i nomi dei simboli
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Uso
all_symbols = await get_all_broker_symbols(account)
print(f"Simboli totali disponibili: {len(all_symbols)}")
```

### 3) Stampare i primi 10 simboli di Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Mostra i primi N simboli di Market Watch"""

    print(f"Primi {count} simboli di Market Watch:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Indice {i}: {e}")
            break

# Uso
await print_first_symbols(account, count=10)
```

### 4) Trovare i simboli che corrispondono a un pattern

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Trova i simboli che corrispondono a un pattern di testo"""

    # Ottieni il numero totale
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Cerca i simboli corrispondenti
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Uso
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"Trovati {len(usd_symbols)} simboli contenenti 'USD': {usd_symbols}")
```

### 5) Confrontare Market Watch con tutti i simboli disponibili

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Confronta i simboli di Market Watch con tutti i simboli disponibili"""

    # Ottieni i simboli di Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Ottieni tutti i simboli del broker
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Statistiche dei simboli:")
    print(f"  Market Watch: {mw_total} simboli")
    print(f"  Disponibili dal broker: {all_total} simboli")
    print(f"  Non in Market Watch: {all_total - mw_total} simboli")

# Uso
await compare_symbol_lists(account)
```

### 6) Ottenere i simboli con gestione degli errori

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Ottiene i simboli con una gestione degli errori robusta"""

    symbols = []

    try:
        # Ottieni il numero totale
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Itera con gestione degli errori
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Errore durante il recupero del simbolo all'indice {i}: {e}")
                # Continua con il simbolo successivo
                continue

        print(f"Recuperati correttamente {len(symbols)} di {total} simboli")

    except Exception as e:
        print(f"Errore durante il recupero del numero di simboli: {e}")

    return symbols

# Uso
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Ottenere il nome del simbolo con un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Imposta il deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Primo simbolo: {symbol_data.name}")
except Exception as e:
    print(f"Timeout o errore: {e}")
```

### 8) Creare un dizionario di simboli con metadati

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Crea un dizionario che mappa gli indici alle informazioni dei simboli"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Ottieni informazioni aggiuntive
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Uso
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (digits={info['digits']})")
```

---

## 📚 Vedi anche

* [symbols_total](./symbols_total.md) - Ottieni il conteggio totale dei simboli (usalo prima di chiamare symbol_name)
* [symbol_exist](./symbol_exist.md) - Verifica se un simbolo specifico esiste
* [symbol_select](./symbol_select.md) - Aggiungi/rimuovi simboli da Market Watch
