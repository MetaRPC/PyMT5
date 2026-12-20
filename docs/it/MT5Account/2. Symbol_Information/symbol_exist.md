# Verificare se un simbolo esiste

> **Richiesta:** verifica se sulla piattaforma di trading esiste un simbolo con il nome specificato.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_exist(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolExist` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Verifica se un simbolo esiste e se è standard o personalizzato.
* **Perché ti serve.** Valida i nomi dei simboli prima di operare o interrogare i dati.
* **Quando usarlo.** Usalo prima di operare o di sottoscriverti ai dati di un simbolo.

---

## 🎯 Scopo

Usalo per validare i simboli:

* Verifica se un simbolo esiste sulla piattaforma
* Identifica i simboli standard rispetto a quelli personalizzati
* Valida l'input dell'utente
* Previeni errori durante l'interrogazione di simboli inesistenti
* Validazione pre-operazione

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_exist - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## Firma del metodo

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Messaggio di richiesta:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obbligatorio)    | Nome del simbolo da verificare                          |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione               |

---

## ⬆️ Output - `SymbolExistData`

| Campo       | Tipo   | Tipo Python | Descrizione                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | True se il simbolo esiste                        |
| `is_custom` | `bool` | `bool`      | True se il simbolo è personalizzato (non standard) |

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori.
* **Distingue maiuscole e minuscole:** I nomi dei simboli distinguono tra maiuscole e minuscole.

---

## 🔗 Esempi di utilizzo

### 1) Verificare se un simbolo esiste

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD esiste ({symbol_type})")
    else:
        print("[ERROR] EURUSD non esiste")
```

### 2) Validare un simbolo prima di operare

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """Valida che il simbolo esista prima di operare"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] Il simbolo {symbol} non esiste")
        return False

    print(f"[OK] Simbolo {symbol} validato")
    return True

# Uso:
if await validate_symbol(account, "EURUSD"):
    # Piazza l'operazione
    pass
```

### 3) Verificare più simboli

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """Verifica quali simboli esistono"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # Stampa i risultati
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'esiste' if exists else 'non trovato'}")

    return results

# Uso:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) Filtrare i simboli validi

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """Filtra i simboli inesistenti"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(valid_symbols)} di {len(symbols)} simboli sono validi")
    return valid_symbols

# Uso:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) Identificare i simboli personalizzati

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """Ottiene il tipo di simbolo (standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# Uso:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD type: {symbol_type}")
```

---

## Pattern comuni

### Verifica rapida dell'esistenza

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """Verifica rapida se un simbolo esiste"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 Vedi anche

* [symbols_total](./symbols_total.md) - Ottieni il conteggio totale dei simboli
* [symbol_name](./symbol_name.md) - Ottieni il nome del simbolo per indice
* [symbol_select](./symbol_select.md) - Aggiungi/rimuovi un simbolo da Market Watch
