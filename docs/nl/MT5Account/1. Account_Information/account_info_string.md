# Tekst-eigenschappen van de account ophalen

> **Verzoek:** een specifieke account-eigenschap van het type tekst uit de **MT5**-terminal met behulp van de eigenschapsidentificatie.

**API-informatie:**

* **Low-level API:** `MT5Account.account_info_string(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountInformation`
* **Proto-definitie:** `AccountInfoString` (gedefinieerd in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Methode:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Low-level client (gegenereerd):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal een specifieke account-eigenschap van het type tekst op via de ID (naam, server, valuta, bedrijf).
* **Waarom je het nodig hebt.** Haal afzonderlijke teksteigenschappen van de account op zonder alle gegevens op te halen. Handig voor logging en configuratie.
* **Wanneer te gebruiken.** Gebruik `account_summary()` voor meerdere eigenschappen. Gebruik deze methode voor het opvragen van één eigenschap.

---

## 🎯 Doel

Gebruik het om specifieke teksteigenschappen van de account op te vragen:

* Haal de naam van de accounteigenaar op
* Haal de naam van de handelsserver op
* Haal de valuta van de account op (USD, EUR, enz.)
* Haal de naam van de broker/het bedrijf op
* Verifieer de serververbinding
* Log de accountdetails

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [account_info_string - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Methodehandtekening

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Verzoekbericht:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                              | Beschrijving                                            |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Eigenschapsidentificatie die aangeeft welke eigenschap moet worden opgehaald |
| `deadline`    | `datetime` (optioneel)            | Deadline voor de gRPC-aanroep (UTC-datetime)          |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren                 |

**Deadline-opties:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Met deadline (aanbevolen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Met annuleringsgebeurtenis
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Zonder deadline (gebruikt de standaard timeout indien geconfigureerd)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Uitvoer

| Veld              | Type     | Python-type | Beschrijving                                     |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | De waarde van de opgevraagde account-eigenschap  |

**Retourwaarde:** De methode geeft direct een `str` terug (geëxtraheerd uit `AccountInfoStringData.requested_value`).

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** In Python-code moet je het volledige enum-klassepad gebruiken voor typeveiligheid en duidelijkheid:
>
> **Aanbevolen:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Ook geldig:** `account_info_pb2.ACCOUNT_CURRENCY` (directe toegang)
>
> We raden de **volledige notatie** aan voor betere IDE-ondersteuning en om verwarring tussen verschillende eigenschapstypen te voorkomen.

### `AccountInfoStringPropertyType`

Gedefinieerd in `mt5-term-api-account-information.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Naam van de klant |
| `ACCOUNT_SERVER` | 1 | Naam van de handelsserver |
| `ACCOUNT_CURRENCY` | 2 | Accountvaluta (USD, EUR, enz.) |
| `ACCOUNT_COMPANY` | 3 | Naam van een bedrijf dat de account bedient |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Aanbevolen: gebruik het volledige enum-klassepad
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Ook geldig: directe toegang (maar minder duidelijk)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Opmerkingen en tips

* **Geef de voorkeur aan account_summary:** Gebruik voor meerdere eigenschappen `account_summary()` om meerdere heen-en-weer-aanroepen te voorkomen.
* **Verbinding vereist:** Je moet `connect_by_host_port()` of `connect_by_server_name()` aanroepen voordat je deze methode gebruikt.
* **Valutanotatie:** De valuta wordt teruggegeven als een code van 3 letters (USD, EUR, GBP, enz.).

---

## 🔗 Gebruiksvoorbeelden

### 1) De valuta van de account ophalen

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Account-instantie maken
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Eerst verbinding maken
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Deadline instellen
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Valuta ophalen
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Accountvaluta: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) De naam van de accounteigenaar ophalen

```python
async def get_account_name(account: MT5Account) -> str:
    """De naam van de accounteigenaar ophalen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Gebruik:
name = await get_account_name(account)
print(f"Accountnaam: {name}")
```

### 3) De naam van de handelsserver ophalen

```python
async def get_server_name(account: MT5Account) -> str:
    """De naam van de handelsserver ophalen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Gebruik:
server = await get_server_name(account)
print(f"Handelsserver: {server}")
```

### 4) De bedrijfsnaam van de broker ophalen

```python
async def get_broker_name(account: MT5Account) -> str:
    """De naam van de broker/het bedrijf ophalen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Gebruik:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) De accountdetails loggen

```python
async def log_account_details(account: MT5Account):
    """Alle teksteigenschappen van de account loggen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Alle teksteigenschappen ophalen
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

    # Details loggen
    print(f"=" * 50)
    print(f"Accountdetails:")
    print(f"  Eigenaar: {name}")
    print(f"  Server: {server}")
    print(f"  Valuta: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Gebruik:
await log_account_details(account)
```

### 6) De serververbinding verifiëren

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verifieert of we verbonden zijn met de verwachte server.

    Argumenten:
        account: MT5Account-instantie
        expected_server: Verwachte servernaam

    Retourneert:
        True als verbonden met de juiste server
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Verbonden met {server}, verwacht {expected_server}")
        return False

    print(f"[OK] Bevestigd: verbonden met {server}")
    return True

# Gebruik:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Verkeerde server!")
```

### 7) Opmaak op basis van valuta

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Maakt het saldo op met het valutasymbool van de account.

    Argumenten:
        account: MT5Account-instantie
        balance: Saldobedrag

    Retourneert:
        Opgemaakte saldostring
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Valutacodes toewijzen aan symbolen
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

    # Opmaken op basis van de valuta
    if currency == "JPY":
        # JPY gebruikt geen decimalen
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Gebruik:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Uitvoer: Saldo: $10000.50
```

### 8) Een sessieheader genereren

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
    """Volledige sessie-informatie ophalen voor logging"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Alle teksteigenschappen ophalen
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

# Gebruik:
session = await get_session_info(account)
print(f"Sessie gestart: {session.timestamp}")
print(f"Account: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Valuta: {session.currency}")
```

---

## Veelvoorkomende patronen

### Accountidentificatie

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Genereert een unieke account-identificatie voor logging.

    Retourneert:
        Identificatiestring: "name@server (broker)"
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

# Gebruik:
account_id = await get_account_identifier(account)
print(f"Handelen als: {account_id}")
# Uitvoer: Handelen als: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Valutavalidator

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Valideert of de accountvaluta in de lijst met toegestane valuta's staat.

    Argumenten:
        account: MT5Account-instantie
        allowed_currencies: Lijst met toegestane valutacodes (bijv. ["USD", "EUR"])

    Retourneert:
        True als de valuta is toegestaan
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Valuta {currency} niet toegestaan. Toegestaan: {allowed_currencies}")
        return False

    print(f"[OK] Valuta {currency} is geldig")
    return True

# Gebruik:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Accountvaluta wordt niet ondersteund")
```

### Controle van de serveromgeving

```python
async def get_environment(account: MT5Account) -> str:
    """
    Bepaalt de omgeving (production/demo) op basis van de servernaam.

    Retourneert:
        "PRODUCTION", "DEMO" of "UNKNOWN"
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

# Gebruik:
env = await get_environment(account)
print(f"Omgeving: {env}")

if env == "PRODUCTION":
    print("[WARNING] Handelen op een PRODUCTION-server!")
```

---

## 📚 Zie ook

* [account_summary](./account_summary.md) - Alle account-eigenschappen in één aanroep ophalen (AANBEVOLEN)
* [account_info_double](./account_info_double.md) - Specifieke double-eigenschappen van de account ophalen
* [account_info_integer](./account_info_integer.md) - Specifieke geheel getal-eigenschappen van de account ophalen
