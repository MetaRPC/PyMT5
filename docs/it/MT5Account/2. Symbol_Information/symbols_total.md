# Ottenere il numero totale di simboli

> **Richiesta:** conteggio totale dei simboli disponibili sulla piattaforma di trading.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.symbols_total(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `SymbolsTotal` (definita in `mt5-term-api-market-info.proto`)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Client di basso livello (generato):** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Ottiene il conteggio totale dei simboli disponibili sulla piattaforma.
* **Perché ti serve.** Verifica quanti simboli sono disponibili, tutti i simboli o solo quelli di Market Watch.
* **Quando usarlo.** Usalo per un conteggio rapido dei simboli. Per iterare i simboli, preferisci `symbol_params_many()` (una sola chiamata) a più chiamate `symbol_name()`.

---

## 🎯 Scopo

Usalo per ottenere il numero di simboli:

* Controlla il numero totale di simboli sulla piattaforma
* Conta i simboli in Market Watch
* Valida la disponibilità dei simboli
* Controllo rapido prima di iterare i simboli
* Monitora le variazioni nella lista dei simboli

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [symbols_total - Come funziona](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Firma del metodo

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Messaggio di richiesta:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Messaggio di risposta:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Mappatura dei parametri:**
- Il parametro Python `selected_only` corrisponde al campo protobuf `mode`

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (obbligatorio) | True = conta solo i simboli di Market Watch, False = conta tutti |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione               |

**Uso:**

```python
from datetime import datetime, timedelta

# Conta tutti i simboli
data = await account.symbols_total(selected_only=False)

# Conta solo i simboli di Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Output - `SymbolsTotalData`

| Campo   | Tipo    | Tipo Python | Descrizione                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Numero totale di simboli                         |

**Valore restituito:** Il metodo restituisce un oggetto `SymbolsTotalData` con il campo `total`.

---

## 🧱 Enum correlati (da proto)

Questo metodo non utilizza enum.

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Protezione integrata contro gli errori gRPC transitori.
* **Market Watch vs Tutti:** `selected_only=True` conta solo i simboli visibili in Market Watch; `False` conta tutti i simboli disponibili.
* **Connessione obbligatoria:** Chiama prima `connect_by_host_port()` o `connect_by_server_name()`.
* **Thread safety:** Può essere chiamato in sicurezza in modo concorrente da più task asyncio.
* **Prestazioni:** È una chiamata leggera - usala liberamente per la validazione prima delle operazioni.
* **Tipo di ritorno:** Il metodo restituisce un oggetto protobuf `SymbolsTotalData` (il tipo Python corrisponde ai tipi dei campi).

---

## 🔗 Esempi di utilizzo

### 1) Ottenere il conteggio totale dei simboli

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Conta tutti i simboli
        data_all = await account.symbols_total(selected_only=False)
        print(f"Simboli totali disponibili: {data_all.total}")

        # Conta i simboli di Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Simboli in Market Watch: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Confrontare Market Watch con tutti i simboli

```python
async def compare_symbol_counts(account: MT5Account):
    """Confronta Market Watch con tutti i simboli disponibili"""
    # Ottieni i conteggi
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nStatistiche dei simboli:")
    print(f"  Tutti i disponibili: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Non in Market Watch: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Uso:
stats = await compare_symbol_counts(account)
```

### 3) Controllare se sono disponibili simboli

```python
async def has_symbols(account: MT5Account) -> bool:
    """Controlla se sono disponibili simboli"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} simboli disponibili")
        return True
    else:
        print("[WARNING] Nessun simbolo disponibile")
        return False

# Uso:
if await has_symbols(account):
    print("Pronto per operare")
```

### 4) Monitorare le variazioni nel numero di simboli

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Monitora le variazioni nel numero di simboli"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Simbolo aggiunto a Market Watch: {count} totali")
                else:
                    print(f"[-] Simbolo rimosso da Market Watch: {count} totali")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count} simboli")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Validare prima di iterare

```python
async def iterate_symbols_safe(account: MT5Account):
    """Itera i simboli in sicurezza con validazione"""
    # Controlla prima il conteggio
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Nessun simbolo in Market Watch")
        return []

    print(f"[OK] Trovati {data.total} simboli")

    # Ora è sicuro iterare
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Uso:
symbols = await iterate_symbols_safe(account)
print(f"Simboli: {symbols}")
```

### 6) Calcolare l'utilizzo di Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Calcola le statistiche di utilizzo di Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nUtilizzo di Market Watch:")
    print(f"  In uso {used} di {total} simboli ({usage_pct:.1f}%)")

    return result

# Uso:
usage = await calculate_mw_usage(account)
```

### 7) Attendere il caricamento dei simboli

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Attende finché non è disponibile il numero minimo di simboli"""
    import time
    start_time = time.time()

    print(f"In attesa di almeno {min_symbols} simbolo/i...")

    while True:
        # Controlla il timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: simboli non caricati dopo {timeout_seconds}s")

        # Controlla il numero di simboli
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} simboli caricati")
            return count

        print(f"[INFO] In attesa... ({count} simboli)")
        await asyncio.sleep(check_interval)

# Uso:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Registrare le statistiche dei simboli

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Registra statistiche complete dei simboli"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("STATISTICHE DEI SIMBOLI")
    logging.info("=" * 60)
    logging.info(f"Simboli totali disponibili: {all_data.total}")
    logging.info(f"Simboli in Market Watch: {mw_data.total}")
    logging.info(f"Simboli nascosti: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Uso:
await log_symbol_statistics(account)
```

---

## Pattern comuni

### Controllo rapido del conteggio

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Ottiene il numero di simboli di Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Validare il caricamento dei simboli

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Controlla se i simboli sono caricati"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Vedi anche

* [symbol_params_many](./symbol_params_many.md) - Ottieni parametri completi per tutti i simboli (CONSIGLIATO per l'iterazione)
* [symbol_name](./symbol_name.md) - Ottieni il nome del simbolo per indice
* [symbol_exist](./symbol_exist.md) - Verifica se un simbolo specifico esiste
* [symbol_select](./symbol_select.md) - Aggiungi/rimuovi un simbolo da Market Watch
