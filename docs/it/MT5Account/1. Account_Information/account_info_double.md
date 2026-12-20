# Ottenere proprietà double del conto

> **Richiesta:** proprietà specifica del conto di tipo double dal terminale **MT5** usando l'identificatore di proprietà.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.account_info_double(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountInformation`
* **Definizione Proto:** `AccountInfoDouble` (definita in `mt5-term-api-account-information.proto`)

### RPC

* **Servizio:** `mt5_term_api.AccountInformation`
* **Metodo:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Client di basso livello (generato):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera una proprietà specifica del conto di tipo double tramite ID (saldo, equity, margine, ecc.).
* **Perché ti serve.** Ottieni singole metriche del conto senza recuperare tutti i dati. Utile per controlli mirati.
* **Quando usarlo.** Usa `account_summary()` per più proprietà. Usa questo metodo per interrogare una singola proprietà.

---

## 🎯 Scopo

Usalo per interrogare proprietà numeriche specifiche del conto:

* Controlla il saldo del conto prima di operare
* Monitora l'uso del margine e il livello del margine
* Verifica la disponibilità di margine libero
* Tieni traccia del profitto/perdita flottante
* Monitora i livelli di margin call e stop out

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [account_info_double - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Firma del metodo

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Messaggio di richiesta:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Messaggio di risposta:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                              | Descrizione                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Identificatore di proprietà che specifica quale proprietà recuperare |
| `deadline`    | `datetime` (opzionale)            | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione                       |

**Opzioni di deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Con deadline (consigliato)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Con evento di cancellazione
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Più tardi: cancel_event.set()

# 3. Senza deadline (usa il timeout predefinito se configurato)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Output

| Campo             | Tipo      | Tipo Python | Descrizione                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Il valore della proprietà del conto richiesta    |

**Valore restituito:** Il metodo restituisce direttamente un `float` (estratto da `AccountInfoDoubleData.requested_value`).

---

## 🧱 Enum correlati (da proto)

> **💡 Nota:** le tabelle mostrano nomi di costanti semplificati per facilitarne la lettura.
> Nel codice Python, puoi usare sia la forma completa sia quella abbreviata:
>
> **Formato completo:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Formato abbreviato:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Entrambe le forme sono valide in Python protobuf. Consigliamo il **formato abbreviato** per semplicità.

### `AccountInfoDoublePropertyType`

Definito in `mt5-term-api-account-information.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Saldo del conto nella valuta di deposito |
| `ACCOUNT_CREDIT` | 1 | Credito del conto nella valuta di deposito |
| `ACCOUNT_PROFIT` | 2 | Profitto corrente di un conto nella valuta di deposito |
| `ACCOUNT_EQUITY` | 3 | Equity del conto nella valuta di deposito |
| `ACCOUNT_MARGIN` | 4 | Margine utilizzato del conto nella valuta di deposito |
| `ACCOUNT_MARGIN_FREE` | 5 | Margine libero di un conto nella valuta di deposito |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Livello del margine del conto in percentuale |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Livello di margin call (in % o valuta di deposito) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Livello di stop out del margine (in % o valuta di deposito) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Margine iniziale (riservato per gli ordini pendenti) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Margine di mantenimento (equity minimo riservato) |
| `ACCOUNT_ASSETS` | 11 | Attività correnti di un conto |
| `ACCOUNT_LIABILITIES` | 12 | Passività correnti di un conto |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Importo corrente della commissione bloccata |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Accedi direttamente alle costanti
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# oppure usa il nome completo dell'enum
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** Tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Tipi di proprietà:** I livelli di margin call e stop out possono essere espressi in percentuale o nella valuta di deposito a seconda delle impostazioni del conto.
* **Thread safety:** Tutti i metodi asincroni possono essere chiamati in sicurezza in modo concorrente da più task asyncio.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere il saldo del conto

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

        # Ottieni il saldo
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Saldo dell'account: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Ottenere l'equity corrente

```python
async def get_equity(account: MT5Account) -> float:
    """Ottiene l'equity corrente del conto"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Uso:
equity = await get_equity(account)
print(f"Equity attuale: ${equity:.2f}")
```

### 3) Controllare il livello del margine prima di operare

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Controlla se il livello del margine è sopra la soglia minima.

    Args:
        account: Istanza di MT5Account
        min_level: Livello minimo di margine richiesto (%)

    Returns:
        True se il livello del margine è sufficiente

    Raises:
        ValueError: Se il livello del margine è inferiore al minimo
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Livello di margine: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Il livello del margine {margin_level:.2f}% è inferiore al minimo {min_level:.2f}%"
        )

    return True

# Uso:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] È sicuro operare")
except ValueError as e:
    print(f"[ERROR] Impossibile operare: {e}")
```

### 4) Ottenere il margine libero

```python
async def get_free_margin(account: MT5Account) -> float:
    """Ottiene il margine libero disponibile"""
    # Senza deadline - usa il timeout predefinito
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Uso:
free_margin = await get_free_margin(account)
print(f"Margine libero: ${free_margin:.2f}")
```

### 5) Monitorare il profitto/perdita flottante

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Monitora il P&L flottante ogni N secondi"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] P/L fluttuante: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_profit(account, interval=5.0)  # Aggiorna ogni 5 secondi
```

### 6) Controllare più proprietà in sequenza

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Ottiene informazioni complete sul margine"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Ottieni il margine utilizzato
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Ottieni il margine libero
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Ottieni il livello del margine
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Uso:
info = await get_margin_info(account)
print(f"Informazioni sul margine:")
print(f"  Utilizzato: ${info.used_margin:.2f}")
print(f"  Libero: ${info.free_margin:.2f}")
print(f"  Livello: {info.margin_level:.2f}%")

# Nota: per prestazioni migliori, usa invece account_summary()
# per ottenere tutte le proprietà in una sola chiamata
```

### 7) Con evento di cancellazione

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Ottiene il saldo con supporto alla cancellazione"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operazione annullata")
        raise

# Uso:
cancel_event = asyncio.Event()

# Avvia l'operazione
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Annulla dopo 1 secondo
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Annullato dall'utente")
```

---

## 🔧 Pattern comuni

### Controllo di sicurezza prima di operare

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Controlla se il conto ha abbastanza margine libero per operare.

    Args:
        account: Istanza di MT5Account
        required_margin: Margine richiesto per l'operazione

    Returns:
        True se è disponibile margine sufficiente
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Margine insufficiente: servono ${required_margin:.2f}, disponibili ${free_margin:.2f}")
        return False

    print(f"[OK] Margine sufficiente: ${free_margin:.2f} disponibili")
    return True
```

### Sistema di avviso del livello del margine

```python
async def check_margin_warning(account: MT5Account):
    """Controlla il livello del margine e avvisa se è troppo basso"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Livello del margine {level:.2f}% - Stop out imminente!")
    elif level < 200:
        print(f"[WARNING] Livello del margine {level:.2f}% - Zona di margin call")
    elif level < 500:
        print(f"[CAUTION] Livello del margine {level:.2f}% - Monitora attentamente")
    else:
        print(f"[OK] Livello del margine {level:.2f}%")
```

### Controllo dello stato del conto

```python
async def check_account_health(account: MT5Account):
    """Controllo completo dello stato del conto"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Ottieni tutte le metriche critiche
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Report sullo stato del conto:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  P/L fluttuante: ${profit:+.2f}")
    print(f"  Livello di margine: {margin_level:.2f}%")

    # Punteggio dello stato
    if margin_level > 500 and equity >= balance:
        print("  Stato: [SANO]")
    elif margin_level > 200:
        print("  Stato: [MODERATO]")
    else:
        print("  Stato: [A RISCHIO]")
```

---

## 📚 Vedi anche

* [account_summary](./account_summary.md) - Ottieni tutte le proprietà del conto in una sola chiamata (CONSIGLIATO)
* [account_info_integer](./account_info_integer.md) - Ottieni proprietà integer specifiche del conto
* [account_info_string](./account_info_string.md) - Ottieni proprietà string specifiche del conto
