# Hentning af streng-kontoegenskaber

> **Anmodning:** en bestemt kontoegenskab af typen string fra **MT5**-terminalen ved hjælp af en property-identifikator.

**API-information:**

* **Lavniveau-API:** `MT5Account.account_info_string(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountInformation`
* **Proto-definition:** `AccountInfoString` (defineret i `mt5-term-api-account-information.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Lavniveau-klient (genereret):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent en bestemt kontoegenskab af typen string efter ID (navn, server, valuta, selskab).
* **Hvorfor du har brug for det.** Hent individuelle kontotekst-egenskaber uden at hente alle data. Nyttigt til logning og konfiguration.
* **Hvornår du skal bruge det.** Brug `account_summary()` til flere egenskaber. Brug denne metode til forespørgsler på en enkelt egenskab.

---

## 🎯 Formål

Brug den til at forespørge på bestemte streng-kontoegenskaber:

* Hent navnet på kontoens ejer
* Hent navnet på handelsserveren
* Hent kontoens valuta (USD, EUR osv.)
* Hent broker-/selskabsnavn
* Verificér serverforbindelsen
* Log kontodetaljer

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [account_info_string - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Metodesignatur

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Anmodningsbesked:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Svarbesked:**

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

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Property-identifikator, der angiver, hvilken egenskab der skal hentes |
| `deadline`    | `datetime` (valgfri)              | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri)  | Event til at annullere operationen                      |

**Deadline-muligheder:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (anbefales)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Med cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Ingen deadline (bruger standard-timeout, hvis konfigureret)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Output

| Felt              | Type     | Python-type | Beskrivelse                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Værdien af den forespurgte kontoegenskab         |

**Returværdi:** Metoden returnerer direkte en `str` (udtrukket fra `AccountInfoStringData.requested_value`).

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** I Python-kode bør du bruge den fulde enum-klassesti for typesikkerhed og klarhed:
>
> **Anbefalet:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Også gyldig:** `account_info_pb2.ACCOUNT_CURRENCY` (direkte adgang)
>
> Vi anbefaler det **fulde format** for bedre IDE-understøttelse og for at undgå forveksling mellem forskellige property-typer.

### `AccountInfoStringPropertyType`

Defineret i `mt5-term-api-account-information.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Klientnavn |
| `ACCOUNT_SERVER` | 1 | Navn på handelsserveren |
| `ACCOUNT_CURRENCY` | 2 | Kontoens valuta (USD, EUR osv.) |
| `ACCOUNT_COMPANY` | 3 | Navn på det selskab, der betjener kontoen |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Anbefalet: brug den fulde enum-klassesti
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Også gyldig: direkte adgang (men mindre tydelig)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Bemærkninger & tips

* **Foretræk account_summary:** Til flere egenskaber bør du bruge `account_summary()` i stedet for at undgå flere round-trips.
* **Forbindelse påkrævet:** Du skal kalde `connect_by_host_port()` eller `connect_by_server_name()`, før du bruger denne metode.
* **Valutaformat:** Valuta returneres som en 3-bogstavskode (USD, EUR, GBP osv.).

---

## 🔗 Brugseksempler

### 1) Hent kontoens valuta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Opret konto-instans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Opret forbindelse først
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Sæt deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hent valuta
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Kontoens valuta: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hent navnet på kontoens ejer

```python
async def get_account_name(account: MT5Account) -> str:
    """Hent navnet på kontoens ejer"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Brug:
name = await get_account_name(account)
print(f"Kontonavn: {name}")
```

### 3) Hent navnet på handelsserveren

```python
async def get_server_name(account: MT5Account) -> str:
    """Hent navnet på handelsserveren"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Brug:
server = await get_server_name(account)
print(f"Handelsserver: {server}")
```

### 4) Hent broker-selskabsnavn

```python
async def get_broker_name(account: MT5Account) -> str:
    """Hent broker-/selskabsnavn"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Brug:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Log kontodetaljer

```python
async def log_account_details(account: MT5Account):
    """Log alle streng-kontoegenskaber"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hent alle streng-egenskaber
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

    # Log detaljer
    print(f"=" * 50)
    print(f"Kontodetaljer:")
    print(f"  Ejer: {name}")
    print(f"  Server: {server}")
    print(f"  Valuta: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Brug:
await log_account_details(account)
```

### 6) Verificér serverforbindelsen

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Verificér, at vi er forbundet til den forventede server.

    Args:
        account: MT5Account-instans
        expected_server: Forventet servernavn

    Returnerer:
        True hvis forbundet til den korrekte server
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[ADVARSEL] Forbundet til {server}, forventede {expected_server}")
        return False

    print(f"[OK] Bekræftet: Forbundet til {server}")
    return True

# Brug:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Forkert server!")
```

### 7) Valutabaseret formatering

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formatér saldo med kontoens valutasymbol.

    Args:
        account: MT5Account-instans
        balance: Saldobeløb

    Returnerer:
        Formateret saldostreng
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Oversæt valutakoder til symboler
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

    # Formatér baseret på valuta
    if currency == "JPY":
        # JPY bruger ikke decimaler
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Brug:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Output: Saldo: $10000.50
```

### 8) Generér sessionsheader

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
    """Hent omfattende sessionsinformation til logning"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hent alle streng-egenskaber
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

# Brug:
session = await get_session_info(account)
print(f"Session startet: {session.timestamp}")
print(f"Konto: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Valuta: {session.currency}")
```

---

## Almindelige mønstre

### Kontoidentifikation

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Generér en unik kontoidentifikator til logning.

    Returnerer:
        Identifikatorstreng: "navn@server (broker)"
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

# Brug:
account_id = await get_account_identifier(account)
print(f"Handler som: {account_id}")
# Output: Handler som: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Valutavalidator

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Validér, at kontoens valuta er på den tilladte liste.

    Args:
        account: MT5Account-instans
        allowed_currencies: Liste af tilladte valutakoder (f.eks. ["USD", "EUR"])

    Returnerer:
        True hvis valutaen er tilladt
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[FEJL] Valuta {currency} er ikke tilladt. Tilladte: {allowed_currencies}")
        return False

    print(f"[OK] Valuta {currency} er gyldig")
    return True

# Brug:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Kontoens valuta understøttes ikke")
```

### Server-miljøtjekker

```python
async def get_environment(account: MT5Account) -> str:
    """
    Bestem miljøet (production/demo) ud fra servernavnet.

    Returnerer:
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

# Brug:
env = await get_environment(account)
print(f"Miljø: {env}")

if env == "PRODUCTION":
    print("[ADVARSEL] Handler på PRODUCTION-server!")
```

---

## 📚 Se også

* [account_summary](./account_summary.md) - Hent alle kontoegenskaber i ét kald (ANBEFALET)
* [account_info_double](./account_info_double.md) - Hent bestemte double-kontoegenskaber
* [account_info_integer](./account_info_integer.md) - Hent bestemte heltals-kontoegenskaber
