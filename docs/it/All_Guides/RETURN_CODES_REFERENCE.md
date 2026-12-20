# Riferimento dei Return Code (RetCode) di MT5 - Python

## 🛡️ Che cos'è il RetCode?

**RetCode** (Return Code) è un codice di stato che il terminale MT5 restituisce dopo aver eseguito un'operazione di trading. Il codice indica il successo o il motivo del fallimento.

I RetCode **compaiono solo nei metodi di trading** perché solo le operazioni di trading passano attraverso il broker e possono essere rifiutate per vari motivi (margine insufficiente, prezzo non valido, mercato chiuso, ecc.).

### Esempio rapido: gestione corretta del RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Place order
result = await service.place_order(request)

# ✅ ALWAYS check returned_code explicitly
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Operazione riuscita! Ordine #{result.order}")
else:
    print(f"✗ Operazione fallita: {get_retcode_message(result.returned_code)}")
    # Example: "Insufficient funds" (10019) or "Market closed" (10018)
```

**Punto chiave:** nessuna eccezione = l'API ha funzionato, ma **controlla il RetCode** per sapere se il **trade è riuscito**.

---

## Origine del RetCode

I RetCode sono **codici MQL5 standard** definiti nella documentazione ufficiale MetaQuotes:

**Documentazione MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Questi codici sono:

- **Unificati tra tutti i linguaggi** (C#, Python, Java, Node.js, Go, PHP)
- **Unificati con il terminale MT5** - restituiti direttamente dal server di trading
- **Definiti in protobuf** - restituiti come campo `uint32` `returned_code` nelle strutture dei risultati di trading
- **Disponibili come costanti Python** - definiti in `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Dove viene usato il RetCode nell'API?

Il RetCode viene restituito in **tutte le operazioni di trading** che modificano posizioni o ordini:

### 1. OrderSend (apertura di ordini)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Using Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Ordine aperto: #{ticket}")
except ApiError as e:
    # Check if it's a trade error with RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Descrizione: {e.mql_error_trade_description()}")

# Using Service API (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Ordine aperto! Ticket: {result.order}")
else:
    print(f"[X] Ordine fallito: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (modifica di SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Using Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP modificato con successo")
except ApiError as e:
    print(f"[X] Modifica fallita: {e.mql_error_trade_description()}")

# Using Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP modificato con successo")
else:
    print(f"[X] Modifica fallita: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (chiusura di posizioni)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Using Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Posizione chiusa")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posizione già chiusa")
    else:
        print(f"[X] Chiusura fallita: {e}")

# Using Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Posizione chiusa")
```

---

## 👁️ Perché il RetCode solo nei metodi di trading?

I **metodi informativi** (ottenere prezzi, simboli, saldo) **NON restituiscono un RetCode** perché:

- Non passano attraverso il broker
- Non possono essere "rifiutati" - o i dati esistono oppure c'è un error gRPC
- Lavorano con i dati locali del terminale

I **metodi di trading** restituiscono un RetCode perché:

- La richiesta viene inviata al broker tramite il server di trading
- Il broker valida: margine, regole del simbolo, orari di trading, limiti
- Il broker può rifiutare la richiesta per decine di motivi
- Ogni motivo ha il proprio codice univoco

---

## Elenco completo dei RetCode

### Codici di successo

| Codice | Costante Python | Descrizione | Quando viene restituito |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Richiesta completata con successo** | Ordine a mercato aperto/chiuso |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Esecuzione parziale** | Solo parte del volume è stata eseguita |
| **10008** | `TRADE_RETCODE_PLACED` | **Ordine pendente piazzato** | Ordine Limit/Stop piazzato |

### Codici di requote (retry consigliato)

| Codice | Costante Python | Descrizione | Azione |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Prezzo cambiato, riprova la richiesta |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Prezzo cambiato** | Simile a requote, riprova |

**Funzione helper:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Retry with updated price
    pass
```

### ⚠️ Error di validazione della richiesta

| Codice | Costante Python | Descrizione | Causa comune |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Richiesta non valida** | Parametri errati |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volume non valido** | Volume < MinVolume o > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Prezzo non valido** | Il prezzo non rispetta le regole del simbolo |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Stop non validi** | SL/TP troppo vicini al prezzo (controlla StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Scadenza non valida** | Orario di scadenza errato |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Tipo di filling dell'ordine non valido** | Tipo di fill non consentito |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Tipo di ordine non valido** | Tipo di ordine proibito per il simbolo |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Volume di chiusura non valido** | Il volume di chiusura supera il volume della posizione |

### 🚫 Restrizioni di trading

| Codice | Costante Python | Descrizione | Motivo |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading disabilitato** | Trading disabilitato per il simbolo |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Mercato chiuso** | Fuori dagli orari di trading |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading disabilitato dal server** | Il server ha disabilitato l'auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading disabilitato dal client** | Il terminale ha disabilitato l'auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Solo account reali** | Azione non disponibile sulla demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Solo posizioni long consentite** | Posizioni short proibite |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Solo posizioni short consentite** | Posizioni long proibite |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Solo chiusura di posizioni consentita** | Apertura di nuove posizioni proibita |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Chiusura di posizioni solo con regola FIFO** | Regola FIFO applicata |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Posizioni opposte proibite** | Hedging disabilitato |

### 💰 Limiti di risorse

| Codice | Costante Python | Descrizione | Soluzione |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Fondi insufficienti** | Controlla il free margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limite di ordini pendenti** | Chiudi alcuni ordini pendenti |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Limite di volume** | Riduci il volume della posizione |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Limite di posizioni** | Chiudi alcune posizioni |

### 🔄 Problemi tecnici (retry possibile)

| Codice | Costante Python | Descrizione | Retry possibile |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Error di elaborazione** | No |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout della richiesta** | Sì |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Nessuna quotazione** | Sì |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Rate limiting** | Sì (con ritardo) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Richiesta bloccata per l'elaborazione** | Sì |
| **10029** | `TRADE_RETCODE_FROZEN` | **Ordine o posizione congelati** | Sì |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Nessuna connessione** | Sì |

**Funzione helper:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Safe to retry with exponential backoff
    await asyncio.sleep(2)
    # Retry operation...
```

### Gestione dello state

| Codice | Costante Python | Descrizione | Significato |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **State dell'ordine cambiato** | Ordine già modificato/chiuso |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Nessuna modifica** | Nuovi parametri = parametri correnti |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Posizione chiusa** | La posizione non esiste |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Esiste un ordine di chiusura** | Impossibile chiudere più del volume della posizione |

### ❌ Codici di rifiuto

| Codice | Costante Python | Descrizione | Motivo |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Richiesta rifiutata** | Rifiutata dal broker |
| **10007** | `TRADE_RETCODE_CANCEL` | **Richiesta annullata** | Annullata dal trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Attivazione dell'ordine pendente rifiutata** | Attivazione rifiutata e annullata |

---

## Handler degli error centralizzato (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 fornisce un modulo centralizzato per la gestione degli error** che semplifica il lavoro con i RetCode.

Invece di controllare manualmente i return code e scrivere i tuoi messaggi di error, puoi usare le funzioni helper integrate da `package/MetaRpcMT5/helpers/errors.py`:

### Cosa contiene

Il modulo contiene:

- **Tutte le costanti RetCode** (ad es. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Funzioni helper** per controllare i return code (`is_retcode_success`, `is_retcode_requote`, ecc.)

- **Messaggi di error leggibili** per tutti i RetCode

- **Logica di gestione degli error pre-costruita** per scenari comuni

### Perché usarlo?

✅ **Nessun numero magico** - Usa costanti con nome invece di `10009`, `10019`

✅ **Descrizioni automatiche degli error** - Ottieni messaggi leggibili per qualsiasi RetCode

✅ **Categorizzazione intelligente** - Identifica facilmente requote, error con retry possibile, ecc.

✅ **Gestione degli error coerente** - Usa la stessa logica nell'intero progetto

### Quando controllare esplicitamente il RetCode

**CRITICO:** **DEVI controllare esplicitamente** `returned_code` dopo ogni operazione di trading:

```python
# ❌ WRONG - Only catching exceptions is NOT enough!
try:
    result = await service.place_order(request)
    print(f"Ordine piazzato: {result.order}")  # ← This doesn't mean success!
except ApiError as e:
    print(f"Errore: {e}")

# ✅ CORRECT - Always check returned_code
try:
    result = await service.place_order(request)

    # MUST check RetCode explicitly
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Ordine piazzato: {result.order}")
    else:
        print(f"✗ Ordine fallito: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Errore API: {e}")
```

**Perché?** Perché:

- Nessuna eccezione significa che la **chiamata API è riuscita** (connessione OK, il terminale ha risposto)

- Ma **NON** significa che il **trade è riuscito** (il broker potrebbe averlo rifiutato)

- Devi controllare `returned_code` per conoscere il **risultato reale del trade**

---

## Funzioni helper Python

Il modulo `package/MetaRpcMT5/helpers/errors.py` fornisce funzioni helper per lavorare con i RetCode:

### is_retcode_success()

Controlla se il RetCode indica un'esecuzione di trade riuscita.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Usage
if is_retcode_success(result.returned_code):
    print("Operazione riuscita!")

# Returns True only for retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Controlla se il RetCode indica un cambio di prezzo (requote) - sicuro da riprovare immediatamente.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Usage
if is_retcode_requote(result.returned_code):
    print("Prezzo cambiato, nuovo tentativo...")
    # Retry with updated price

# Returns True for 10004 or 10020
```

### is_retcode_retryable()

Controlla se il RetCode indica un error temporaneo - sicuro da riprovare con un ritardo.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Usage
if is_retcode_retryable(result.returned_code):
    # These errors are temporary, retry with delay
    await asyncio.sleep(2)
    # Retry operation

# Returns True for: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Restituisce una descrizione leggibile per qualsiasi RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Usage
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Errore: {get_retcode_message(result.returned_code)}")

# Returns human-readable description for any RetCode
```

### check_retcode()

Stampa un messaggio formattato con suggerimenti e restituisce `True` se ha avuto successo.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Usage
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket dell'ordine: {result.order}")

# Prints formatted message and helpful hints for common errors
```

---

## Esempi d'uso

### Esempio 1: piazzamento base di un ordine con controllo del RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Create MT5Account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Connect to MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Create service and sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Place buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Check RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Ordine aperto con successo!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   Prezzo: {result.price:.5f}")
        else:
            print(f"[X] Ordine fallito!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Descrizione: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Esempio 2: gestione degli error comuni (istruzione if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Ordine #{ticket} aperto")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Fondi insufficienti!")
        print("   Soluzione: Riduci il volume o aggiungi margine")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Mercato chiuso")
        print("   Soluzione: Prova durante l'orario di trading")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP troppo vicini al prezzo di mercato")
        print("   Soluzione: Aumenta la distanza (controlla StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Volume non valido")
        # Get symbol limits
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Prezzo cambiato, nuovo tentativo...")
        await asyncio.sleep(0.1)
        # Retry order

    else:
        print(f"[X] Errore: {e.mql_error_trade_description()}")
```

### Esempio 3: logica di retry per error temporanei

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Place order with automatic retry logic."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Success
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - retry immediately
            if is_retcode_requote(retcode):
                print(f"Requote al tentativo {attempt}, nuovo tentativo...")
                await asyncio.sleep(0.1)
                continue

            # Retryable error - exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Errore temporaneo al tentativo {attempt}, "
                      f"attesa {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanent error - stop retrying
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Other error (network, etc.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Usage
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Ordine piazzato: #{ticket}")
except Exception as e:
    print(f"Piazzamento dell'ordine fallito: {e}")
```

### Esempio 4: uso di check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode prints formatted message and returns True on success
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket dell'ordine: {result.order}")

# Output in caso di successo:
#   [OK] Piazzamento dell'ordine riuscito (RetCode: 10009)

# Output in caso di fallimento (es. mercato chiuso):
#   [FAIL] Piazzamento dell'ordine fallito (RetCode: 10018)
#      Mercato chiuso
#      Suggerimento: Mercato chiuso - controlla l'orario di trading
```

### Esempio 5: modifica di SL/TP con validazione

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP aggiornato con successo")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Nuovo SL/TP uguale all'attuale - nessuna azione intrapresa")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Posizione già chiusa da SL/TP o manualmente")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Distanza SL/TP non valida")
        # Get symbol stop level
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Distanza minima: {symbol_info.spread} points")

    else:
        print(f"[X] Modifica fallita: {get_retcode_message(retcode)}")
```

---

## Best practice

### COSA FARE:

1. **Controlla sempre returned_code** dopo le operazioni di trading
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Success
       pass
   ```

2. **Usa le funzioni helper** per un codice più pulito
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Riprova i requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Retry with updated price
       pass
   ```

4. **Controlla il margine prima di fare trading** per evitare il 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Margine insufficiente!")
   ```

### ❌ COSA NON FARE:

1. **Non ignorare returned_code** - catturare solo le eccezioni NON è sufficiente!
   ```python
   # ❌ WRONG - Dangerous! This looks like success but trade might have failed!
   try:
       result = await service.place_order(request)
       print(f"Ordine: {result.order}")  # ← NO! This might be 0 if trade failed
       # Missing RetCode check = silent failures!
   except ApiError:
       pass

   # ✅ CORRECT - Always check returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Now we KNOW trade succeeded
           print(f"Ordine: {result.order}")
       else:
           # Trade failed - handle the error
           print(f"Fallito: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Handle API/connection error
       print(f"Errore API: {e}")
   ```

2. **Non usare numeri magici** - usa le costanti
   ```python
   # WRONG:
   if retcode == 10009: ...

   # CORRECT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Non riprovare gli error permanenti** (margine insufficiente, mercato chiuso)
   ```python
   # Use is_retcode_retryable() to check
   if is_retcode_retryable(retcode):
       # Safe to retry
       pass
   ```

4. **Non dare per scontato che nessuna eccezione = successo**
   ```python
   # Need to check both exception AND RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Handle error
       pass
   ```

---

## ℹ️ Tabella di riferimento rapido

| Categoria | RetCode | Azione |
|----------|----------|--------|
| **Successo** | 10008, 10009, 10010 | Continua normalmente |
| **Requote** | 10004, 10020 | Riprova immediatamente |
| **Temporaneo** | 10012, 10021, 10024, 10028, 10029, 10031 | Riprova con ritardo |
| **Validazione** | 10013-10016, 10022, 10030, 10035, 10038 | Correggi i parametri |
| **Restrizioni** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Controlla le condizioni di trading |
| **Limiti** | 10019, 10033, 10034, 10040 | Riduci volume/posizioni |
| **State** | 10023, 10025, 10036, 10039 | Controlla lo state corrente |
| **Rifiuto** | 10006, 10007, 10041 | Controlla la richiesta |
| **Tecnico** | 10011 | Contatta il supporto |

---

## Riferimento delle costanti

Tutte le costanti RetCode sono definite in `package/MetaRpcMT5/helpers/errors.py`:

```python
# Success codes
TRADE_RETCODE_SUCCESS = 0           # Success (generic, rarely used - prefer DONE)
TRADE_RETCODE_DONE = 10009          # Request completed successfully
TRADE_RETCODE_DONE_PARTIAL = 10010  # Only part of the request was completed
TRADE_RETCODE_PLACED = 10008        # Order placed (pending order activated)

# Requote codes
TRADE_RETCODE_REQUOTE = 10004       # Requote (price changed, need to retry)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prices changed (same as requote)

# Request rejection codes
TRADE_RETCODE_REJECT = 10006        # Request rejected by server
TRADE_RETCODE_CANCEL = 10007        # Request canceled by trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Invalid request
TRADE_RETCODE_INVALID_VOLUME = 10014        # Invalid volume in the request
TRADE_RETCODE_INVALID_PRICE = 10015         # Invalid price in the request
TRADE_RETCODE_INVALID_STOPS = 10016         # Invalid stops (SL/TP too close to price)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Invalid order expiration date
TRADE_RETCODE_INVALID_FILL = 10030          # Invalid order filling type
TRADE_RETCODE_INVALID_ORDER = 10035         # Incorrect or prohibited order type
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Invalid close volume

# Backward compatibility alias
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Trading restriction codes
TRADE_RETCODE_TRADE_DISABLED = 10017    # Trading is disabled
TRADE_RETCODE_MARKET_CLOSED = 10018     # Market is closed
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading disabled by server
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading disabled by client terminal
TRADE_RETCODE_ONLY_REAL = 10032         # Operation is allowed only for live accounts
TRADE_RETCODE_LONG_ONLY = 10042         # Only long positions allowed
TRADE_RETCODE_SHORT_ONLY = 10043        # Only short positions allowed
TRADE_RETCODE_CLOSE_ONLY = 10044        # Only position close operations allowed
TRADE_RETCODE_FIFO_CLOSE = 10045        # Position close only by FIFO rule
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Opposite positions prohibited (hedging disabled)

# Resource limit codes
TRADE_RETCODE_NO_MONEY = 10019          # Not enough money (insufficient margin)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Number of pending orders reached the limit
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume of orders and positions reached the limit
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Number of open positions reached the limit

# Technical issue codes
TRADE_RETCODE_ERROR = 10011             # Request processing error
TRADE_RETCODE_TIMEOUT = 10012           # Request canceled by timeout
TRADE_RETCODE_NO_QUOTES = 10021         # No quotes to process the request
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Too frequent requests
TRADE_RETCODE_LOCKED = 10028            # Request locked for processing
TRADE_RETCODE_FROZEN = 10029            # Order or position frozen
TRADE_RETCODE_NO_CONNECTION = 10031     # No connection with the trade server

# Backward compatibility aliases
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# State management codes
TRADE_RETCODE_ORDER_CHANGED = 10023     # Order state changed during request
TRADE_RETCODE_NO_CHANGES = 10025        # No changes in request
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position with specified ID already closed
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # A close order already exists for position
TRADE_RETCODE_REJECT_CANCEL = 10041     # Pending order activation rejected and canceled
```


## Esito del trade sconosciuto (transport failure)

Una chiamata di trade — `order_send`, `order_modify`, `order_close` — può fallire a livello di **transport** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` o `INTERNAL`) **dopo che la richiesta potrebbe già aver raggiunto il terminale**. Reinviarla potrebbe piazzare un trade **duplicato**, quindi l'SDK **non** la riprova automaticamente — solleva invece `TradeOutcomeUnknownError`. Le chiamate non di trade (di sola lettura) vengono comunque riprovate/riconnesse in modo trasparente.

`TradeOutcomeUnknownError` è al contempo un `ApiError` (il suo `error_code` è `"TRADE_OUTCOME_UNKNOWN"`) e un `grpc.aio.AioRpcError` il cui `code()` / `details()` portano lo stato di transport originale, quindi lo catturano sia `except ApiError` sia `except grpc.RpcError`. Il suo attributo `operation` nomina la chiamata fallita.

**Non reinviare alla cieca.** L'ordine potrebbe essere stato eseguito oppure no. Riconcilia prima con lo state reale (`order_history`, `opened_orders`) e reinvia solo se confermi che il trade non è andato a buon fine.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport failed AFTER the request may have reached the terminal - do NOT resend.
    # Reconcile with order_history / opened_orders before any retry.
    print(f"Esito sconosciuto per {e.operation}: {e.code()} {e.details()}")
```
