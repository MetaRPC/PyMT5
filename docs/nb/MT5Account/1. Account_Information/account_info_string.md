# Hente strengegenskaper for kontoen

> **Forespørsel:** bestemt strengegenskap for kontoen fra **MT5**-terminalen ved hjelp av egenskapsidentifikator.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.account_info_string(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountInformation`
* **Proto-definisjon:** `AccountInfoString` (definert i `mt5-term-api-account-information.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Lavnivåklient (generert):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent en bestemt strengegenskap for kontoen etter ID (navn, server, valuta, selskap).
* **Hvorfor du trenger det.** Hent enkeltstående tekstegenskaper for kontoen uten å laste alle data. Nyttig for logging og konfigurasjon.
* **Når du bruker den.** Bruk `account_summary()` for flere egenskaper. Bruk denne metoden for spørringer om én egenskap.

---

## 🎯 Formål

Bruk den til å spørre om bestemte strengegenskaper for kontoen:

* Hent navnet på kontoeieren
* Hent navnet på handelsserveren
* Hent kontovaluta (USD, EUR osv.)
* Hent broker-/selskapsnavn
* Bekreft servertilkoblingen
* Logg kontodetaljer

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [account_info_string - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)**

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

**Forespørselsmelding:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Egenskapsidentifikator som angir hvilken egenskap som skal hentes |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                           |

**Alternativer for deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (anbefalt)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Med avbrytelseshendelse
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Uten deadline (bruker standard tidsavbrudd hvis det er satt)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Utdata

| Felt              | Type     | Python-type | Beskrivelse                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Verdien til den forespurte kontoegenskapen      |

**Returverdi:** Metoden returnerer direkte `str` (hentet fra `AccountInfoStringData.requested_value`).

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** I Python-kode bør du bruke den fulle enum-klassestien for typesikkerhet og klarhet:
>
> **Anbefalt:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Også gyldig:** `account_info_pb2.ACCOUNT_CURRENCY` (direkte tilgang)
>
> Vi anbefaler **fullt format** for bedre IDE-støtte og for å unngå forvirring mellom ulike egenskapstyper.

### `AccountInfoStringPropertyType`

Definert i `mt5-term-api-account-information.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Kundenavn |
| `ACCOUNT_SERVER` | 1 | Navn på handelsserveren |
| `ACCOUNT_CURRENCY` | 2 | Kontovaluta (USD, EUR osv.) |
| `ACCOUNT_COMPANY` | 3 | Navn på selskapet som betjener kontoen |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Anbefalt: bruk full enum-klassesti
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Også gyldig: direkte tilgang (men mindre tydelig)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Merknader og tips

* **Foretrekk account_summary:** For flere egenskaper, bruk `account_summary()` i stedet for å unngå flere turer frem og tilbake.
* **Tilkobling kreves:** Du må kalle `connect_by_host_port()` eller `connect_by_server_name()` før du bruker denne metoden.
* **Valutaformat:** Valuta returneres som en 3-bokstavskode (USD, EUR, GBP osv.).

---

## 🔗 Brukseksempler

### 1) Hent kontovaluta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Opprett kontoinstans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Koble til først
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Sett deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hent valuta
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Kontovaluta: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hent navnet på kontoeieren

```python
async def get_account_name(account: MT5Account) -> str:
    """Hent navnet på kontoeieren"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Bruk:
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

# Bruk:
server = await get_server_name(account)
print(f"Handelsserver: {server}")
```

### 4) Hent brokerens selskapsnavn

```python
async def get_broker_name(account: MT5Account) -> str:
    """Hent broker-/selskapsnavn"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Bruk:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Logg kontodetaljer

```python
async def log_account_details(account: MT5Account):
    """Logg alle strengegenskaper for kontoen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hent alle strengegenskaper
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

    # Logg detaljer
    print(f"=" * 50)
    print(f"Kontodetaljer:")
    print(f"  Eier: {name}")
    print(f"  Server: {server}")
    print(f"  Valuta: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Bruk:
await log_account_details(account)
```

### 6) Bekreft servertilkoblingen

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Bekreft at vi er koblet til den forventede serveren.

    Argumenter:
        account: MT5Account-instans
        expected_server: Forventet servernavn

    Returnerer:
        True hvis tilkoblet riktig server
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Tilkoblet {server}, forventet {expected_server}")
        return False

    print(f"[OK] Bekreftet: Tilkoblet {server}")
    return True

# Bruk:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Feil server!")
```

### 7) Formatering basert på valuta

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formater saldo med kontovalutaens symbol.

    Argumenter:
        account: MT5Account-instans
        balance: Saldobeløp

    Returnerer:
        Formatert saldostreng
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Koble valutakoder til symboler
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

    # Formater etter valuta
    if currency == "JPY":
        # JPY bruker ikke desimaler
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Bruk:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Utdata: Saldo: $10000.50
```

### 8) Generer øktoverskrift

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
    """Hent omfattende øktinformasjon for logging"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hent alle strengegenskaper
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

# Bruk:
session = await get_session_info(account)
print(f"Økt startet: {session.timestamp}")
print(f"Konto: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Valuta: {session.currency}")
```

---

## Vanlige mønstre

### Kontoidentifikasjon

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Generer unik kontoidentifikator for logging.

    Returnerer:
        Identifikatorstreng: "name@server (broker)"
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

# Bruk:
account_id = await get_account_identifier(account)
print(f"Handler som: {account_id}")
# Utdata: Handler som: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Validering av valuta

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Valider at kontovalutaen er i listen over tillatte.

    Argumenter:
        account: MT5Account-instans
        allowed_currencies: Liste over tillatte valutakoder (f.eks. ["USD", "EUR"])

    Returnerer:
        True hvis valutaen er tillatt
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Valuta {currency} er ikke tillatt. Tillatt: {allowed_currencies}")
        return False

    print(f"[OK] Valuta {currency} er gyldig")
    return True

# Bruk:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Kontovalutaen støttes ikke")
```

### Sjekk av servermiljø

```python
async def get_environment(account: MT5Account) -> str:
    """
    Bestem miljø (produksjon/demo) ut fra servernavnet.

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

# Bruk:
env = await get_environment(account)
print(f"Miljø: {env}")

if env == "PRODUCTION":
    print("[WARNING] Handler på PRODUKSJONSserver!")
```

---

## 📚 Se også

* [account_summary](./account_summary.md) - Hent alle kontoegenskaper i ett kall (ANBEFALT)
* [account_info_double](./account_info_double.md) - Hent bestemte double-egenskaper for kontoen
* [account_info_integer](./account_info_integer.md) - Hent bestemte heltallsegenskaper for kontoen
