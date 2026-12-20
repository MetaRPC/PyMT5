# Ottenere proprietà string del conto

> **Richiesta:** proprietà specifica del conto di tipo string dal terminale **MT5** usando l'identificatore di proprietà.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.account_info_string(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountInformation`
* **Definizione Proto:** `AccountInfoString` (definita in `mt5-term-api-account-information.proto`)

### RPC

* **Servizio:** `mt5_term_api.AccountInformation`
* **Metodo:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Client di basso livello (generato):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Recupera una proprietà specifica del conto di tipo string tramite ID (nome, server, valuta, società).
* **Perché ti serve.** Ottieni singole proprietà testuali del conto senza recuperare tutti i dati. Utile per il logging e la configurazione.
* **Quando usarlo.** Usa `account_summary()` per più proprietà. Usa questo metodo per interrogare una singola proprietà.

---

## 🎯 Scopo

Usalo per interrogare proprietà string specifiche del conto:

* Ottieni il nome del titolare del conto
* Ottieni il nome del server di trading
* Ottieni la valuta del conto (USD, EUR, ecc.)
* Ottieni il nome del broker/società
* Verifica la connessione al server
* Registra i dettagli del conto

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [account_info_string - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Firma del metodo

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Messaggio di richiesta:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Messaggio di risposta:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                              | Descrizione                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Identificatore di proprietà che specifica quale proprietà recuperare |
| `deadline`    | `datetime` (opzionale)            | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione                       |

**Opzioni di deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Con deadline (consigliato)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Con evento di cancellazione
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Senza deadline (usa il timeout predefinito se configurato)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Output

| Campo             | Tipo     | Tipo Python | Descrizione                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Il valore della proprietà del conto richiesta    |

**Valore restituito:** Il metodo restituisce direttamente un `str` (estratto da `AccountInfoStringData.requested_value`).

---

## 🧱 Enum correlati (da proto)

> **Nota:** nel codice Python, dovresti usare il percorso completo della classe enum per sicurezza dei tipi e chiarezza:
>
> **Consigliato:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Valido anche:** `account_info_pb2.ACCOUNT_CURRENCY` (accesso diretto)
>
> Consigliamo il **formato completo** per un migliore supporto dell'IDE e per evitare confusione tra i diversi tipi di proprietà.

### `AccountInfoStringPropertyType`

Definito in `mt5-term-api-account-information.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Nome del cliente |
| `ACCOUNT_SERVER` | 1 | Nome del server di trading |
| `ACCOUNT_CURRENCY` | 2 | Valuta del conto (USD, EUR, ecc.) |
| `ACCOUNT_COMPANY` | 3 | Nome della società che gestisce il conto |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Consigliato: usa il percorso completo della classe enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Valido anche: accesso diretto (ma meno chiaro)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Note e consigli

* **Preferisci account_summary:** Per più proprietà, usa invece `account_summary()` per evitare più round-trip.
* **Connessione obbligatoria:** Devi chiamare `connect_by_host_port()` o `connect_by_server_name()` prima di usare questo metodo.
* **Formato della valuta:** La valuta viene restituita come codice di 3 lettere (USD, EUR, GBP, ecc.).

---

## 🔗 Esempi di utilizzo

### 1) Ottenere la valuta del conto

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

        # Ottieni la valuta
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Valuta dell'account: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Ottenere il nome del titolare del conto

```python
async def get_account_name(account: MT5Account) -> str:
    """Ottiene il nome del titolare del conto"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Uso:
name = await get_account_name(account)
print(f"Nome dell'account: {name}")
```

### 3) Ottenere il nome del server di trading

```python
async def get_server_name(account: MT5Account) -> str:
    """Ottiene il nome del server di trading"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Uso:
server = await get_server_name(account)
print(f"Server di trading: {server}")
```

### 4) Ottenere il nome della società broker

```python
async def get_broker_name(account: MT5Account) -> str:
    """Ottiene il nome del broker/società"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Uso:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Registrare i dettagli del conto

```python
async def log_account_details(account: MT5Account):
    """Registra tutte le proprietà string del conto"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Ottieni tutte le proprietà string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Registra i dettagli
    print(f"=" * 50)
    print(f"Dettagli del conto:")
    print(f"  Proprietario: {name}")
    print(f"  Server: {server}")
    print(f"  Valuta: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Uso:
await log_account_details(account)
```

### 6) Verificare la connessione al server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verifica di essere connessi al server previsto.

    Args:
        account: Istanza di MT5Account
        expected_server: Nome del server previsto

    Returns:
        True se connesso al server corretto
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connesso a {server}, atteso {expected_server}")
        return False

    print(f"[OK] Confermato: connesso a {server}")
    return True

# Uso:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Server errato!")
```

### 7) Formattazione basata sulla valuta

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formatta il saldo con il simbolo della valuta del conto.

    Args:
        account: Istanza di MT5Account
        balance: Importo del saldo

    Returns:
        Stringa del saldo formattata
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Mappa i codici valuta ai simboli
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Formatta in base alla valuta
    if currency == "JPY":
        # JPY non usa cifre decimali
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Uso:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Output: Saldo: $10000.50
```

### 8) Generare l'intestazione della sessione

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Ottiene informazioni complete sulla sessione per il logging"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Ottieni tutte le proprietà string
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Uso:
session = await get_session_info(account)
print(f"Sessione avviata: {session.timestamp}")
print(f"Account: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Valuta: {session.currency}")
```

---

## Pattern comuni

### Identificazione del conto

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Genera un identificatore univoco del conto per il logging.

    Returns:
        Stringa identificatore: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Uso:
account_id = await get_account_identifier(account)
print(f"Operando come: {account_id}")
# Output: Operando come: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Validatore della valuta

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Valida che la valuta del conto sia nella lista consentita.

    Args:
        account: Istanza di MT5Account
        allowed_currencies: Lista di codici valuta consentiti (ad es. ["USD", "EUR"])

    Returns:
        True se la valuta è consentita
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Valuta {currency} non consentita. Consentite: {allowed_currencies}")
        return False

    print(f"[OK] La valuta {currency} è valida")
    return True

# Uso:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Valuta del conto non supportata")
```

### Verifica dell'ambiente del server

```python
async def get_environment(account: MT5Account) -> str:
    """
    Determina l'ambiente (production/demo) in base al nome del server.

    Returns:
        "PRODUCTION", "DEMO" o "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Uso:
env = await get_environment(account)
print(f"Ambiente: {env}")

if env == "PRODUCTION":
    print("[WARNING] Trading sul server di PRODUCTION!")
```

---

## 📚 Vedi anche

* [account_summary](./account_summary.md) - Ottieni tutte le proprietà del conto in una sola chiamata (CONSIGLIATO)
* [account_info_double](./account_info_double.md) - Ottieni proprietà double specifiche del conto
* [account_info_integer](./account_info_integer.md) - Ottieni proprietà integer specifiche del conto
