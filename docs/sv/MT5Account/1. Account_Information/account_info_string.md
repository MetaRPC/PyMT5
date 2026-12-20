# Hämta sträng-egenskaper för kontot

> **Begäran:** en specifik kontoegenskap av typen sträng från **MT5**-terminalen med hjälp av egenskapsidentifieraren.

**API-information:**

* **Lågnivå-API:** `MT5Account.account_info_string(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountInformation`
* **Proto-definition:** `AccountInfoString` (definierad i `mt5-term-api-account-information.proto`)

### RPC

* **Tjänst:** `mt5_term_api.AccountInformation`
* **Metod:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Lågnivåklient (genererad):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta en specifik kontoegenskap av typen sträng via dess ID (namn, server, valuta, företag).
* **Varför du behöver det.** Hämta enskilda textegenskaper för kontot utan att hämta alla data. Användbart för loggning och konfiguration.
* **När du ska använda det.** Använd `account_summary()` för flera egenskaper. Använd den här metoden för frågor om en enskild egenskap.

---

## 🎯 Syfte

Använd den för att fråga efter specifika strängegenskaper för kontot:

* Hämta kontoägarens namn
* Hämta namnet på handelsservern
* Hämta kontots valuta (USD, EUR, osv.)
* Hämta broker-/företagsnamn
* Verifiera serveranslutning
* Logga kontouppgifter

---

## 📚 Handledning

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [account_info_string - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Metodsignatur

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Begäranmeddelande:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                               | Beskrivning                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Egenskapsidentifierare som anger vilken egenskap som ska hämtas |
| `deadline`    | `datetime` (optional)             | Deadline för gRPC-anropet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event för att avbryta operationen                       |

**Deadline-alternativ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (rekommenderas)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Med avbrytningshändelse
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Ingen deadline (använder standard-timeout om konfigurerad)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Utdata

| Fält              | Typ      | Python-typ  | Beskrivning                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Värdet på den begärda kontoegenskapen            |

**Returvärde:** Metoden returnerar direkt `str` (extraherat från `AccountInfoStringData.requested_value`).

---

## 🧱 Relaterade enums (från proto)

> **Obs:** I Python-kod bör du använda den fullständiga enum-klassökvägen för typsäkerhet och tydlighet:
>
> **Rekommenderat:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Även giltigt:** `account_info_pb2.ACCOUNT_CURRENCY` (direkt åtkomst)
>
> Vi rekommenderar det **fullständiga formatet** för bättre IDE-stöd och för att undvika förväxling mellan olika egenskapstyper.

### `AccountInfoStringPropertyType`

Definierad i `mt5-term-api-account-information.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Klientnamn |
| `ACCOUNT_SERVER` | 1 | Namn på handelsservern |
| `ACCOUNT_CURRENCY` | 2 | Kontots valuta (USD, EUR, osv.) |
| `ACCOUNT_COMPANY` | 3 | Namn på företaget som betjänar kontot |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Rekommenderat: använd den fullständiga enum-klassökvägen
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Även giltigt: direkt åtkomst (men mindre tydligt)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Anmärkningar & tips

* **Föredra account_summary:** För flera egenskaper, använd `account_summary()` i stället för att undvika flera tur- och returanrop.
* **Anslutning krävs:** Du måste anropa `connect_by_host_port()` eller `connect_by_server_name()` innan du använder den här metoden.
* **Valutaformat:** Valutan returneras som en kod med 3 bokstäver (USD, EUR, GBP, osv.).

---

## 🔗 Användningsexempel

### 1) Hämta kontots valuta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Skapa en kontoinstans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Anslut först
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Ange deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hämta valuta
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Kontots valuta: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hämta kontoägarens namn

```python
async def get_account_name(account: MT5Account) -> str:
    """Hämta kontoägarens namn"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Användning:
name = await get_account_name(account)
print(f"Kontonamn: {name}")
```

### 3) Hämta namnet på handelsservern

```python
async def get_server_name(account: MT5Account) -> str:
    """Hämta namnet på handelsservern"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Användning:
server = await get_server_name(account)
print(f"Handelsserver: {server}")
```

### 4) Hämta broker-företagets namn

```python
async def get_broker_name(account: MT5Account) -> str:
    """Hämta broker-/företagsnamn"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Användning:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Logga kontouppgifter

```python
async def log_account_details(account: MT5Account):
    """Logga alla strängegenskaper för kontot"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hämta alla strängegenskaper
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

    # Logga uppgifterna
    print(f"=" * 50)
    print(f"Kontouppgifter:")
    print(f"  Ägare: {name}")
    print(f"  Server: {server}")
    print(f"  Valuta: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Användning:
await log_account_details(account)
```

### 6) Verifiera serveranslutning

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verifiera att vi är anslutna till den förväntade servern.

    Argument:
        account: MT5Account-instans
        expected_server: Förväntat servernamn

    Returnerar:
        True om ansluten till rätt server
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Ansluten till {server}, förväntade {expected_server}")
        return False

    print(f"[OK] Bekräftat: Ansluten till {server}")
    return True

# Användning:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Fel server!")
```

### 7) Valutabaserad formatering

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formatera saldo med kontots valutasymbol.

    Argument:
        account: MT5Account-instans
        balance: Saldobelopp

    Returnerar:
        Formaterad saldosträng
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Mappa valutakoder till symboler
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

    # Formatera baserat på valuta
    if currency == "JPY":
        # JPY använder inte decimaler
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Användning:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Utdata: Saldo: $10000.50
```

### 8) Generera sessionsrubrik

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
    """Hämta fullständig sessionsinformation för loggning"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hämta alla strängegenskaper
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

# Användning:
session = await get_session_info(account)
print(f"Session startad: {session.timestamp}")
print(f"Konto: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Valuta: {session.currency}")
```

---

## Vanliga mönster

### Kontoidentifiering

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Generera en unik kontoidentifierare för loggning.

    Returnerar:
        Identifierarsträng: "name@server (broker)"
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

# Användning:
account_id = await get_account_identifier(account)
print(f"Handlar som: {account_id}")
# Utdata: Handlar som: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Valutavaliderare

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Validera att kontots valuta finns i listan över tillåtna valutor.

    Argument:
        account: MT5Account-instans
        allowed_currencies: Lista över tillåtna valutakoder (t.ex. ["USD", "EUR"])

    Returnerar:
        True om valutan är tillåten
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Valutan {currency} är inte tillåten. Tillåtna: {allowed_currencies}")
        return False

    print(f"[OK] Valutan {currency} är giltig")
    return True

# Användning:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Kontots valuta stöds inte")
```

### Kontroll av servermiljö

```python
async def get_environment(account: MT5Account) -> str:
    """
    Fastställ miljö (production/demo) baserat på servernamnet.

    Returnerar:
        "PRODUCTION", "DEMO" eller "UNKNOWN"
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

# Användning:
env = await get_environment(account)
print(f"Miljö: {env}")

if env == "PRODUCTION":
    print("[WARNING] Handlar på PRODUCTION-servern!")
```

---

## 📚 Se även

* [account_summary](./account_summary.md) - Hämta alla kontoegenskaper i ett anrop (REKOMMENDERAS)
* [account_info_double](./account_info_double.md) - Hämta specifika double-kontoegenskaper
* [account_info_integer](./account_info_integer.md) - Hämta specifika heltals-kontoegenskaper
