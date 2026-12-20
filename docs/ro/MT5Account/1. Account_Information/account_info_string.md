# Citirea proprietăților text ale contului

> Trimite identificatorul unei proprietăți text pentru a-i citi valoarea din terminalul MT5.

**Date despre API:**

* **API de nivel jos:** `MT5Account.account_info_string(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountInformation`
* **Definiție Protobuf:** `AccountInfoString` (definit în `mt5-term-api-account-information.proto`)

### RPC

* **Serviciu:** `mt5_term_api.AccountInformation`
* **Metodă:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Client generat de nivel jos:** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Citește după identificator o proprietate text, cum ar fi numele titularului, serverul, moneda sau numele brokerului.
* **De ce e utilă.** Poți adăuga în jurnal sau verifica o singură valoare.
* **Când o folosești.** Alege această metodă pentru o singură proprietate și `account_summary()` pentru mai multe valori.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* Citi numele titularului contului.
* Citi numele serverului de tranzacționare.
* Afla moneda contului, de exemplu USD sau EUR.
* Citi numele brokerului.
* Verifica dacă ești conectat la serverul dorit.
* Înregistra detaliile contului în jurnal.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [account_info_string— cum funcționează](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Semnătura metodei

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Mesajul cererii:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru     | Tip                               | Descriere                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Identificatorul proprietății de citit |
| `deadline`    | `datetime` (opțional)             | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                           |

**Opțiuni pentru termenul-limită și anulare:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Cu termen-limită (recomandat)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Cu eveniment de anulare
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Fără termen-limită explicit (se aplică limita implicită, dacă există)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Rezultat

| Câmp              | Tip      | Tip în Python | Descriere                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Valoarea proprietății cerute      |

**Valoare returnată:** Metoda returnează direct `str` (extrasă din `AccountInfoStringData.requested_value`).

---

## 🧱 Enumerări din definițiile Protobuf

> **Notă:** Numele complet al enumerării arată din ce tip face parte constanta.
>
> **Recomandat:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Variantă scurtă:** `account_info_pb2.ACCOUNT_CURRENCY` (acces direct)
>
> Forma completă ajută IDE-ul să identifice tipul corect și face mai ușor de deosebit proprietățile.

### `AccountInfoStringPropertyType`

Definiție în `mt5-term-api-account-information.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Numele titularului |
| `ACCOUNT_SERVER` | 1 | Numele serverului de tranzacționare |
| `ACCOUNT_CURRENCY` | 2 | Moneda contului (USD, EUR etc.) |
| `ACCOUNT_COMPANY` | 3 | Numele companiei care administrează contul |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Recomandat: folosește numele complet al enumerării
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Este valid și accesul direct, cu numele scurt
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Detalii de utilizare

* **Mai multe proprietăți:** Folosește `account_summary()` pentru a obține mai multe valori într-un singur apel.
* **Conectare:** Apelează `connect_by_host_port()` sau `connect_by_server_name()` înainte de a folosi metoda.
* **Formatul monedei:** Rezultatul este un cod din trei litere, de exemplu USD, EUR sau GBP.

---

## 🔗 Exemple de utilizare

### 1) Citește moneda contului

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Creează instanța MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Conectează-te mai întâi
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Stabilește termenul-limită
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Citește moneda
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Moneda contului: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Citește numele titularului

```python
async def get_account_name(account: MT5Account) -> str:
    """Citește numele titularului contului."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Exemplu de utilizare:
name = await get_account_name(account)
print(f"Titularul contului: {name}")
```

### 3) Citește numele serverului de tranzacționare

```python
async def get_server_name(account: MT5Account) -> str:
    """Citește numele serverului de tranzacționare."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Exemplu de utilizare:
server = await get_server_name(account)
print(f"Server de tranzacționare: {server}")
```

### 4) Citește numele brokerului

```python
async def get_broker_name(account: MT5Account) -> str:
    """Citește numele brokerului."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Exemplu de utilizare:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Înregistrează detaliile contului

```python
async def log_account_details(account: MT5Account):
    """Înregistrează toate proprietățile text ale contului."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Citește toate proprietățile text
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

    # Afișează detaliile
    print(f"=" * 50)
    print(f"Detaliile contului:")
    print(f"  Titular: {name}")
    print(f"  Server: {server}")
    print(f"  Monedă: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Exemplu de utilizare:
await log_account_details(account)
```

### 6) Verifică serverul curent

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verifică dacă serverul la care ești conectat este cel așteptat.

    Parametri:
        account: Instanța MT5Account
        expected_server: Numele serverului așteptat

    Rezultat:
        True dacă serverul este cel așteptat
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[AVERTISMENT] Serverul curent este {server}; serverul așteptat este {expected_server}")
        return False

    print(f"[OK] Conexiune confirmată la serverul {server}")
    return True

# Exemplu de utilizare:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Conexiunea este deschisă către alt server")
```

### 7) Formatează soldul în moneda contului

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formatează soldul cu simbolul monedei contului.

    Parametri:
        account: Instanța MT5Account
        balance: Valoarea soldului

    Rezultat:
        Soldul ca text formatat
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Asociază codurile monedelor cu simbolurile lor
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

    # Formatează suma în funcție de monedă
    if currency == "JPY":
        # În yeni japonezi, suma se afișează fără zecimale
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Exemplu de utilizare:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Sold: {formatted}")  # Rezultat: Sold: $10000.50
```

### 8) Pregătește antetul sesiunii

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
    """Colectează informațiile despre sesiune pentru jurnal."""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Citește toate proprietățile text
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

# Exemplu de utilizare:
session = await get_session_info(account)
print(f"Sesiune pornită la: {session.timestamp}")
print(f"Cont: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Monedă: {session.currency}")
```

---

## Situații frecvente

### Identificarea contului

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Construiește un identificator al contului pentru jurnal.

    Rezultat:
        Identificator sub forma "nume@server (broker)"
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

# Exemplu de utilizare:
account_id = await get_account_identifier(account)
print(f"Tranzacționezi cu: {account_id}")
# Rezultat: Tranzacționezi cu: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Validarea monedei contului

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Verifică dacă moneda contului se află pe lista de monede acceptate.

    Parametri:
        account: Instanța MT5Account
        allowed_currencies: Lista codurilor acceptate (de exemplu, ["USD", "EUR"])

    Rezultat:
        True dacă moneda este acceptată
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[EROARE] Moneda {currency} nu este acceptată. Monede permise: {allowed_currencies}")
        return False

    print(f"[OK] Moneda {currency} este acceptată")
    return True

# Exemplu de utilizare:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Moneda contului nu este acceptată")
```

### Verificarea mediului după numele serverului

```python
async def get_environment(account: MT5Account) -> str:
    """
    Identifică mediul real sau demo după numele serverului.

    Rezultat:
        "PRODUCȚIE", "DEMO" sau "NECUNOSCUT"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCȚIE"
    else:
        return "NECUNOSCUT"

# Exemplu de utilizare:
env = await get_environment(account)
print(f"Mediu: {env}")

if env == "PRODUCȚIE":
    print("[AVERTISMENT] Tranzacționezi pe un server de producție")
```

---

## 📚 Vezi și

* [account_summary](./account_summary.md) - Citește datele principale într-un singur apel (recomandat)
* [account_info_double](./account_info_double.md) - Citește proprietăți ale contului de tip double
* [account_info_integer](./account_info_integer.md) - Citește proprietăți întregi ale contului
