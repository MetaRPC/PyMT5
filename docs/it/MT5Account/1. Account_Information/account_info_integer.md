# Ottenere proprietà integer del conto

> **Richiesta:** proprietà specifica del conto di tipo integer dal terminale **MT5** usando l'identificatore di proprietà.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.account_info_integer(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountInformation`
* **Definizione Proto:** `AccountInfoInteger` (definita in `mt5-term-api-account-information.proto`)

### RPC

* **Servizio:** `mt5_term_api.AccountInformation`
* **Metodo:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Client di basso livello (generato):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera una proprietà specifica del conto di tipo integer tramite ID (login, leva, modalità di trading, ecc.).
* **Perché ti serve.** Ottieni singole impostazioni del conto senza recuperare tutti i dati. Utile per i controlli di configurazione.
* **Quando usarlo.** Usa `account_summary()` per più proprietà. Usa questo metodo per interrogare una singola proprietà.

---

## 🎯 Scopo

Usalo per interrogare proprietà integer specifiche del conto:

* Ottieni il numero di login del conto
* Controlla la leva del conto
* Verifica i permessi di trading (trading consentito, expert consentito)
* Controlla la modalità di trading del conto (demo/real/contest)
* Ottieni il limite massimo di ordini pendenti
* Verifica la modalità di calcolo del margine
* Controlla le impostazioni di chiusura FIFO e di hedging

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [account_info_integer - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Firma del metodo

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Messaggio di richiesta:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Messaggio di risposta:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                              | Descrizione                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Identificatore di proprietà che specifica quale proprietà recuperare |
| `deadline`    | `datetime` (opzionale)            | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione                       |

**Opzioni di deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Con deadline (consigliato)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Con evento di cancellazione
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Senza deadline (usa il timeout predefinito se configurato)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Output

| Campo             | Tipo    | Tipo Python | Descrizione                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Il valore della proprietà del conto richiesta    |

**Valore restituito:** Il metodo restituisce direttamente un `int` (estratto da `AccountInfoIntegerData.requested_value`).

---

## 🧱 Enum correlati (da proto)

> **Nota:** le tabelle mostrano nomi di costanti semplificati per facilitarne la lettura.
> Nel codice Python, puoi usare sia la forma completa sia quella abbreviata:
>
> **Formato completo:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Formato abbreviato:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Entrambe le forme sono valide in Python protobuf. Consigliamo il **formato abbreviato** per semplicità.

### `AccountInfoIntegerPropertyType`

Definito in `mt5-term-api-account-information.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Numero di conto |
| `ACCOUNT_TRADE_MODE` | 1 | Modalità di trading del conto (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Leva del conto |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Numero massimo consentito di ordini pendenti attivi |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Modalità per impostare il margine minimo consentito |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Trading consentito per il conto corrente |
| `ACCOUNT_TRADE_EXPERT` | 6 | Trading consentito per un Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Modalità di calcolo del margine |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Numero di cifre dopo la virgola decimale per la valuta del conto |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flag che indica che una posizione può essere chiusa solo secondo la regola FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | L'hedging è consentito |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Accedi direttamente alle costanti
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# oppure usa il nome completo dell'enum
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Preferisci account_summary:** Per più proprietà, usa invece `account_summary()` per evitare più round-trip.
* **Connessione obbligatoria:** Devi chiamare `connect_by_host_port()` o `connect_by_server_name()` prima di usare questo metodo.
* **Valori booleani:** Proprietà come `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` restituiscono 1 (true) o 0 (false).
* **Thread safety:** Tutti i metodi asincroni possono essere chiamati in sicurezza in modo concorrente da più task asyncio.
* **Gestione dell'UUID:** L'UUID dell'istanza del terminale viene generato automaticamente dal server se non viene fornito. 
  Per un controllo esplicito (ad es. in scenari di streaming), passa `id_=uuid4()` al costruttore.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere la leva del conto

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Crea un'istanza del conto
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Connettiti prima
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Imposta il deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Ottieni la leva
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Leva dell'account: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Ottenere il numero di login del conto

```python
async def get_account_login(account: MT5Account) -> int:
    """Ottiene il numero di login del conto"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Uso:
login = await get_account_login(account)
print(f"Login dell'account: {login}")
```

### 3) Controllare se il trading è consentito

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Controlla se il trading è consentito per questo conto.

    Returns:
        True se il trading è consentito, False altrimenti
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Restituisce 1 (true) o 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Il trading è consentito")
    else:
        print("[ERROR] Il trading è disabilitato")

    return is_allowed

# Uso:
if await is_trading_allowed(account):
    # Piazza gli ordini
    pass
else:
    print("Impossibile operare su questo conto")
```

### 4) Controllare i permessi dell'Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Controlla se gli Expert Advisor possono operare"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Uso:
if await is_ea_allowed(account):
    print("[OK] Gli Expert Advisor possono operare")
else:
    print("[ERROR] Gli Expert Advisor sono disabilitati")
```

### 5) Ottenere il limite massimo di ordini pendenti

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Ottiene il numero massimo consentito di ordini pendenti"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Uso:
max_orders = await get_max_pending_orders(account)
print(f"Numero massimo di ordini pending: {max_orders}")

if max_orders == 0:
    print("[WARNING] Nessun limite agli ordini pendenti (o illimitato)")
```

### 6) Controllare il tipo di conto (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Ottiene la modalità di trading del conto.

    Returns:
        "DEMO", "CONTEST" o "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Mappa a nomi leggibili
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Tipo di account: {mode_name}")

    return mode_name

# Uso:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] In esecuzione su un conto demo")
elif account_type == "REAL":
    print("[CRITICAL] In esecuzione su un conto reale - fai attenzione!")
```

### 7) Controllare le impostazioni di hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Controlla se l'hedging e la chiusura FIFO sono abilitati"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Controlla se l'hedging è consentito
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Controlla la regola di chiusura FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Impostazioni di hedging:")
    print(f"  Hedging consentito: {'Sì' if hedge_allowed else 'No'}")
    print(f"  Chiusura FIFO: {'Abilitato' if fifo_close else 'Disabilitato'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Uso:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] È possibile aprire posizioni opposte sullo stesso simbolo")
else:
    print("[INFO] Impossibile effettuare hedging - solo modalità netting")
```

---

## Pattern comuni

### Validazione pre-operazione

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Valida che il conto sia pronto per operare.

    Returns:
        True se il conto è pronto per operare
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Controlla che il trading sia consentito
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Il trading è disabilitato su questo conto")
        return False

    # Controlla che la leva sia ragionevole
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Impostazione della leva non valida")
        return False

    print(f"[OK] Conto pronto per operare (Leva: 1:{leverage})")
    return True
```

### Verifica del tipo di conto

```python
async def require_demo_account(account: MT5Account):
    """Assicura che l'esecuzione avvenga su un conto demo (controllo di sicurezza)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Questo script richiede un conto DEMO! Modalità corrente: {trade_mode}"
        )

    print("[OK] Confermato: in esecuzione su un conto DEMO")
```

---

## 📚 Vedi anche

* [account_summary](./account_summary.md) - Ottieni tutte le proprietà del conto in una sola chiamata (CONSIGLIATO)
* [account_info_double](./account_info_double.md) - Ottieni proprietà double specifiche del conto
* [account_info_string](./account_info_string.md) - Ottieni proprietà string specifiche del conto
