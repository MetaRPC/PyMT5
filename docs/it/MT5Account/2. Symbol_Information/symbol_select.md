# Aggiungere o rimuovere un simbolo da Market Watch

> **Richiesta:** aggiunge o rimuove un simbolo dalla finestra Market Watch per renderlo disponibile per il trading e per le sottoscrizioni ai dati.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbol_select(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolSelect` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Aggiunge o rimuove un simbolo dalla finestra Market Watch (rende il simbolo disponibile/non disponibile per il trading e le sottoscrizioni).
* **Perché ti serve.** Necessario prima di operare o di sottoscriverti ai dati di un simbolo - MT5 consente operazioni solo sui simboli presenti in Market Watch.
* **Quando usarlo.** Prima di qualsiasi operazione di trading o sottoscrizione ai dati di un simbolo; quando elimini i simboli inutilizzati.

---

## 🎯 Scopo

Usalo per gestire Market Watch:

* Aggiungi un simbolo a Market Watch prima di operare
* Abilita un simbolo per le sottoscrizioni alle quotazioni
* Rimuovi i simboli inutilizzati per ridurre il sovraccarico
* Prepara l'ambiente di trading programmaticamente
* Pulisci Market Watch dopo la sessione di trading
* Verifica la disponibilità del simbolo per le operazioni

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbol_select - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Firma del metodo

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Messaggio di richiesta:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obbligatorio)    | Nome del simbolo (ad es. "EURUSD", "BTCUSD")           |
| `select`      | `bool` (obbligatorio)   | `True` = aggiungi a Market Watch, `False` = rimuovi     |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione               |

---

## ⬆️ Output

| Campo     | Tipo   | Tipo Python | Descrizione                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` se l'operazione è riuscita, `False` se è fallita  |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolSelectData` con lo stato di successo.

---

## 🧱 Enum correlati

Questo metodo non utilizza enum.

---

## 🧩 Note e consigli

* **Necessario prima di operare:** Il simbolo DEVE essere in Market Watch prima di poterci operare o sottoscriverti ai suoi dati.
* **Operazione idempotente:** Aggiungere un simbolo già selezionato o rimuovere un simbolo già rimosso restituisce successo.
* **Simboli inesistenti:** Selezionare un simbolo inesistente restituisce `success=False`.
* **Gestione di Market Watch:** Usalo per gestire programmaticamente quali simboli sono visibili in MT5.
* **Prestazioni:** Rimuovere i simboli inutilizzati da Market Watch può migliorare le prestazioni e ridurre il traffico di rete.
* **Gruppi di simboli:** Alcuni broker organizzano i simboli in gruppi - assicurati che il nome del simbolo sia esatto, suffissi inclusi.
* **Distingue maiuscole e minuscole:** I nomi dei simboli distinguono tra maiuscole e minuscole (di solito in maiuscolo).
* **Indicatore di successo:** Controlla sempre `data.success` per verificare che l'operazione sia stata completata correttamente.

---

## 🔗 Esempi di utilizzo

### 1) Aggiungere un simbolo a Market Watch (CONSIGLIATO)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Aggiunge un simbolo a Market Watch prima di operare"""

    # Aggiungi il simbolo
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} aggiunto a Market Watch")
        return True
    else:
        print(f"Impossibile aggiungere {symbol} a Market Watch")
        return False

# Uso
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Rimuovere un simbolo da Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Rimuove un simbolo da Market Watch per fare pulizia"""

    # Rimuovi il simbolo
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} rimosso da Market Watch")
        return True
    else:
        print(f"Impossibile rimuovere {symbol}")
        return False

# Uso
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Aggiungere più simboli con gestione degli errori

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Aggiunge più simboli a Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nAggiunti: {len(results['added'])}, Falliti: {len(results['failed'])}")
    return results

# Uso
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Configurare l'ambiente di trading

```python
async def setup_trading_symbols(account: MT5Account):
    """Configura i simboli prima della sessione di trading"""

    # Definisci i simboli necessari
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Configurazione dell'ambiente di trading in corso...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} pronto")
        else:
            print(f"  {symbol} FALLITO - controlla il nome del simbolo")
            return False

    print("Tutti i simboli sono pronti per il trading!")
    return True

# Uso
if await setup_trading_symbols(account):
    print("Avvio della strategia di trading...")
```

### 5) Pulire i simboli inutilizzati

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Rimuove tutti i simboli tranne quelli specificati"""

    # Ottieni tutti i simboli attualmente in Market Watch

    # Ottieni il numero totale di simboli
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Prima raccogli tutti i nomi: gli indici si spostano quando i simboli vengono rimossi,
    # quindi non rimuovere mentre iteri la lista per indice.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Poi rimuovi, in un ciclo separato, quelli non presenti nella lista da conservare
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Rimosso: {symbol}")

    print(f"\nRimossi {len(removed)} simboli da Market Watch")
    return removed

# Uso
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Verificare la selezione del simbolo con un timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Seleziona un simbolo con un timeout"""

    # Calcola il deadline
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "aggiunto a" if select else "rimosso da"
        verb = "aggiungere" if select else "rimuovere"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Impossibile {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout o errore durante la selezione di {symbol}: {e}")
        return False

# Uso
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Preparare i simboli per una strategia

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Prepara Market Watch per la strategia di trading

    Args:
        strategy_symbols: Dizionario di {symbol: should_select}
    """

    print("Configurazione di Market Watch per la strategia in corso...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Aggiunta" if should_select else "Rimozione"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "a" if should_select else "da"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nRisultati: {success_count} riuscite, {fail_count} fallite")

    if fail_count > 0:
        print("ATTENZIONE: Alcuni simboli sono falliti - controlla i nomi dei simboli")
        return False

    return True

# Uso
strategy_config = {
    "EURUSD": True,   # Aggiungi
    "GBPUSD": True,   # Aggiungi
    "USDJPY": True,   # Aggiungi
    "XAUUSD": False,  # Rimuovi
    "BTCUSD": False   # Rimuovi
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch configurato correttamente!")
```

---

## 📚 Vedi anche

* [symbol_exist](./symbol_exist.md) - Verifica se un simbolo esiste sul server
* [symbol_name](./symbol_name.md) - Ottieni il nome del simbolo per indice
* [symbols_total](./symbols_total.md) - Ottieni il numero totale di simboli
* [symbol_info_tick](./symbol_info_tick.md) - Ottieni i dati del tick del simbolo (richiede che il simbolo sia selezionato prima)